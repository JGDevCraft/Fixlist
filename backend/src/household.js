import express from 'express';
import prisma from './prisma.js';
import { authRequired } from './middleware.js';

const router = express.Router();

// Get current user's household
router.get('/me', authRequired, async (req, res) => {
  try {
    const household = await prisma.household.findUnique({
      where: { id: req.user.householdId },
      include: { users: true, issues: true },
    });
    res.json(household);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Join household by invite code
router.post('/join', authRequired, async (req, res) => {
  const { inviteCode } = req.body;
  try {
    const household = await prisma.household.findUnique({ where: { inviteCode } });
    if (!household) return res.status(404).json({ error: 'Invalid invite code' });
    await prisma.user.update({
      where: { id: req.user.userId },
      data: { householdId: household.id, role: 'MEMBER' },
    });
    res.json({ message: 'Joined household', household });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
