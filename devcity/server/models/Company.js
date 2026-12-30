const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    founder: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    level: { type: Number, default: 1 },
    revenue: { type: Number, default: 0 },
    unlockedRooms: {
      type: [String],
      default: ['CEO', 'Development', 'HR', 'Meeting'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Company', companySchema);
