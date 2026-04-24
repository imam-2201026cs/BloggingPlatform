import express from 'express';
import Comment from '../models/Comment.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// GET comments for a post
router.get('/post/:postId', async (req, res) => {
  try {
    const comments = await Comment.find({ post_id: req.params.postId })
      .populate('user_id', 'name email role avatar')
      .sort({ createdAt: -1 });
    res.json({ comments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADD comment (any logged-in user)
router.post('/', protect, async (req, res) => {
  try {
    const { post_id, comment_text } = req.body;
    if (!comment_text?.trim()) return res.status(400).json({ message: 'Comment text required' });

    const comment = await Comment.create({
      post_id,
      user_id: req.user._id,
      comment_text: comment_text.trim()
    });

    const populated = await comment.populate('user_id', 'name email role avatar');
    res.status(201).json({ comment: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE comment (comment owner or admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    const isOwner = comment.user_id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Comment.findByIdAndDelete(req.params.id);
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: Get all comments
router.get('/all', protect, authorize('admin'), async (req, res) => {
  try {
    const comments = await Comment.find()
      .populate('user_id', 'name email role')
      .populate('post_id', 'title')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ comments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
