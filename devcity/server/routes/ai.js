const express = require('express');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// POST /api/ai/ask  -> { prompt: "..." }
// Requires OPENAI_API_KEY in server/.env. Without it, this responds clearly
// instead of silently failing, so the AI Assistant room is honest about
// what it needs rather than faking a response.
router.post('/ask', async (req, res) => {
  const { prompt } = req.body;
  if (!prompt || !prompt.trim()) {
    return res.status(400).json({ message: 'prompt is required.' });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(200).json({
      configured: false,
      reply:
        "The AI Assistant isn't wired up yet — add OPENAI_API_KEY to server/.env and restart the " +
        'server to enable real answers here. Until then, this room just echoes that message back.',
    });
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content:
              'You are the AI Project Manager inside DevCity, a virtual startup workspace. ' +
              'Answer concisely and practically, as if helping a small startup team.',
          },
          { role: 'user', content: prompt },
        ],
        max_tokens: 500,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(502).json({
        configured: true,
        message: data.error?.message || 'The AI provider returned an error.',
      });
    }

    res.json({ configured: true, reply: data.choices?.[0]?.message?.content || 'No response generated.' });
  } catch (err) {
    res.status(500).json({ message: 'Could not reach the AI provider.', error: err.message });
  }
});

module.exports = router;
