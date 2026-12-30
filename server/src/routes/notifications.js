import { Router } from 'express';
import Notification from '../models/Notification.js';
import { auth } from '../middleware/auth.js';

const r = Router();
r.use(auth);

// Get user notifications
r.get('/', async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50);
  res.json(notifications);
});

// Create notification for authenticated user
r.post('/', async (req, res) => {
  try {
    const notification = await Notification.create({
      ...req.body,
      user: req.user._id,
    });
    res.status(201).json(notification);
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// Get unread notification count
r.get('/unread-count', async (req, res) => {
  const count = await Notification.countDocuments({
    user: req.user._id,
    read: false,
  });
  res.json({ count });
});

// Mark single notification as read
r.patch('/:id/read', async (req, res) => {
  const updated = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { read: true },
    { new: true }
  );
  if (!updated) {
    return res.status(404).json({ success: false, message: 'Notification not found' });
  }
  res.json(updated);
});

// Mark all user notifications as read
r.patch('/read-all', async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.json({ success: true, message: 'All notifications marked as read' });
});

export default r;
