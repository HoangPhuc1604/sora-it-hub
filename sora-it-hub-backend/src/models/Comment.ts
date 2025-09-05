import { query } from '../database/connection';

export interface Comment {
  id: number;
  content: string;
  postId: number;
  authorId: number;
  parentId?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCommentInput {
  content: string;
  postId: number;
  authorId: number;
  parentId?: number;
}

export interface UpdateCommentInput {
  content: string;
}

export interface CommentWithAuthor extends Comment {
  author: {
    id: number;
    username: string;
    displayName: string;
    avatar?: string;
  };
  likeCount: number;
  replyCount: number;
  isLiked?: boolean;
  replies?: CommentWithAuthor[];
}

export class CommentModel {
  static async findById(id: number): Promise<Comment | null> {
    const result = await query(`
      SELECT * FROM comments WHERE id = $1
    `, [id]);

    if (result.rows.length === 0) return null;

    const row = result.rows[0];
    return {
      id: row.id,
      content: row.content,
      postId: row.post_id,
      authorId: row.author_id,
      parentId: row.parent_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  static async findByIdWithAuthor(id: number, userId?: number): Promise<CommentWithAuthor | null> {
    const result = await query(`
      SELECT 
        c.*,
        u.id as author_id,
        u.username,
        u.display_name,
        u.avatar,
        (SELECT COUNT(*) FROM comment_likes WHERE comment_id = c.id) as like_count,
        (SELECT COUNT(*) FROM comments WHERE parent_id = c.id) as reply_count
        ${userId ? `, (SELECT COUNT(*) FROM comment_likes WHERE comment_id = c.id AND user_id = $2) as is_liked` : ''}
      FROM comments c
      JOIN users u ON c.author_id = u.id
      WHERE c.id = $1
    `, userId ? [id, userId] : [id]);

    if (result.rows.length === 0) return null;

    const row = result.rows[0];
    return {
      id: row.id,
      content: row.content,
      postId: row.post_id,
      authorId: row.author_id,
      parentId: row.parent_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      author: {
        id: row.author_id,
        username: row.username,
        displayName: row.display_name,
        avatar: row.avatar
      },
      likeCount: parseInt(row.like_count),
      replyCount: parseInt(row.reply_count),
      isLiked: userId ? row.is_liked > 0 : undefined
    };
  }

  static async findByPost(postId: number, options: {
    page?: number;
    limit?: number;
    userId?: number;
  } = {}): Promise<CommentWithAuthor[]> {
    const { page = 1, limit = 20, userId } = options;
    const offset = (page - 1) * limit;

    const result = await query(`
      SELECT 
        c.*,
        u.id as author_id,
        u.username,
        u.display_name,
        u.avatar,
        (SELECT COUNT(*) FROM comment_likes WHERE comment_id = c.id) as like_count,
        (SELECT COUNT(*) FROM comments WHERE parent_id = c.id) as reply_count
        ${userId ? `, (SELECT COUNT(*) FROM comment_likes WHERE comment_id = c.id AND user_id = $4) as is_liked` : ''}
      FROM comments c
      JOIN users u ON c.author_id = u.id
      WHERE c.post_id = $1 AND c.parent_id IS NULL
      ORDER BY c.created_at DESC
      LIMIT $2 OFFSET $3
    `, userId ? [postId, limit, offset, userId] : [postId, limit, offset]);

    return result.rows.map(row => ({
      id: row.id,
      content: row.content,
      postId: row.post_id,
      authorId: row.author_id,
      parentId: row.parent_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      author: {
        id: row.author_id,
        username: row.username,
        displayName: row.display_name,
        avatar: row.avatar
      },
      likeCount: parseInt(row.like_count),
      replyCount: parseInt(row.reply_count),
      isLiked: userId ? row.is_liked > 0 : undefined
    }));
  }

  static async findReplies(parentId: number, options: {
    page?: number;
    limit?: number;
    userId?: number;
  } = {}): Promise<CommentWithAuthor[]> {
    const { page = 1, limit = 20, userId } = options;
    const offset = (page - 1) * limit;

    const result = await query(`
      SELECT 
        c.*,
        u.id as author_id,
        u.username,
        u.display_name,
        u.avatar,
        (SELECT COUNT(*) FROM comment_likes WHERE comment_id = c.id) as like_count,
        (SELECT COUNT(*) FROM comments WHERE parent_id = c.id) as reply_count
        ${userId ? `, (SELECT COUNT(*) FROM comment_likes WHERE comment_id = c.id AND user_id = $4) as is_liked` : ''}
      FROM comments c
      JOIN users u ON c.author_id = u.id
      WHERE c.parent_id = $1
      ORDER BY c.created_at ASC
      LIMIT $2 OFFSET $3
    `, userId ? [parentId, limit, offset, userId] : [parentId, limit, offset]);

    return result.rows.map(row => ({
      id: row.id,
      content: row.content,
      postId: row.post_id,
      authorId: row.author_id,
      parentId: row.parent_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      author: {
        id: row.author_id,
        username: row.username,
        displayName: row.display_name,
        avatar: row.avatar
      },
      likeCount: parseInt(row.like_count),
      replyCount: parseInt(row.reply_count),
      isLiked: userId ? row.is_liked > 0 : undefined
    }));
  }

  static async create(commentData: CreateCommentInput): Promise<Comment> {
    const result = await query(`
      INSERT INTO comments (content, post_id, author_id, parent_id)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `, [
      commentData.content,
      commentData.postId,
      commentData.authorId,
      commentData.parentId || null
    ]);

    const row = result.rows[0];
    return {
      id: row.id,
      content: row.content,
      postId: row.post_id,
      authorId: row.author_id,
      parentId: row.parent_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  static async update(id: number, updateData: UpdateCommentInput): Promise<Comment | null> {
    const result = await query(`
      UPDATE comments
      SET content = $1, updated_at = $2
      WHERE id = $3
      RETURNING *
    `, [updateData.content, new Date(), id]);

    if (result.rows.length === 0) return null;

    const row = result.rows[0];
    return {
      id: row.id,
      content: row.content,
      postId: row.post_id,
      authorId: row.author_id,
      parentId: row.parent_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  static async delete(id: number): Promise<boolean> {
    const result = await query(`
      DELETE FROM comments WHERE id = $1
    `, [id]);

    return (result.rowCount || 0) > 0;
  }

  static async toggleLike(commentId: number, userId: number): Promise<{ liked: boolean; likeCount: number }> {
    // Check if user already liked the comment
    const existingLike = await query(`
      SELECT id FROM comment_likes WHERE comment_id = $1 AND user_id = $2
    `, [commentId, userId]);

    if (existingLike.rows.length > 0) {
      // Unlike the comment
      await query(`
        DELETE FROM comment_likes WHERE comment_id = $1 AND user_id = $2
      `, [commentId, userId]);
      
      const countResult = await query(`
        SELECT COUNT(*) as count FROM comment_likes WHERE comment_id = $1
      `, [commentId]);
      
      return {
        liked: false,
        likeCount: parseInt(countResult.rows[0].count)
      };
    } else {
      // Like the comment
      await query(`
        INSERT INTO comment_likes (comment_id, user_id) VALUES ($1, $2)
      `, [commentId, userId]);
      
      const countResult = await query(`
        SELECT COUNT(*) as count FROM comment_likes WHERE comment_id = $1
      `, [commentId]);
      
      return {
        liked: true,
        likeCount: parseInt(countResult.rows[0].count)
      };
    }
  }

  static async removeLike(commentId: number, userId: number): Promise<{ likeCount: number }> {
    await query(`
      DELETE FROM comment_likes WHERE comment_id = $1 AND user_id = $2
    `, [commentId, userId]);
    
    const countResult = await query(`
      SELECT COUNT(*) as count FROM comment_likes WHERE comment_id = $1
    `, [commentId]);
    
    return {
      likeCount: parseInt(countResult.rows[0].count)
    };
  }

  static async getLikes(commentId: number, page = 1, limit = 20): Promise<any[]> {
    const offset = (page - 1) * limit;
    
    const result = await query(`
      SELECT 
        cl.*,
        u.id as user_id,
        u.username,
        u.display_name,
        u.avatar
      FROM comment_likes cl
      JOIN users u ON cl.user_id = u.id
      WHERE cl.comment_id = $1
      ORDER BY cl.created_at DESC
      LIMIT $2 OFFSET $3
    `, [commentId, limit, offset]);

    return result.rows.map(row => ({
      id: row.id,
      createdAt: row.created_at,
      user: {
        id: row.user_id,
        username: row.username,
        displayName: row.display_name,
        avatar: row.avatar
      }
    }));
  }
}
