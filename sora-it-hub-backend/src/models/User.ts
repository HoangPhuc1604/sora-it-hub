import { query } from '../database/connection';

export interface User {
  id: number;
  email?: string;
  username: string;
  password?: string;
  displayName?: string;
  avatar?: string;
  bio?: string;
  points: number;
  level: number;
  xp: number;
  walletAddress?: string;
  authMethod: 'email' | 'wallet';
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserInput {
  email?: string;
  username: string;
  password?: string;
  displayName?: string;
  walletAddress?: string;
  authMethod: 'email' | 'wallet';
}

export interface UpdateUserInput {
  displayName?: string;
  avatar?: string;
  bio?: string;
  points?: number;
  level?: number;
  xp?: number;
  email?: string;
  walletAddress?: string;
}

export class UserModel {
  static async findByEmail(email: string): Promise<User | null> {
    const result = await query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0] || null;
  }

  static async findByUsername(username: string): Promise<User | null> {
    const result = await query(
      'SELECT * FROM users WHERE username = $1',
      [username]
    );
    return result.rows[0] || null;
  }

  static async findByWalletAddress(walletAddress: string): Promise<User | null> {
    const result = await query(
      'SELECT * FROM users WHERE wallet_address = $1',
      [walletAddress]
    );
    return result.rows[0] || null;
  }

  static async findById(id: number): Promise<User | null> {
    const result = await query(
      'SELECT * FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  }

  static async create(userData: CreateUserInput): Promise<User> {
    const result = await query(`
      INSERT INTO users (email, username, password, display_name, wallet_address, auth_method)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [
      userData.email || null,
      userData.username,
      userData.password || null,
      userData.displayName || null,
      userData.walletAddress || null,
      userData.authMethod
    ]);
    return result.rows[0];
  }

  static async update(id: number, userData: UpdateUserInput): Promise<User | null> {
    const setParts: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    Object.entries(userData).forEach(([key, value]) => {
      if (value !== undefined) {
        const dbKey = key === 'displayName' ? 'display_name' : key;
        setParts.push(`${dbKey} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      }
    });

    if (setParts.length === 0) {
      return this.findById(id);
    }

    values.push(id);
    const result = await query(`
      UPDATE users 
      SET ${setParts.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `, values);

    return result.rows[0] || null;
  }

  static async findAll(limit = 20, offset = 0): Promise<User[]> {
    const result = await query(`
      SELECT * FROM users 
      ORDER BY created_at DESC 
      LIMIT $1 OFFSET $2
    `, [limit, offset]);
    return result.rows;
  }

  static async delete(id: number): Promise<boolean> {
    const result = await query('DELETE FROM users WHERE id = $1', [id]);
    return (result.rowCount || 0) > 0;
  }

  static async getStats(userId: number) {
    const result = await query(`
      SELECT 
        u.*,
        (SELECT COUNT(*) FROM posts WHERE author_id = u.id) as post_count,
        (SELECT COUNT(*) FROM comments WHERE author_id = u.id) as comment_count,
        (SELECT COUNT(*) FROM follows WHERE following_id = u.id) as follower_count,
        (SELECT COUNT(*) FROM follows WHERE follower_id = u.id) as following_count
      FROM users u
      WHERE u.id = $1
    `, [userId]);
    return result.rows[0] || null;
  }
}
