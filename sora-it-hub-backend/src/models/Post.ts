import { query } from '../database/connection';

export interface Post {
  id: number;
  title: string;
  content: string;
  imageUrl?: string;
  tags: string[];
  authorId: number;
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePostInput {
  title: string;
  content: string;
  imageUrl?: string;
  tags: string[];
  authorId: number;
}

export interface UpdatePostInput {
  title?: string;
  content?: string;
  imageUrl?: string;
  tags?: string[];
}

export interface PostWithAuthor extends Post {
  author: {
    id: number;
    username: string;
    displayName: string;
    avatar?: string;
  };
  likeCount: number;
  commentCount: number;
  isLiked?: boolean;
}

export class PostModel {
  static async findById(id: number): Promise<Post | null> {
    const result = await query(`
      SELECT * FROM posts WHERE id = $1
    `, [id]);

    if (result.rows.length === 0) return null;

    const row = result.rows[0];
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      imageUrl: row.image_url,
      tags: row.tags,
      authorId: row.author_id,
      viewCount: row.view_count,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  static async findByIdWithAuthor(id: number, userId?: number): Promise<PostWithAuthor | null> {
    const result = await query(`
      SELECT 
        p.*,
        u.id as author_id,
        u.username,
        u.display_name,
        u.avatar,
        (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as like_count,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comment_count
        ${userId ? `, (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND user_id = $2) as is_liked` : ''}
      FROM posts p
      JOIN users u ON p.author_id = u.id
      WHERE p.id = $1
    `, userId ? [id, userId] : [id]);

    if (result.rows.length === 0) return null;

    const row = result.rows[0];
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      imageUrl: row.image_url,
      tags: row.tags,
      authorId: row.author_id,
      viewCount: row.view_count,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      author: {
        id: row.author_id,
        username: row.username,
        displayName: row.display_name,
        avatar: row.avatar
      },
      likeCount: parseInt(row.like_count),
      commentCount: parseInt(row.comment_count),
      isLiked: userId ? row.is_liked > 0 : undefined
    };
  }

