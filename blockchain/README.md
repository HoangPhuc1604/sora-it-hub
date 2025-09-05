# Sora IT Hub - Blockchain

## Overview

This blockchain component provides NFT functionality for social media posts, allowing users to mint their posts as NFTs with social features (likes, comments) and trade them on a marketplace.

## Architecture

### Core Contracts

#### 1. SoraITHubNFT.sol
- ERC721 NFT contract for social media posts
- Post-to-NFT minting with metadata
- Social features (likes, comments)
- Royalty support (ERC2981)
- Marketplace integration

#### 2. SoraMarketplace.sol
- Marketplace for NFT trading
- Fixed price listings
- Auction system with bidding
- Offer/counter-offer system
- Platform fee collection

## Contract Features

### Social Features
- Like posts
- Add comments with pagination
- Social metrics tracking
- Features persist after ownership transfer

### Marketplace Features
- List NFTs for sale
- Create auctions
- Make offers
- Buy now functionality
- Platform fee collection

### Royalty System
- Configurable royalty percentage
- Royalty distribution on sales
- ERC2981 standard compliance