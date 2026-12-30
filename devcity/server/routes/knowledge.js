const express = require('express');
const KnowledgeDoc = require('../models/KnowledgeDoc');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const docs = await KnowledgeDoc.find({ company: req.user.company }).sort({ createdAt: -1 });
  res.json(docs);
});

router.get('/:id', async (req, res) => {
  const doc = await KnowledgeDoc.findOne({ _id: req.params.id, company: req.user.company });
  if (!doc) return res.status(404).json({ message: 'Document not found.' });
  res.json(doc);
});

router.post('/', async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title) return res.status(400).json({ message: 'title is required.' });

    const doc = await KnowledgeDoc.create({
      company: req.user.company,
      title,
      content: content || '',
      author: req.user.name,
    });
    res.status(201).json(doc);
  } catch (err) {
    res.status(500).json({ message: 'Could not create document.', error: err.message });
  }
});

router.patch('/:id', async (req, res) => {
  const doc = await KnowledgeDoc.findOneAndUpdate(
    { _id: req.params.id, company: req.user.company },
    req.body,
    { new: true }
  );
  if (!doc) return res.status(404).json({ message: 'Document not found.' });
  res.json(doc);
});

router.delete('/:id', async (req, res) => {
  const doc = await KnowledgeDoc.findOneAndDelete({ _id: req.params.id, company: req.user.company });
  if (!doc) return res.status(404).json({ message: 'Document not found.' });
  res.json({ message: 'Document removed.' });
});

module.exports = router;
