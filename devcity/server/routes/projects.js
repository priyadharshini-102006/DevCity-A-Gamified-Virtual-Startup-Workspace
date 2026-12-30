const express = require('express');
const Project = require('../models/Project');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// ---------- Projects ----------

router.get('/', async (req, res) => {
  const projects = await Project.find({ company: req.user.company }).sort({ createdAt: -1 });
  res.json(projects);
});

router.post('/', async (req, res) => {
  try {
    const { title, description, deadline } = req.body;
    if (!title) return res.status(400).json({ message: 'title is required.' });

    const project = await Project.create({
      company: req.user.company,
      title,
      description: description || '',
      deadline: deadline || null,
    });
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: 'Could not create project.', error: err.message });
  }
});

router.patch('/:id', async (req, res) => {
  const project = await Project.findOneAndUpdate(
    { _id: req.params.id, company: req.user.company },
    req.body,
    { new: true }
  );
  if (!project) return res.status(404).json({ message: 'Project not found.' });
  res.json(project);
});

router.delete('/:id', async (req, res) => {
  const project = await Project.findOneAndDelete({ _id: req.params.id, company: req.user.company });
  if (!project) return res.status(404).json({ message: 'Project not found.' });
  await Task.deleteMany({ project: project._id });
  res.json({ message: 'Project and its tasks removed.' });
});

// ---------- Tasks (Kanban) ----------

// GET /api/projects/:projectId/tasks
router.get('/:projectId/tasks', async (req, res) => {
  const tasks = await Task.find({ project: req.params.projectId, company: req.user.company }).sort({ createdAt: 1 });
  res.json(tasks);
});

// POST /api/projects/:projectId/tasks
router.post('/:projectId/tasks', async (req, res) => {
  try {
    const { title, description, assignee, priority, deadline } = req.body;
    if (!title) return res.status(400).json({ message: 'title is required.' });

    const task = await Task.create({
      project: req.params.projectId,
      company: req.user.company,
      title,
      description: description || '',
      assignee: assignee || '',
      priority: priority || 'Medium',
      deadline: deadline || null,
    });
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: 'Could not create task.', error: err.message });
  }
});

// PATCH /api/projects/tasks/:taskId  -> move between columns / edit
router.patch('/tasks/:taskId', async (req, res) => {
  const task = await Task.findOneAndUpdate(
    { _id: req.params.taskId, company: req.user.company },
    req.body,
    { new: true }
  );
  if (!task) return res.status(404).json({ message: 'Task not found.' });
  res.json(task);
});

// DELETE /api/projects/tasks/:taskId
router.delete('/tasks/:taskId', async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.taskId, company: req.user.company });
  if (!task) return res.status(404).json({ message: 'Task not found.' });
  res.json({ message: 'Task removed.' });
});

module.exports = router;
