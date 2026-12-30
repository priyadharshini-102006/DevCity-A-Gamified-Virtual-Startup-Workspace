const express = require('express');
const Company = require('../models/Company');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// PATCH /api/company/level  -> manually set the company's level.
//
// This exists so you can demo/test the Finance, Knowledge, Server, and AI
// rooms without grinding through the real unlock thresholds (see
// computeLevel() in routes/dashboard.js). It's intentionally simple —
// any Founder can set any level 1-5 for their own company. Because
// dashboard.js now takes Math.max(currentLevel, computedLevel), a level
// set here will never get silently overwritten back down.
router.patch('/level', async (req, res) => {
  const level = Number(req.body.level);
  if (!Number.isInteger(level) || level < 1 || level > 5) {
    return res.status(400).json({ message: 'level must be an integer between 1 and 5.' });
  }

  const company = await Company.findByIdAndUpdate(
    req.user.company,
    { level },
    { new: true }
  );
  if (!company) return res.status(404).json({ message: 'Company not found.' });

  res.json({ company: { id: company._id, name: company.name, level: company.level } });
});

module.exports = router;
