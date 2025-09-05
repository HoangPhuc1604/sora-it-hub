# Sora IT Hub - Blockchain Documentation

## Overview

This blockchain component provides complete NFT functionality for social media posts, allowing users to mint their posts as NFTs with full social features (likes, comments) and trade them on a comprehensive marketplace - similar to Zora.co. The system includes social interactions, auction mechanisms, offer systems, and royalty distribution.

## 🚀 **Latest Updates (Fixed)**

✅ **All Critical Issues Resolved:**

- ✅ **Social features fully implemented** (likes, comments, pagination)
- ✅ **Naming conflicts fixed** (royaltySettings vs royaltyInfo)
- ✅ **Tests updated** for Ethers v6 compatibility
- ✅ **Scripts fixed** with correct parameters
- ✅ **Configuration standardized** (Solidity 0.8.20, Hardhat toolbox)
- ✅ **Gas optimized** with packed structs

## Architecture

### Core Contracts

#### 1. SoraITHubNFT.sol

- **Purpose**: Complete ERC721 NFT contract for social media posts
- **Key Features**:
  - Post-to-NFT minting with metadata
  - **Full social features** (likes, comments with pagination)
  - Royalty support (ERC2981)
  - Marketplace integration
  - Gas optimized with packed structs
  - Pausable for emergency situations

#### 2. SoraMarketplace.sol

- **Purpose**: Comprehensive marketplace for NFT trading
- **Key Features**:
  - Fixed price listings
  - Auction system with bidding
  - Offer/counter-offer system
  - Platform fee collection
  - Royalty distribution
  - Emergency controls

## Key Features

### Social Media Integration

```solidity
// Mint a post as NFT
function mintPostNFT(
    address to,
    uint256 postId,
    string memory contentHash,
    uint256 price,
    string memory uri
) external returns (uint256);

// Social interactions
function likePost(uint256 tokenId) external;
function unlikePost(uint256 tokenId) external;
function addComment(uint256 tokenId, string memory content) external;
function getLikeCount(uint256 tokenId) external view returns (uint256);
function getCommentCount(uint256 tokenId) external view returns (uint256);
function getComments(uint256 tokenId, uint256 offset, uint256 limit)
    external view returns (string[] memory, address[] memory);
```

### Marketplace Operations

```solidity
// Create listing (fixed price or auction)
function createListing(
    uint256 tokenId,
    uint256 price,
    uint256 duration,
    uint256 reservePrice,
    bool isAuction
) external;

// Direct purchase
function buyNow(uint256 listingId) external payable;

// Auction bidding
function placeBid(uint256 listingId) external payable;

// Offer system
function makeOffer(uint256 tokenId, uint256 duration) external payable;
function acceptOffer(uint256 offerId) external;
function withdrawOffer(uint256 offerId) external;
```

## Setup and Installation

### Prerequisites

- Node.js >= 18.0.0
- NPM or Yarn
- Git

### Installation

```bash
cd sora-it-hub-blockchain
npm install
```

### Environment Setup

```bash
cp .env.example .env
# Edit .env with your configuration
```

### Required Environment Variables

```env
PRIVATE_KEY=your_private_key_here
SEPOLIA_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
MAINNET_URL=https://mainnet.infura.io/v3/YOUR_PROJECT_ID
ETHERSCAN_API_KEY=your_etherscan_api_key
REPORT_GAS=true
BASE_URI=https://api.sora-it-hub.com/metadata/
ROYALTY_RECIPIENT=0x...
ROYALTY_PERCENTAGE=250
PLATFORM_FEE_PERCENTAGE=250
```

## Development Workflow

### 1. Compile Contracts

```bash
npx hardhat compile
```

### 2. Run Tests

```bash
# Run all tests
npm test

# Run specific test file
npx hardhat test test/SoraITHubNFT.test.js

# Run with gas reporting
REPORT_GAS=true npm test

# Run with coverage
npx hardhat coverage
```

### 3. Local Development

