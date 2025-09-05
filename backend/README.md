# Sora IT Hub Backend

Backend API for Sora IT Hub built with Express.js and PostgreSQL.

## Features

- Express.js with TypeScript
- PostgreSQL database
- JWT Authentication
- Input validation with Zod
- Rate limiting and security
- Docker support

## Project Structure

```
src/
├── index.ts              # Application entry point
├── middleware/           # Express middleware
├── routes/              # API routes
├── database/            # Database connection and migrations
├── models/              # Data models
├── services/            # Business logic
└── utils/               # Utility functions
```

## API Endpoints

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/posts` - Get posts
- `POST /api/posts` - Create post
- `GET /api/users/:id` - Get user profile
- `POST /api/comments` - Add comment