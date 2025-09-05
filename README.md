# SoraITHub

A Web3 platform that combines IT knowledge sharing, AI assistance, and NFT technology for developers and IT professionals.

## Features

- **Dashboard**: Real-time analytics and monitoring
- **AI Chat Bot**: Intelligent assistant for IT support
- **Social Feed**: NFT-powered social media platform
- **Wallet Integration**: Connect crypto wallets for Web3 functionality
- **NFT Minting**: Mint NFTs when creating posts
- **Dark Theme**: Modern, futuristic UI

## Architecture

### Frontend
- Next.js 15 with TypeScript
- Tailwind CSS
- Radix UI components

### Backend
- Express.js API server
- PostgreSQL database
- JWT authentication

### Blockchain
- Hardhat development framework
- NFT contracts and marketplace

## Project Structure

```
sora-it-hub/
├── frontend/                # Next.js frontend
├── backend/                 # Express.js API
├── blockchain/              # Hardhat contracts
└── README.md
```

## Quick Start

### Backend
```bash
cd backend
npm install
docker-compose up -d
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Blockchain
```bash
cd blockchain
npm install
npm run compile
npm run node
```

## License

MIT License - see LICENSE file for details