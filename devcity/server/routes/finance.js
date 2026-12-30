const express = require('express');
const FinanceEntry = require('../models/FinanceEntry');
const Company = require('../models/Company');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET /api/finance  -> all entries + a running summary
router.get('/', async (req, res) => {
  const entries = await FinanceEntry.find({ company: req.user.company }).sort({ createdAt: -1 });
  const income = entries.filter((e) => e.type === 'Income').reduce((sum, e) => sum + e.amount, 0);
  const expense = entries.filter((e) => e.type === 'Expense').reduce((sum, e) => sum + e.amount, 0);
  res.json({ entries, summary: { income, expense, net: income - expense } });
});

// POST /api/finance  -> add an income or expense entry
router.post('/', async (req, res) => {
  try {
    const { type, label, amount, note } = req.body;
    if (!type || !label || amount === undefined) {
      return res.status(400).json({ message: 'type, label, and amount are required.' });
    }
    if (!['Income', 'Expense'].includes(type)) {
      return res.status(400).json({ message: 'type must be Income or Expense.' });
    }

    const entry = await FinanceEntry.create({
      company: req.user.company,
      type,
      label,
      amount: Number(amount),
      note: note || '',
    });

    // Keep the Company document's revenue figure in sync with real entries
    const all = await FinanceEntry.find({ company: req.user.company });
    const income = all.filter((e) => e.type === 'Income').reduce((sum, e) => sum + e.amount, 0);
    const expense = all.filter((e) => e.type === 'Expense').reduce((sum, e) => sum + e.amount, 0);
    await Company.findByIdAndUpdate(req.user.company, { revenue: income - expense });

    res.status(201).json(entry);
  } catch (err) {
    res.status(500).json({ message: 'Could not add entry.', error: err.message });
  }
});

// DELETE /api/finance/:id
router.delete('/:id', async (req, res) => {
  const entry = await FinanceEntry.findOneAndDelete({ _id: req.params.id, company: req.user.company });
  if (!entry) return res.status(404).json({ message: 'Entry not found.' });

  const all = await FinanceEntry.find({ company: req.user.company });
  const income = all.filter((e) => e.type === 'Income').reduce((sum, e) => sum + e.amount, 0);
  const expense = all.filter((e) => e.type === 'Expense').reduce((sum, e) => sum + e.amount, 0);
  await Company.findByIdAndUpdate(req.user.company, { revenue: income - expense });

  res.json({ message: 'Entry removed.' });
});

module.exports = router;
