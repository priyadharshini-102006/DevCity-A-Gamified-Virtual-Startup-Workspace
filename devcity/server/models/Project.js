const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    deadline: { type: Date },
    status: { type: String, enum: ['Active', 'Completed', 'On Hold'], default: 'Active' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
