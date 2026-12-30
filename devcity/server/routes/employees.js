const express = require('express');
const Employee = require('../models/Employee');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET all employees for the logged-in user's company
router.get('/', async (req, res) => {
  const employees = await Employee.find({ company: req.user.company }).sort({ createdAt: -1 });
  res.json(employees);
});

// POST add employee (Founder only, in a fuller build you'd check req.user.role)
router.post('/', async (req, res) => {
  try {
    const { name, role, email, salary } = req.body;
    if (!name || !email) return res.status(400).json({ message: 'name and email are required.' });

    const employee = await Employee.create({
      company: req.user.company,
      name,
      role: role || 'Developer',
      email,
      salary: salary || 0,
    });
    res.status(201).json(employee);
  } catch (err) {
    res.status(500).json({ message: 'Could not add employee.', error: err.message });
  }
});

// PATCH update employee (role, salary, leave status, performance)
router.patch('/:id', async (req, res) => {
  try {
    const employee = await Employee.findOneAndUpdate(
      { _id: req.params.id, company: req.user.company },
      req.body,
      { new: true }
    );
    if (!employee) return res.status(404).json({ message: 'Employee not found.' });
    res.json(employee);
  } catch (err) {
    res.status(500).json({ message: 'Update failed.', error: err.message });
  }
});

// DELETE employee
router.delete('/:id', async (req, res) => {
  const result = await Employee.findOneAndDelete({ _id: req.params.id, company: req.user.company });
  if (!result) return res.status(404).json({ message: 'Employee not found.' });
  res.json({ message: 'Employee removed.' });
});

module.exports = router;
