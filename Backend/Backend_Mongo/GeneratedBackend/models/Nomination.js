// Backend/models/Nomination.js
const { mongoose } = require('../db/mongo');

const NominationSchema = new mongoose.Schema({
  Prefix: { type: String, default: 'ABC' },
  FirstName: { type: String, default: '' },
  LastName: { type: String, default: '' },
  Mobile: { type: String, default: '' },
  NominationDate: { type: Date, default: null },
  Status: { type: String, default: 'Active' },
  AttachmentPath: { type: String, default: null }
}, { timestamps: true });

NominationSchema.virtual('FullName').get(function () {
  const first = this.FirstName?.trim() ?? '';
  const last = this.LastName?.trim() ?? '';
  return [first, last].filter(Boolean).join(' ');
});

NominationSchema.set('toJSON', { virtuals: true });
NominationSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Nomination', NominationSchema);
