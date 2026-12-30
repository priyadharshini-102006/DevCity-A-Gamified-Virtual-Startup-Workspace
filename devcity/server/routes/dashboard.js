const express = require('express');
const Employee = require('../models/Employee');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Company = require('../models/Company');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// Growth thresholds — deliberately simple and transparent so they're easy to
// explain and tune. Each room's unlockLevel (see office.html / office3d.html)
// lines up with the level reached here.
function computeLevel(stats) {
  let level = 1;
  if (stats.employeeCount >= 2 || stats.completedTasks >= 3) level = 2;
  if (stats.employeeCount >= 3 && stats.completedTasks >= 5) level = 3;   // unlocks Finance Room
  if (stats.totalProjects >= 3) level = Math.max(level, 4);              // unlocks Knowledge Room
  if (stats.completedTasks >= 15) level = Math.max(level, 5);            // unlocks Server Room
  return level;
}

// GET /api/dashboard  -> aggregated numbers for the Company Dashboard room
router.get('/', async (req, res) => {
  const companyId = req.user.company;

  const [company, employeeCount, projects, tasks] = await Promise.all([
    Company.findById(companyId),
    Employee.countDocuments({ company: companyId }),
    Project.find({ company: companyId }),
    Task.find({ company: companyId }),
  ]);

  const activeProjects = projects.filter((p) => p.status === 'Active').length;
  const completedTasks = tasks.filter((t) => t.status === 'Done').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
  const backlogTasks = tasks.filter((t) => t.status === 'Backlog').length;
  const reviewTasks = tasks.filter((t) => t.status === 'Review').length;

  const sprintProgress = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const stats = {
    employeeCount,
    totalProjects: projects.length,
    activeProjects,
    totalTasks: tasks.length,
    completedTasks,
    inProgressTasks,
    reviewTasks,
    backlogTasks,
    sprintProgress,
  };

  // Auto-level the company based on real usage, and persist it so the
  // 2D/3D office hubs unlock the next room as soon as they next load.
  // Level only ever goes up here — it never drops back down if stats dip,
  // and it respects a level set manually via the demo override endpoint.
  const computedLevel = computeLevel(stats);
  const newLevel = Math.max(company?.level || 1, computedLevel);
  if (company && newLevel !== company.level) {
    company.level = newLevel;
    await company.save();
  }

  res.json({
    company: {
      name: company?.name,
      level: company?.level,
      revenue: company?.revenue,
      unlockedRooms: company?.unlockedRooms,
    },
    stats,
  });
});

module.exports = router;

