const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    name: { type: String, required: true },
    role: {
      type: String,
      enum: [
        'Team Leader',
        'Junior Data Analyst',
        'Senior Data Analyst',
        'Sales Force Officer',
        'Frontend Developer',
        'Backend Developer',
        'Business Intelligence',
        'Designer',
        'Manager',
        'Developer',
        'HR',
      ],
      default: 'Frontend Developer',
    },
    email: { type: String, required: true },
    salary: { type: Number, default: 0 },
    onLeave: { type: Boolean, default: false },
    performanceScore: { type: Number, default: 70 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Employee', employeeSchema);
