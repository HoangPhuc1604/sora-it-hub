import express from 'express';
import { z } from 'zod';
import { PostModel } from '../models/Post';
import { auth as authenticateToken } from '../middleware/auth';

const router = express.Router();

// Validation schemas
const createPostSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  content: z.string().min(1, 'Content is required').max(10000, 'Content too long'),
  imageUrl: z.string().url().optional(),
  tags: z.array(z.string()).max(10, 'Too many tags').default([]),
});

const updatePostSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().min(1).max(10000).optional(),
  imageUrl: z.string().url().optional(),
  tags: z.array(z.string()).max(10).optional(),
});

// @desc    Get all posts
// @route   GET /api/posts
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 10, 50);
    const sortBy = (req.query.sortBy as string) || 'createdAt';
    const sortOrder = (req.query.sortOrder as string) || 'desc';
    
    const posts = await PostModel.findAll({
      page,
      limit,
      sortBy,
      sortOrder,
    });

    res.status(200).json({
      success: true,
      data: posts,
      pagination: {
        page,
        limit,
        hasMore: posts.length === limit,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Create new post
// @route   POST /api/posts
// @access  Private
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const validationResult = createPostSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationResult.error.errors,
      });
    }

    const { title, content, imageUrl, tags } = validationResult.data;
    const authorId = (req as any).user.id; // Lấy từ user.id thay vì user.userId

    const post = await PostModel.create({
      title,
      content,
      imageUrl,
      tags,
      authorId,
    });

    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      data: post,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get post by ID
// @route   GET /api/posts/:id
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    const postId = parseInt(req.params.id);
    
    if (isNaN(postId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID',
      });
    }

    const post = await PostModel.findByIdWithAuthor(postId);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    // Increment view count
    await PostModel.incrementViewCount(postId);

    res.status(200).json({
      success: true,
      data: post,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Update post
// @route   PUT /api/posts/:id
// @access  Private (author only)
router.put('/:id', authenticateToken, async (req, res, next) => {
  try {
    const postId = parseInt(req.params.id);
    const userId = (req as any).user.id;
    
    if (isNaN(postId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID',
      });
    }

    const validationResult = updatePostSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationResult.error.errors,
      });
    }

    // Check if post exists and user owns it
    const existingPost = await PostModel.findById(postId);
    if (!existingPost) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    if (existingPost.authorId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this post',
      });
    }

    const updatedPost = await PostModel.update(postId, validationResult.data);

    res.status(200).json({
      success: true,
      message: 'Post updated successfully',
      data: updatedPost,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private (author only)
router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    const postId = parseInt(req.params.id);
    const userId = (req as any).user.id;
    
    if (isNaN(postId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID',
      });
    }

    // Check if post exists and user owns it
    const existingPost = await PostModel.findById(postId);
    if (!existingPost) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    if (existingPost.authorId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this post',
      });
    }

    await PostModel.delete(postId);

    res.status(200).json({
      success: true,
      message: 'Post deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Like/Unlike post
// @route   POST /api/posts/:id/like
// @access  Private
router.post('/:id/like', authenticateToken, async (req, res, next) => {
  try {
    const postId = parseInt(req.params.id);
    const userId = (req as any).user.id;
    
    if (isNaN(postId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID',
      });
    }

    // Check if post exists
    const post = await PostModel.findById(postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    const result = await PostModel.toggleLike(postId, userId);

    res.status(200).json({
      success: true,
      message: result.liked ? 'Post liked' : 'Post unliked',
      data: {
        liked: result.liked,
        likeCount: result.likeCount,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Remove like from post
// @route   DELETE /api/posts/:id/like
// @access  Private
router.delete('/:id/like', authenticateToken, async (req, res, next) => {
  try {
    const postId = parseInt(req.params.id);
    const userId = (req as any).user.id;
    
    if (isNaN(postId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID',
      });
    }

    const result = await PostModel.removeLike(postId, userId);

    res.status(200).json({
      success: true,
      message: 'Like removed',
      data: {
        likeCount: result.likeCount,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get post likes
// @route   GET /api/posts/:id/likes
// @access  Public
router.get('/:id/likes', async (req, res, next) => {
  try {
    const postId = parseInt(req.params.id);
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 50);
    
    if (isNaN(postId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID',
      });
    }

    const likes = await PostModel.getLikes(postId, page, limit);

    res.status(200).json({
      success: true,
      data: likes,
      pagination: {
        page,
        limit,
        hasMore: likes.length === limit,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Search posts
// @route   GET /api/posts/search
// @access  Public
router.get('/search', async (req, res, next) => {
  try {
    const query = req.query.q as string;
    const tags = req.query.tags ? (req.query.tags as string).split(',') : [];
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 10, 50);

    if (!query && tags.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Search query or tags required',
      });
    }

    const posts = await PostModel.search({
      query,
      tags,
      page,
      limit,
    });

    res.status(200).json({
      success: true,
      data: posts,
      pagination: {
        page,
        limit,
        hasMore: posts.length === limit,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get posts by user
// @route   GET /api/posts/user/:userId
// @access  Public
router.get('/user/:userId', async (req, res, next) => {
  try {
    const userId = parseInt(req.params.userId);
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 10, 50);
    
    if (isNaN(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID',
      });
    }

    const posts = await PostModel.findByAuthor(userId, page, limit);

    res.status(200).json({
      success: true,
      data: posts,
      pagination: {
        page,
        limit,
        hasMore: posts.length === limit,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
