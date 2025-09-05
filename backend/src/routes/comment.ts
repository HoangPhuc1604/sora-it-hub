import express from 'express';
import { z } from 'zod';
import { CommentModel } from '../models/Comment';
import { auth as authenticateToken, optionalAuth } from '../middleware/auth';

const router = express.Router();

// Validation schemas
const createCommentSchema = z.object({
  content: z.string().min(1, 'Content is required').max(1000, 'Content too long'),
  postId: z.number().int().positive('Invalid post ID'),
  parentId: z.number().int().positive().optional(),
});

const updateCommentSchema = z.object({
  content: z.string().min(1, 'Content is required').max(1000, 'Content too long'),
});

// @desc    Create new comment
// @route   POST /api/comments
// @access  Private
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const validationResult = createCommentSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationResult.error.errors,
      });
    }

    const { content, postId, parentId } = validationResult.data;
    const authorId = (req as any).user.id;

    const comment = await CommentModel.create({
      content,
      postId,
      authorId,
      parentId,
    });

    res.status(201).json({
      success: true,
      message: 'Comment created successfully',
      data: comment,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get comments by post
// @route   GET /api/comments/post/:postId
// @access  Public
router.get('/post/:postId', optionalAuth, async (req, res, next) => {
  try {
    const postId = parseInt(req.params.postId);
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 50);
    const userId = (req as any).user?.id;
    
    if (isNaN(postId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID',
      });
    }

    const comments = await CommentModel.findByPost(postId, { page, limit, userId });

    res.status(200).json({
      success: true,
      data: comments,
      pagination: {
        page,
        limit,
        hasMore: comments.length === limit,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get comment by ID
// @route   GET /api/comments/:id
// @access  Public
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const commentId = parseInt(req.params.id);
    const userId = (req as any).user?.id;
    
    if (isNaN(commentId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid comment ID',
      });
    }

    const comment = await CommentModel.findByIdWithAuthor(commentId, userId);
    
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    res.status(200).json({
      success: true,
      data: comment,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Update comment
// @route   PUT /api/comments/:id
// @access  Private (author only)
router.put('/:id', authenticateToken, async (req, res, next) => {
  try {
    const commentId = parseInt(req.params.id);
    const userId = (req as any).user.id;
    
    if (isNaN(commentId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid comment ID',
      });
    }

    const validationResult = updateCommentSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationResult.error.errors,
      });
    }

    // Check if comment exists and user owns it
    const existingComment = await CommentModel.findById(commentId);
    if (!existingComment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    if (existingComment.authorId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this comment',
      });
    }

    const updatedComment = await CommentModel.update(commentId, validationResult.data);

    res.status(200).json({
      success: true,
      message: 'Comment updated successfully',
      data: updatedComment,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Delete comment
// @route   DELETE /api/comments/:id
// @access  Private (author only)
router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    const commentId = parseInt(req.params.id);
    const userId = (req as any).user.id;
    
    if (isNaN(commentId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid comment ID',
      });
    }

    // Check if comment exists and user owns it
    const existingComment = await CommentModel.findById(commentId);
    if (!existingComment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    if (existingComment.authorId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this comment',
      });
    }

    await CommentModel.delete(commentId);

    res.status(200).json({
      success: true,
      message: 'Comment deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Like/Unlike comment
// @route   POST /api/comments/:id/like
// @access  Private
router.post('/:id/like', authenticateToken, async (req, res, next) => {
  try {
    const commentId = parseInt(req.params.id);
    const userId = (req as any).user.id;
    
    if (isNaN(commentId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid comment ID',
      });
    }

    // Check if comment exists
    const comment = await CommentModel.findById(commentId);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found',
      });
    }

    const result = await CommentModel.toggleLike(commentId, userId);

    res.status(200).json({
      success: true,
      message: result.liked ? 'Comment liked' : 'Comment unliked',
      data: {
        liked: result.liked,
        likeCount: result.likeCount,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Remove like from comment
// @route   DELETE /api/comments/:id/like
// @access  Private
router.delete('/:id/like', authenticateToken, async (req, res, next) => {
  try {
    const commentId = parseInt(req.params.id);
    const userId = (req as any).user.id;
    
    if (isNaN(commentId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid comment ID',
      });
    }

    const result = await CommentModel.removeLike(commentId, userId);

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

// @desc    Get comment replies
// @route   GET /api/comments/:id/replies
// @access  Public
router.get('/:id/replies', optionalAuth, async (req, res, next) => {
  try {
    const commentId = parseInt(req.params.id);
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 10, 20);
    const userId = (req as any).user?.id;
    
    if (isNaN(commentId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid comment ID',
      });
    }

    const replies = await CommentModel.findReplies(commentId, { page, limit, userId });

    res.status(200).json({
      success: true,
      data: replies,
      pagination: {
        page,
        limit,
        hasMore: replies.length === limit,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
