const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['Founder', 'Manager', 'Developer', 'HR'],
      default: 'Founder',
    },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
    avatarColor: { type: String, default: '#6c5ce7' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
