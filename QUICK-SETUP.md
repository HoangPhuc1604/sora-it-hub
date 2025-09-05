# SoraITHub - Quick Setup Guide

## 1. Database Setup and Migration
```bash
docker-compose up -d
cd backend
npm run db:migrate
```

**Access:**
- PostgreSQL: `localhost:5432`
- pgAdmin: `http://localhost:5050` (admin@soraithub.com / admin123)

## 2. Backend Setup
```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

**Backend runs on:** `http://localhost:3001`

## 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

**Frontend runs on:** `http://localhost:3000`

## 4. Blockchain Setup (Optional)
```bash
cd blockchain
npm install
copy .env.example .env
npm run compile
npm run node
```

**Hardhat node runs on:** `http://localhost:8545`

## 5. Features
- **Wallet Authentication**: Connect MetaMask/Web3 wallets
- **Social Feed**: Create posts with NFT minting
- **AI Chat**: Intelligent IT support assistant
- **Dashboard**: Analytics and user stats
- **Leaderboard**: User rankings and achievements

## 6. API Endpoints
- `GET /health` - Health check
- `POST /api/auth/connect-wallet` - Wallet login
- `GET /api/auth/nonce/:walletAddress` - Get nonce
- `GET /api/posts` - Get posts
- `POST /api/posts` - Create post
- `GET /api/users` - Get users