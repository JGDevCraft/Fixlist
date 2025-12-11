import express from 'express';
import prisma from './prisma.js';
import { authRequired } from './middleware.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const uploadDir = path.resolve('src/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${unique}${ext}`);
  },
});
const upload = multer({ storage });

const router = express.Router();

// Photo upload endpoint
router.post('/upload', authRequired, upload.single('photo'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  // Return relative path for DB storage
  const filePath = `/api/issues/uploads/${req.file.filename}`;
  res.status(201).json({ filePath });
});

// List issues for household
router.get('/', authRequired, async (req, res) => {
  try {
    const issues = await prisma.issue.findMany({
      where: { householdId: req.user.householdId },
      include: { assignee: true, comments: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(issues);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create issue
router.post('/', authRequired, async (req, res) => {
  const { title, description, category, urgency, dueDate, photoUrl } = req.body;
  if (!title || !description || !category || !urgency) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  try {
    const issue = await prisma.issue.create({
      data: {
        title,
        description,
        category,
        urgency,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        photoUrl,
        status: 'OPEN',
        householdId: req.user.householdId,
      },
    });
    res.status(201).json(issue);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update issue (assign, status, edit)
router.put('/:id', authRequired, async (req, res) => {
  const { id } = req.params;
  const { title, description, category, urgency, dueDate, status, assignedTo, photoUrl } = req.body;
  try {
    const issue = await prisma.issue.update({
      where: { id },
      data: {
        title,
        description,
        category,
        urgency,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        status,
        assignedTo,
        photoUrl,
      },
    });
    res.json(issue);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete issue
router.delete('/:id', authRequired, async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.issue.delete({ where: { id } });
    res.json({ message: 'Issue deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
