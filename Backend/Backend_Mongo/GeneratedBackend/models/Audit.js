// Backend/models/Audit.js
const { mongoose } = require('../db/mongo');

const AuditSchema = new mongoose.Schema({
  NominationID: { type: String, required: true },
  DeletedBy: { type: String, default: null },
  DeletedAt: { type: Date, default: Date.now },
  Payload: { type: Object, default: null },
  Reason: { type: String, default: null },
  SourceService: { type: String, default: 'microservice1' }
});

module.exports = mongoose.model('Audit', AuditSchema);
