const mongoose = require('mongoose');

const knowledgeDocSchema = new mongoose.Schema(
  {
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    title: { type: String, required: true },
    content: { type: String, default: '' },
    author: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('KnowledgeDoc', knowledgeDocSchema);