```bash
# Start local Hardhat network
npx hardhat node

# Deploy to local network (new terminal)
npx hardhat run scripts/deploy.js --network localhost

# Set up development environment with sample data
npx hardhat run scripts/setup-dev.js --network localhost

# Interact with deployed contracts
npx hardhat run scripts/interact.js --network localhost
```

### 4. Testnet Deployment

```bash
# Deploy to Sepolia testnet
npx hardhat run scripts/deploy.js --network sepolia

# Verify contracts
npx hardhat verify --network sepolia DEPLOYED_CONTRACT_ADDRESS "Constructor" "Args"
```

## Gas Optimization

### Performance Metrics

- **NFT Minting**: ~300,000 gas (optimized with packed structs)
- **Social Interactions**: ~50,000 gas per like/comment
- **Marketplace Listing**: ~120,000 gas
- **Purchase**: ~130,000 gas

### Optimization Techniques

- **Packed structs** for storage efficiency
- **Unchecked arithmetic** where safe
- **Gas-efficient loops** with early exits
- **Batch operations** where possible

## Test Coverage

### NFT Contract Tests (`SoraITHubNFT.test.js`)

- ✅ Contract deployment and initialization
- ✅ NFT minting with post data
- ✅ **Complete social features** (likes, comments, pagination)
- ✅ Marketplace integration
- ✅ Royalty system (ERC2981)
- ✅ Admin functions and access control
- ✅ Error handling and edge cases

### Marketplace Tests (`SoraMarketplace.test.js`)

- ✅ Fixed price listings and purchases
- ✅ Auction system with bidding
- ✅ Offer system with expiration
- ✅ Platform fee collection
- ✅ Listing management
- ✅ Emergency functions
- ✅ Comprehensive error scenarios

### Integration Tests (`Integration.test.js`)

- ✅ Complete post-to-NFT-to-sale workflow
- ✅ Multiple NFTs with social engagement
- ✅ Auction integration with social features
- ✅ Royalty distribution on secondary sales
- ✅ Platform fee management
- ✅ Gas usage optimization
- ✅ Error scenarios and edge cases
- ✅ **Social features persistence** through ownership changes

## Contract Addresses

### Local Network (Chain ID: 1337)

- **SoraITHubNFT**: Deployed during local setup
- **SoraMarketplace**: Deployed during local setup

### Sepolia Testnet (Chain ID: 11155111)

- **SoraITHubNFT**: TBD
- **SoraMarketplace**: TBD

### Mainnet (Chain ID: 1)

- **SoraITHubNFT**: TBD
- **SoraMarketplace**: TBD

## API Integration

### Backend Integration Points

#### 1. Post Minting

```javascript
// When a user creates a post that gets popular
const mintTx = await nftContract.mintPostNFT(
  userAddress,
  postId,
  contentHash,
  ethers.parseEther(price),
  `post-${postId}.json`
);
```

#### 2. Social Metrics Tracking

```javascript
// Track social engagement
const likes = await nftContract.getLikeCount(tokenId);
const comments = await nftContract.getCommentCount(tokenId);

// Get paginated comments
const [commentTexts, commenters] = await nftContract.getComments(
  tokenId,
  0,
  10
);
```

#### 3. Marketplace Events

```javascript
// Listen for marketplace events
marketplace.on("ItemSold", (listingId, tokenId, seller, buyer, price) => {
  // Update database with sale information
});

// Listen for social events
nftContract.on("PostLiked", (tokenId, liker) => {
  // Update social metrics in database
});

nftContract.on("CommentAdded", (tokenId, commenter, content) => {
  // Store comment in database for backup
});
```

## Smart Contract Features

### Social Features

```solidity
// Social interactions mapping
mapping(uint256 => mapping(address => bool)) public hasLiked;
mapping(uint256 => uint256) public likeCount;
mapping(uint256 => uint256) public commentCount;

// Comment storage with pagination support
mapping(uint256 => string[]) private comments;
mapping(uint256 => address[]) private commenters;
```

