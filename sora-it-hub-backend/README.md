# Sora IT Hub Backend

Backend API for Sora IT Hub built with Express.js and PostgreSQL.

## 🚀 Features

- **Express.js** - Fast, unopinionated, minimalist web framework
- **PostgreSQL** - Powerful, open source object-relational database
- **TypeScript** - Type-safe JavaScript development
- **Docker** - Containerized development and deployment
- **JWT Authentication** - Secure user authentication
- **Input Validation** - Request validation with Zod
- **Rate Limiting** - API rate limiting for security
- **CORS** - Cross-origin resource sharing configuration
- **Security** - Helmet.js for security headers

## 📁 Project Structure

```
src/
├── index.ts              # Application entry point
├── middleware/           # Express middleware
│   ├── auth.ts          # Authentication middleware
│   ├── error-handler.ts # Error handling middleware
│   └── not-found.ts     # 404 handler
├── routes/              # API routes
│   ├── auth.ts          # Authentication routes
│   ├── user.ts          # User routes
│   ├── post.ts          # Post routes
│   ├── comment.ts       # Comment routes
│   └── achievement.ts   # Achievement routes
├── database/            # Database
│   ├── connection.ts    # Database connection
│   ├── migrate.ts       # Migration runner
│   ├── seed.ts          # Database seeding
│   └── migrations/      # SQL migration files
└── models/              # Data models
    ├── User.ts          # User model
    └── Post.ts          # Post model
```

## 🛠️ Setup & Installation

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- Git

### Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Update the `.env` file with your configuration:

```env
NODE_ENV=development
PORT=3001

# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/sora_it_hub?schema=public"
POSTGRES_USER=postgres
POSTGRES_PASSWORD=password
POSTGRES_DB=sora_it_hub

# JWT
JWT_SECRET=your_super_secret_jwt_key_here_please_change_in_production
JWT_EXPIRES_IN=7d

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

### Development with Docker (Recommended)

1. **Start the development environment:**

   ```bash
   docker-compose up -d
   ```

2. **View logs:**

   ```bash
   docker-compose logs -f backend
   ```

### Local Development

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Start PostgreSQL with Docker:**

   ```bash
   docker-compose up postgres -d
   ```

3. **Setup database:**

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

## 📝 Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run db:migrate` - Run database migrations
- `npm run db:seed` - Seed database with sample data
- `npm run db:reset` - Reset database (drop all tables and recreate)
- `npm test` - Run tests
- `npm run lint` - Run ESLint

## 🗃️ Database Schema

The application includes the following main entities:

- **Users** - User accounts with profiles and gamification
- **Posts** - User-generated content with tags
- **Comments** - Nested comments on posts
- **Likes** - Like system for posts and comments
- **Follows** - User following system
- **Achievements** - Gamification achievements

## 🔐 API Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 📋 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Users

- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user profile

### Posts

- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create new post
- `GET /api/posts/:id` - Get post by ID
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post

### Comments

- `GET /api/comments` - Get comments
- `POST /api/comments` - Create comment
- `PUT /api/comments/:id` - Update comment
- `DELETE /api/comments/:id` - Delete comment

## 🐳 Docker Commands

### Development

```bash
# Start all services
docker-compose up -d

# Start specific service
docker-compose up postgres -d

# View logs
docker-compose logs -f backend

# Stop all services
docker-compose down

# Rebuild and start
docker-compose up --build -d
```

### Production

```bash
# Deploy to production
docker-compose -f docker-compose.prod.yml up -d

# Update production deployment
docker-compose -f docker-compose.prod.yml up --build -d
```

## ️ Security Features

- **Helmet.js** - Security headers
- **CORS** - Cross-origin resource sharing
- **Rate Limiting** - API request rate limiting
- **JWT** - Secure authentication tokens
- **Password Hashing** - bcrypt password hashing
- **Input Validation** - Zod schema validation

## 🚀 Deployment

### Production Deployment

1. **Set up environment variables:**

   ```bash
   cp .env.example .env.production
   # Update with production values
   ```

2. **Deploy with Docker:**

   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

3. **Run database migrations:**
   ```bash
   docker-compose -f docker-compose.prod.yml exec backend npm run db:migrate
   ```

## 📊 Health Check

The application includes a health check endpoint:

```
GET /health
```

Response:

```json
{
  "status": "OK",
  "message": "Sora IT Hub Backend is running",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "environment": "development"
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.
