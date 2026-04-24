import express from 'express';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import { protect, authorize } from '../middleware/auth.js';
import { generateSummary } from '../controllers/aiSummary.js';

const router = express.Router();

// GET all posts with search + pagination
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 6, search = '', author } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { body: { $regex: search, $options: 'i' } },
        { summary: { $regex: search, $options: 'i' } }
      ];
    }
    if (author) query.author_id = author;

    const total = await Post.countDocuments(query);
    const posts = await Post.find(query)
      .populate('author_id', 'name email role avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      posts,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / limit),
        limit: Number(limit)
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single post
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('author_id', 'name email role avatar');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json({ post });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE post (authors + admins)
router.post('/', protect, authorize('author', 'admin'), async (req, res) => {
  try {
    const { title, body, image_url, tags } = req.body;
    if (!title || !body) return res.status(400).json({ message: 'Title and body are required' });

    // Generate AI summary (generated once and stored)
    const summary = await generateSummary(title, body);

    const post = await Post.create({
      title,
      body,
      image_url: image_url || '',
      author_id: req.user._id,
      summary,
      tags: tags || []
    });

    const populated = await post.populate('author_id', 'name email role avatar');
    res.status(201).json({ post: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE post (author of post OR admin)
router.put('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const isOwner = post.author_id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to edit this post' });
    }

    const { title, body, image_url, tags } = req.body;

    // Regenerate summary only if body changed significantly
    let summary = post.summary;
    if (body && body !== post.body) {
      summary = await generateSummary(title || post.title, body);
    }

    const updated = await Post.findByIdAndUpdate(
      req.params.id,
      { title, body, image_url, tags, summary, updatedAt: Date.now() },
      { new: true, runValidators: true }
    ).populate('author_id', 'name email role avatar');

    res.json({ post: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE post (author OR admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const isOwner = post.author_id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Post.findByIdAndDelete(req.params.id);
    await Comment.deleteMany({ post_id: req.params.id });
    res.json({ message: 'Post deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
