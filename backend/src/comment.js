import express from 'express';
import prisma from './prisma.js';
import { authRequired } from './middleware.js';

const router = express.Router();

// List comments for an issue
router.get('/:issueId/comments', authRequired, async (req, res) => {
  const { issueId } = req.params;
  try {
    const comments = await prisma.comment.findMany({
      where: { issueId },
      include: { user: true },
      orderBy: { createdAt: 'asc' },
    });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add comment to an issue
router.post('/:issueId/comments', authRequired, async (req, res) => {
  const { issueId } = req.params;
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: 'Content required' });
  try {
    const comment = await prisma.comment.create({
      data: {
        content,
        issueId,
        userId: req.user.userId,
      },
      include: { user: true },
    });
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
