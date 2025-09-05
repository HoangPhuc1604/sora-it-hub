import { Request } from 'express';

// Extend Express Request to include user
export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    username: string;
    displayName: string | null;
    avatar: string | null;
    points: number;
    level: number;
    xp: number;
  };
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: any[];
}

export interface PaginatedResponse<T = any> extends ApiResponse<T> {
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// User types
export interface UserProfile {
  id: string;
  email: string;
  username: string;
  displayName: string | null;
  avatar: string | null;
  bio: string | null;
  points: number;
  level: number;
  xp: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserInput {
  email: string;
  username: string;
  password: string;
  displayName: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

// Post types
export interface PostData {
  id: string;
  title: string;
  content: string;
  imageUrl: string | null;
  tags: string[];
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
  author: {
    id: string;
    username: string;
    displayName: string | null;
    avatar: string | null;
  };
  _count: {
    likes: number;
    comments: number;
  };
}

export interface CreatePostInput {
  title: string;
  content: string;
  imageUrl?: string;
  tags: string[];
}

// Comment types
export interface CommentData {
  id: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  author: {
    id: string;
    username: string;
    displayName: string | null;
    avatar: string | null;
  };
  _count: {
    likes: number;
    replies: number;
  };
}

export interface CreateCommentInput {
  content: string;
  postId: string;
  parentId?: string;
}

// Achievement types
export interface AchievementData {
  id: string;
  name: string;
  description: string;
  icon: string;
  points: number;
  category: string;
}

// JWT Payload
export interface JwtPayload {
  userId: string;
  iat?: number;
  exp?: number;
}

// Error types
export interface ApiError extends Error {
  status?: number;
  statusCode?: number;
}

// Database query options
export interface QueryOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
  filter?: Record<string, any>;
}

// File upload types
export interface UploadedFile {
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  url: string;
}
