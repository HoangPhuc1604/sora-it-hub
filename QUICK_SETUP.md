# SoraITHub - Quick Setup Guide

## Prerequisites
- Node.js 18+ 
- Docker & Docker Compose
- Git

## 1. Database Setup
```bash
# Start PostgreSQL & pgAdmin
docker-compose up -d

# Check services
docker-compose ps
```

**Access:**
- PostgreSQL: `localhost:5432`
- pgAdmin: `http://localhost:5050` (admin@soraithub.com / admin123)

## 2. Backend Setup
```bash
cd backend
npm install
cp env.example .env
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
npm run compile
npm run node
```

**Hardhat node runs on:** `http://localhost:8545`

## 5. Environment Variables
Create `backend/.env` with:
```env
# Database
POSTGRES_USER=soraithub
POSTGRES_PASSWORD=soraithub123
POSTGRES_DB=sora_it_hub
DATABASE_URL=postgresql://soraithub:soraithub123@localhost:5432/sora_it_hub?schema=public

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

# Blockchain (Optional)
SEPOLIA_URL=https://rpc.sepolia.org
PRIVATE_KEY=your_private_key_here
NFT_CONTRACT_ADDRESS=0x72EA5665f91e3d7aAaFFd5Dc2ddbDa709eE25cE4
MARKETPLACE_CONTRACT_ADDRESS=0x8F5D5ef61b6320A6f31997549ed75872C3daD617
CHAIN_ID=11155111
```

## 6. Quick Start Commands
```bash
# Start all services
docker-compose up -d
cd backend && npm run dev &
cd frontend && npm run dev &

# Or start individually
# Database only
docker-compose up -d

# Backend only  
cd backend && npm run dev

# Frontend only
cd frontend && npm run dev
```

## 7. Features
- **Wallet Authentication**: Connect MetaMask/Web3 wallets
- **Social Feed**: Create posts with NFT minting
- **AI Chat**: Intelligent IT support assistant
- **Dashboard**: Analytics and user stats
- **Leaderboard**: User rankings and achievements

## 8. API Endpoints
- `GET /health` - Health check
- `POST /api/auth/connect-wallet` - Wallet login
- `GET /api/auth/nonce/:walletAddress` - Get nonce
- `GET /api/posts` - Get posts
- `POST /api/posts` - Create post
- `GET /api/users` - Get users

## 9. Troubleshooting
- **Database connection failed**: Check if Docker containers are running
- **CORS errors**: Verify ALLOWED_ORIGINS in backend/.env
- **Wallet connection issues**: Check if MetaMask is installed and unlocked
- **Port conflicts**: Change ports in docker-compose.yml or package.json

## 10. Development Notes
- Backend uses Express + PostgreSQL + Redis
- Frontend uses Next.js 15 + TypeScript + Tailwind
- Blockchain uses Hardhat + Solidity
- Authentication is wallet-only (no email/password)
- Database migrations run automatically on backend start