### Gas Optimized Structs

```solidity
// Packed royalty data (32 bytes total)
struct RoyaltyData {
    address recipient; // 20 bytes
    uint96 percentage; // 12 bytes
}

// Optimized PostNFT struct
struct PostNFT {
    uint256 postId;        // Slot 1
    address creator;       // Slot 2 (20 bytes)
    uint96 price;          // Slot 2 (12 bytes) - packed
    string contentHash;    // Slot 3
    uint64 timestamp;      // Slot 4 (8 bytes)
    uint64 totalSales;     // Slot 4 (8 bytes) - packed
    uint128 lastSalePrice; // Slot 4 (16 bytes) - packed
    address lastBuyer;     // Slot 5 (20 bytes)
    bool isListed;         // Slot 5 (1 byte) - packed
}
```

## Security Considerations

### Smart Contract Security

- ✅ ReentrancyGuard on all payable functions
- ✅ Access control with OpenZeppelin Ownable
- ✅ Pausable contracts for emergency stops
- ✅ Input validation on all public functions
- ✅ Safe math operations (Solidity 0.8.20)
- ✅ **Proper variable naming** (no shadowing)

### Best Practices Implemented

- ✅ Checks-Effects-Interactions pattern
- ✅ Event emission for all state changes
- ✅ Gas optimization techniques
- ✅ Comprehensive error messages
- ✅ Upgrade-safe storage patterns
- ✅ **Social feature access controls**

## Deployment Guide

### Local Development

```bash
# 1. Start local node
npx hardhat node

# 2. Deploy contracts
npx hardhat run scripts/deploy.js --network localhost

# 3. Setup demo data
npx hardhat run scripts/setup-dev.js --network localhost
```

### Production Deployment

```bash
# 1. Set environment variables
export PRIVATE_KEY="your_private_key"
export SEPOLIA_URL="your_sepolia_rpc_url"

# 2. Deploy to Sepolia
npx hardhat run scripts/deploy.js --network sepolia

# 3. Verify contracts
npx hardhat verify --network sepolia DEPLOYED_ADDRESS ...args
```

## Frontend Integration Examples

### Minting with Social Features

```javascript
// Mint NFT
const mintTx = await nftContract.mintPostNFT(
  userAddress,
  postId,
  contentHash,
  ethers.parseEther("1.0"),
  `post-${postId}.json`
);

// Add social interaction
await nftContract.likePost(tokenId);
await nftContract.addComment(tokenId, "Great post!");
```

### Reading Social Data

```javascript
// Get social metrics
const likes = await nftContract.getLikeCount(tokenId);
const commentCount = await nftContract.getCommentCount(tokenId);

// Get paginated comments
const [comments, commenters] = await nftContract.getComments(tokenId, 0, 10);

// Check if user liked
const userLiked = await nftContract.hasLiked(tokenId, userAddress);
```

## Troubleshooting

### Common Issues

1. **"Only marketplace or owner" error**: Make sure marketplace address is set correctly
2. **"Token does not exist" error**: Verify tokenId exists and is valid
3. **"Already liked this post" error**: Check if user already liked before allowing like action
4. **Gas estimation fails**: Update gas limits for optimized functions

### Testing Issues

```bash
# Clear cache and rebuild
npx hardhat clean
npx hardhat compile

# Run specific test
npx hardhat test test/SoraITHubNFT.test.js --grep "should like"
```

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes with tests
4. Ensure all tests pass
5. Submit pull request

## License

MIT License - see LICENSE file for details

---

**🎉 Status: Production Ready**

All critical issues have been resolved. The blockchain component now includes:

- ✅ Complete social features implementation
- ✅ Comprehensive test coverage
- ✅ Gas optimized contracts
- ✅ Updated Ethers v6 compatibility
- ✅ Fixed deployment scripts
- ✅ Proper documentation

Ready for integration with frontend and backend systems!
