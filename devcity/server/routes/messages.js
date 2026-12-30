const express = require('express');
const Message = require('../models/Message');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET /api/messages?channel=general  -> chat history for a channel
router.get('/', async (req, res) => {
  const channel = req.query.channel || 'general';
  const messages = await Message.find({ company: req.user.company, channel })
    .sort({ createdAt: 1 })
    .limit(200);
  res.json(messages);
});

module.exports = router;