  static async findAll(options: {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: string;
    userId?: number;
  } = {}): Promise<PostWithAuthor[]> {
    const {
      page = 1,
      limit = 20,
      sortBy = 'created_at',
      sortOrder = 'desc',
      userId
    } = options;

    const offset = (page - 1) * limit;
    const orderDirection = sortOrder.toLowerCase() === 'asc' ? 'ASC' : 'DESC';
    
    // Validate sortBy field
    const validSortFields = ['created_at', 'updated_at', 'view_count', 'title'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'created_at';

    const result = await query(`
      SELECT 
        p.*,
        u.id as author_id,
        u.username,
        u.display_name,
        u.avatar,
        (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as like_count,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comment_count
        ${userId ? `, (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND user_id = $3) as is_liked` : ''}
      FROM posts p
      JOIN users u ON p.author_id = u.id
      ORDER BY p.${sortField} ${orderDirection}
      LIMIT $1 OFFSET $2
    `, userId ? [limit, offset, userId] : [limit, offset]);

    return result.rows.map(row => ({
      id: row.id,
      title: row.title,
      content: row.content,
      imageUrl: row.image_url,
      tags: row.tags,
      authorId: row.author_id,
      viewCount: row.view_count,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      author: {
        id: row.author_id,
        username: row.username,
        displayName: row.display_name,
        avatar: row.avatar
      },
      likeCount: parseInt(row.like_count),
      commentCount: parseInt(row.comment_count),
      isLiked: userId ? row.is_liked > 0 : undefined
    }));
  }

  static async create(postData: CreatePostInput): Promise<Post> {
    const result = await query(`
      INSERT INTO posts (title, content, image_url, tags, author_id)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `, [
      postData.title,
      postData.content,
      postData.imageUrl,
      postData.tags, // PostgreSQL text[] - không cần JSON.stringify
      postData.authorId
    ]);

    const row = result.rows[0];
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      imageUrl: row.image_url,
      tags: row.tags,
      authorId: row.author_id,
      viewCount: row.view_count,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  static async update(id: number, updateData: UpdatePostInput): Promise<Post | null> {
    const setParts: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    // Build dynamic SET clause
    Object.entries(updateData).forEach(([key, value]) => {
      if (value !== undefined) {
        const dbKey = key === 'imageUrl' ? 'image_url' : key;
        setParts.push(`${dbKey} = $${paramIndex}`);
        values.push(value); // PostgreSQL text[] - không cần JSON.stringify cho tags
        paramIndex++;
      }
    });

    if (setParts.length === 0) {
      return this.findById(id);
    }

    // Add updated_at
    setParts.push(`updated_at = $${paramIndex}`);
    values.push(new Date());
    paramIndex++;

    // Add id for WHERE clause
    values.push(id);

    const result = await query(`
      UPDATE posts
      SET ${setParts.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `, values);

    if (result.rows.length === 0) return null;

    const row = result.rows[0];
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      imageUrl: row.image_url,
      tags: row.tags,
      authorId: row.author_id,
      viewCount: row.view_count,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  static async delete(id: number): Promise<boolean> {
    const result = await query(`
      DELETE FROM posts WHERE id = $1
    `, [id]);

    return (result.rowCount || 0) > 0;
  }

  static async incrementViewCount(id: number): Promise<void> {
    await query(`
      UPDATE posts SET view_count = view_count + 1 WHERE id = $1
    `, [id]);
  }

  static async findByAuthor(authorId: number, page = 1, limit = 20): Promise<PostWithAuthor[]> {
    const offset = (page - 1) * limit;
    
    const result = await query(`
      SELECT 
        p.*,
        u.id as author_id,
        u.username,
        u.display_name,
        u.avatar,
        (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as like_count,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comment_count
      FROM posts p
      JOIN users u ON p.author_id = u.id
      WHERE p.author_id = $1
      ORDER BY p.created_at DESC
      LIMIT $2 OFFSET $3
    `, [authorId, limit, offset]);

    return result.rows.map(row => ({
      id: row.id,
      title: row.title,
      content: row.content,
      imageUrl: row.image_url,
      tags: row.tags,
      authorId: row.author_id,
      viewCount: row.view_count,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      author: {
        id: row.author_id,
        username: row.username,
        displayName: row.display_name,
        avatar: row.avatar
      },
      likeCount: parseInt(row.like_count),
      commentCount: parseInt(row.comment_count),
    }));
  }

  static async toggleLike(postId: number, userId: number): Promise<{ liked: boolean; likeCount: number }> {
    // Check if user already liked the post
    const existingLike = await query(`
      SELECT id FROM likes WHERE post_id = $1 AND user_id = $2
    `, [postId, userId]);

    if (existingLike.rows.length > 0) {
      // Unlike the post
      await query(`
        DELETE FROM likes WHERE post_id = $1 AND user_id = $2
      `, [postId, userId]);
      
      const countResult = await query(`
        SELECT COUNT(*) as count FROM likes WHERE post_id = $1
      `, [postId]);
      
      return {
        liked: false,
        likeCount: parseInt(countResult.rows[0].count)
      };
    } else {
      // Like the post
      await query(`
        INSERT INTO likes (post_id, user_id) VALUES ($1, $2)
      `, [postId, userId]);
      
      const countResult = await query(`
        SELECT COUNT(*) as count FROM likes WHERE post_id = $1
      `, [postId]);
      
      return {
        liked: true,
        likeCount: parseInt(countResult.rows[0].count)
      };
    }
  }

  static async removeLike(postId: number, userId: number): Promise<{ likeCount: number }> {
    await query(`
      DELETE FROM likes WHERE post_id = $1 AND user_id = $2
    `, [postId, userId]);
    
    const countResult = await query(`
      SELECT COUNT(*) as count FROM likes WHERE post_id = $1
    `, [postId]);
    
    return {
      likeCount: parseInt(countResult.rows[0].count)
    };
  }

  static async getLikes(postId: number, page = 1, limit = 20): Promise<any[]> {
    const offset = (page - 1) * limit;
    
    const result = await query(`
      SELECT 
        l.*,
        u.id as user_id,
        u.username,
        u.display_name,
        u.avatar
      FROM likes l
      JOIN users u ON l.user_id = u.id
      WHERE l.post_id = $1
      ORDER BY l.created_at DESC
      LIMIT $2 OFFSET $3
    `, [postId, limit, offset]);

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

  static async search(options: {
    query?: string;
    tags?: string[];
    page?: number;
    limit?: number;
  }): Promise<PostWithAuthor[]> {
    const { query: searchQuery, tags, page = 1, limit = 20 } = options;
    const offset = (page - 1) * limit;

    let whereConditions: string[] = [];
    let params: any[] = [];
    let paramIndex = 1;

    if (searchQuery) {
      whereConditions.push(`(p.title ILIKE $${paramIndex} OR p.content ILIKE $${paramIndex})`);
      params.push(`%${searchQuery}%`);
      paramIndex++;
    }

    if (tags && tags.length > 0) {
      const tagConditions = tags.map((tag, index) => {
        const condition = `$${paramIndex} = ANY(p.tags)`;
        params.push(tag);
        paramIndex++;
        return condition;
      });
      whereConditions.push(`(${tagConditions.join(' OR ')})`);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
    
    params.push(limit, offset);

    const result = await query(`
      SELECT 
        p.*,
        u.id as author_id,
        u.username,
        u.display_name,
        u.avatar,
        (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as like_count,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comment_count
      FROM posts p
      JOIN users u ON p.author_id = u.id
      ${whereClause}
      ORDER BY p.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `, params);

    return result.rows.map(row => ({
      id: row.id,
      title: row.title,
      content: row.content,
      imageUrl: row.image_url,
      tags: row.tags,
      authorId: row.author_id,
      viewCount: row.view_count,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      author: {
        id: row.author_id,
        username: row.username,
        displayName: row.display_name,
        avatar: row.avatar
      },
      likeCount: parseInt(row.like_count),
      commentCount: parseInt(row.comment_count),
    }));
  }
}
