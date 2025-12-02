// app.js
const express = require('express');
const bodyparser = require('body-parser');
const cors = require('cors');
const { connectToDB, sql, poolPromise } = require('./dbconfig'); // adjust path if needed
const port = process.env.PORT || 3000;
const app = express();

app.use(bodyparser.json());
app.use(cors());
app.use(express.json());

connectToDB();

// Login 
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  const adminQuery = `SELECT * FROM tbl_adminLogin WHERE Username = @username AND Password = @password`;
  const userQuery = `SELECT * FROM tbl_userLogin WHERE Username = @username AND Password = @password`;

  new sql.Request()
    .input('username', sql.NVarChar, username)
    .input('password', sql.NVarChar, password)
    .query(adminQuery, (err, adminResults) => {
      if (err) { res.status(500).send('Error querying database'); return; }
      if (adminResults.recordset.length > 0) {
        res.json({ role: 'admin', redirectTo: '/adminscreen' });
      } else {
        new sql.Request()
          .input('username', sql.NVarChar, username)
          .input('password', sql.NVarChar, password)
          .query(userQuery, (err, userResults) => {
            if (err) { res.status(500).send('Error querying database'); return; }
            if (userResults.recordset.length > 0) {
              res.json({ role: 'user', redirectTo: '/userscreen' });
            } else {
              res.status(401).json({ message: 'Invalid username or password' });
            }
          });
      }
    });
});

//addnew

app.post('/addnew', async (req, res) => {
  const { firstName, lastName, mobile, nominationDate } = req.body;

  try {
    const query = `INSERT INTO tbl_nomineeList (Prefix, FirstName, LastName, Mobile, NominationDate, Status) 
                   VALUES (@Prefix, @FirstName, @LastName, @Mobile, @NominationDate, @Status)`;
    const poolConnection = await poolPromise;

    await poolConnection.request()
      .input('Prefix', sql.NVarChar, "ABC")
      .input('FirstName', sql.NVarChar, firstName)
      .input('LastName', sql.NVarChar, lastName)
      .input('Mobile', sql.BigInt, mobile) // use NVarchar to avoid BigInt issues
      .input('NominationDate', sql.Date, nominationDate)
      .input('Status', sql.NVarChar, "Active")
      .query(query);

    res.status(200).json({ message: 'Nominee added successfully!' });
  } catch (error) {
    console.error('Error adding Nominee:', error);
    res.status(500).json({ error: 'Failed to add Nominee' });
  }
});



// GET nominations - returns FullName reliably even if names are NULL
app.get('/nominations', async (req, res) => {
  try {
    const pool = await poolPromise;

    const sqlQuery = `
      SELECT
        NominationID,
        CONCAT(
          COALESCE(FirstName, ''), 
          CASE WHEN FirstName IS NULL OR LastName IS NULL THEN '' ELSE ' ' END, 
          COALESCE(LastName, '')
        ) AS FullName,
        FirstName,
        LastName,
        Mobile,
        NominationDate,
        Status
      FROM tbl_nomineeList
      WHERE Status = 'Active'
      ORDER BY NominationID DESC
    `;

    const result = await pool.request().query(sqlQuery);
    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching nominations:', err);
    res.status(500).send(err.message);
  }
});

// update status to inactive
app.put('/deleteStatus/:Id', async (req, res) => {
  const NominationId = req.params.Id;
  const status = (req.body && req.body.Status) ? req.body.Status : (typeof req.body === 'string' ? req.body : null);

  if (!NominationId) {
    return res.status(400).json({ error: 'NominationId is required' });
  }
  if (!status) {
    console.warn('No Status provided in body, defaulting to Inactive');
  }

  try {
    const poolConnection = await poolPromise;
    const request = poolConnection.request();
    const query = `UPDATE tbl_nomineeList SET Status = @Status WHERE NominationID = @NominationID`;

    request.input('NominationID', sql.NVarChar, NominationId);
    request.input('Status', sql.NVarChar, status ?? 'Inactive');

    const result = await request.query(query);

    if (!result.rowsAffected || result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: 'Nomination not found' });
    }

    return res.status(200).json({ message: 'Nomination status updated successfully' });
  } catch (err) {
    console.error('Error updating nomination status:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});


// fetch inactive norminations
app.get('/deletedNominations', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query(`
      SELECT
        NominationID,
        CONCAT(COALESCE(FirstName,''), CASE WHEN FirstName IS NULL OR LastName IS NULL THEN '' ELSE ' ' END, COALESCE(LastName,'')) AS FullName,
        FirstName, LastName, Mobile, NominationDate, Status
      FROM tbl_nomineeList
      WHERE Status = 'Inactive'
      ORDER BY NominationID DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching deleted nominations:', err);
    res.status(500).send(err.message);
  }
});

app.get('/nominations/:Id', async (req, res) => {
  const id = req.params.Id;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('Id', sql.NVarChar, id)
      .query('SELECT NominationID, Prefix, FirstName, LastName, Mobile, NominationDate, Status FROM tbl_nomineeList WHERE NominationID = @Id');
    if (!result.recordset.length) return res.status(404).json({ message: 'Not found' });
    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Error fetching nomination by id', err);
    res.status(500).send('Internal Server Error');
  }
});


app.put('/update/:Id', async (req, res) => {
  const id = req.params.Id;
  const body = req.body || {};
 
  const { FirstName, LastName, Mobile, NominationDate, Prefix } = body;

  try {
    const pool = await poolPromise;
    const request = pool.request();
    request.input('NominationID', sql.NVarChar, id);
    request.input('FirstName', sql.NVarChar, FirstName ?? '');
    request.input('LastName', sql.NVarChar, LastName ?? '');
    request.input('Mobile', sql.BigInt, Mobile ?? null);
    request.input('NominationDate', sql.Date, NominationDate ?? null);
    //request.input('Prefix', sql.NVarChar, Prefix ?? null);

    const updateQuery = `
      UPDATE tbl_nomineeList
      SET FirstName = @FirstName,
          LastName = @LastName,
          Mobile = @Mobile,
          NominationDate = @NominationDate
      WHERE NominationID = @NominationID
    `;

    const result = await request.query(updateQuery);
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: 'Nomination not found' });
    }
    res.json({ message: 'Updated successfully' });
  } catch (err) {
    console.error('Error updating nomination', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});


app.listen(port, () => console.log(`Server running on port ${port}`));
