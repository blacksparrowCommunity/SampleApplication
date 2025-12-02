// server.js (MongoDB backend)
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');

const { connect } = require('./db/mongo');
const Nomination = require('./models/Nomination');
const Audit = require('./models/Audit');

const app = express();
const port = process.env.PORT || 3000;
const AUDIT_SERVICE_URL = process.env.AUDIT_SERVICE_URL || 'http://localhost:4000/audit/delete';
const JWT_SECRET = process.env.JWT_SECRET || 'devSecret';

app.use(cors({ origin: 'http://localhost:4200', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// File upload config (multer)
const upload = multer({ dest: path.join(__dirname, 'uploads') });

// Connect to Mongo
connect().catch(err => {
  console.error('Failed to connect to MongoDB', err);
  process.exit(1);
});

// Simple in-memory users (for demo only). Replace with proper user store as needed.
const users = [
  { username: 'admin', passwordHash: bcrypt.hashSync('admin123', 8), role: 'admin' },
  { username: 'user', passwordHash: bcrypt.hashSync('user123', 8), role: 'user' }
];

function authenticateMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'Missing Authorization' });
  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// LOGIN - returns JWT token
app.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ message: 'username and password required' });

  const user = users.find(u => u.username === username);
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const ok = bcrypt.compareSync(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  const token = jwt.sign({ username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '1h' });
  res.json({ role: user.role, redirectTo: user.role === 'admin' ? '/adminscreen' : '/userscreen', token });
});

// GET active nominations
app.get('/nominations', async (req, res) => {
  try {
    const docs = await Nomination.find({ Status: 'Active' }).sort({ _id: -1 }).lean({ virtuals: true });
    res.json(docs);
  } catch (err) {
    console.error('Error fetching nominations', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET deleted nominations (inactive)
app.get('/deletedNominations', async (req, res) => {
  try {
    const docs = await Nomination.find({ Status: 'Inactive' }).sort({ _id: -1 }).lean({ virtuals: true });
    res.json(docs);
  } catch (err) {
    console.error('Error fetching deleted nominations', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET nomination by id
app.get('/nominations/:Id', async (req, res) => {
  try {
    const doc = await Nomination.findById(req.params.Id).lean({ virtuals: true });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
  } catch (err) {
    console.error('Error fetching nomination by id', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Insert new nomination (with optional attachment path)
app.post('/addnew', async (req, res) => {
  try {
    const { firstName, lastName, mobile, nominationDate, prefix, attachmentPath } = req.body || {};
    const doc = await Nomination.create({
      Prefix: prefix ?? 'ABC',
      FirstName: firstName ?? '',
      LastName: lastName ?? '',
      Mobile: mobile ?? '',
      NominationDate: nominationDate ? new Date(nominationDate) : null,
      Status: 'Active',
      AttachmentPath: attachmentPath ?? null
    });
    res.json({ message: 'Nominee added successfully', id: doc._id });
  } catch (err) {
    console.error('Error adding nominee', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Update nomination - update only provided fields
app.put('/update/:Id', async (req, res) => {
  try {
    const id = req.params.Id;
    const updates = {};
    ['FirstName', 'LastName', 'Mobile', 'NominationDate', 'Prefix', 'AttachmentPath'].forEach(k => {
      if (req.body[k] !== undefined) {
        updates[k] = k === 'NominationDate' ? new Date(req.body[k]) : req.body[k];
      }
    });

    if (Object.keys(updates).length === 0) return res.status(400).json({ error: 'No fields provided to update' });

    const result = await Nomination.findByIdAndUpdate(id, updates, { new: true }).lean({ virtuals: true });
    if (!result) return res.status(404).json({ message: 'Nomination not found' });
    res.json({ message: 'Updated successfully', doc: result });
  } catch (err) {
    console.error('Error updating nomination', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Soft-delete: set status to Inactive and notify AuditService
app.put('/deleteStatus/:Id', authenticateMiddleware, async (req, res) => {
  try {
    const id = req.params.Id;
    const status = req.body?.Status ?? 'Inactive';
    const existing = await Nomination.findById(id).lean({ virtuals: true });
    if (!existing) return res.status(404).json({ message: 'Nomination not found' });

    await Nomination.findByIdAndUpdate(id, { Status: status });

    // save audit locally (in Audit collection)
    await Audit.create({
      NominationID: String(id),
      DeletedBy: req.user?.username ?? req.headers['x-user'] ?? 'unknown',
      Payload: existing,
      Reason: req.body?.Reason ?? null,
      SourceService: 'microservice1'
    });

    // notify remote AuditService (fire-and-forget)
    (async () => {
      try {
        if (typeof fetch === 'undefined') {
          console.warn('fetch not available - skipping remote audit notify');
        } else {
          await fetch(AUDIT_SERVICE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              NominationID: String(id),
              DeletedBy: req.user?.username ?? req.headers['x-user'] ?? 'unknown',
              Payload: existing,
              Reason: req.body?.Reason ?? null,
              SourceService: 'microservice1'
            })
          });
        }
      } catch (err) {
        console.error('Remote audit notify failed', err);
      }
    })();

    res.json({ message: 'Nomination status updated successfully' });
  } catch (err) {
    console.error('Error in deleteStatus', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Upload endpoint
app.post('/upload', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  res.json({ filePath: req.file.path, originalName: req.file.originalname, mimeType: req.file.mimetype, size: req.file.size });
});

// GET audits (from local Audit collection)
app.get('/audits', async (req, res) => {
  try {
    const rows = await Audit.find({}).sort({ DeletedAt: -1 }).lean();
    res.json(rows);
  } catch (err) {
    console.error('Error fetching audits', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.listen(port, () => console.log(`Server (Mongo) running on port ${port}`));
