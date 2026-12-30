const express = require('express');
const Deployment = require('../models/Deployment');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET /api/deployments  -> deployment history
router.get('/', async (req, res) => {
  const deployments = await Deployment.find({ company: req.user.company }).sort({ createdAt: -1 });
  res.json(deployments);
});

// POST /api/deployments  -> trigger a (simulated) deployment
// There's no real server to deploy to here — this models the workflow
// realistically (a deploy record, an environment, a pass/fail outcome)
// so it's a genuine extension point for hooking up a real CI/CD webhook later.
router.post('/', async (req, res) => {
  try {
    const { environment, version } = req.body;
    if (!version) return res.status(400).json({ message: 'version is required, e.g. v1.0.3' });

    // Simulate a realistic outcome: deployments mostly succeed
    const status = Math.random() < 0.85 ? 'Success' : 'Failed';

    const deployment = await Deployment.create({
      company: req.user.company,
      environment: environment || 'Staging',
      version,
      status,
      triggeredBy: req.user.name,
    });

    res.status(201).json(deployment);
  } catch (err) {
    res.status(500).json({ message: 'Could not start deployment.', error: err.message });
  }
});

module.exports = router;
