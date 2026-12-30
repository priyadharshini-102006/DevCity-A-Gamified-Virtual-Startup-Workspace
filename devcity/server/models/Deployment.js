const mongoose = require('mongoose');

const deploymentSchema = new mongoose.Schema(
  {
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    environment: { type: String, enum: ['Staging', 'Production'], default: 'Staging' },
    version: { type: String, default: '' },
    status: { type: String, enum: ['Success', 'Failed', 'In Progress'], default: 'In Progress' },
    triggeredBy: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Deployment', deploymentSchema);
