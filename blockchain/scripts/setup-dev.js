const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Starting local development setup...");

  // Get accounts
  const [deployer, creator, user1, user2, user3] = await ethers.getSigners();

  console.log("Accounts:");
  console.log("Deployer:", deployer.address);
  console.log("Creator:", creator.address);
  console.log("User1:", user1.address);
  console.log("User2:", user2.address);
  console.log("User3:", user3.address);

  // Deploy contracts using the deploy script
  const deployResult = await require("./deploy.js")();

  const nftAddress = deployResult.nftContract;
  const marketplaceAddress = deployResult.marketplace;

  // Get contract instances
  const nftContract = await ethers.getContractAt("SoraITHubNFT", nftAddress);
  const marketplace = await ethers.getContractAt(
    "SoraMarketplace",
    marketplaceAddress
  );

  console.log("\n🎨 Creating sample NFTs and social interactions...");

  // Sample posts data
  const samplePosts = [
    {
      postId: 1,
      price: ethers.parseEther("0.5"),
      content: "My first blockchain post! 🚀",
      hash: "QmSampleHash1234567890abcdef",
    },
    {
      postId: 2,
      price: ethers.parseEther("1.0"),
      content: "Building the future of social media",
      hash: "QmAnotherHash0987654321fedcba",
    },
    {
      postId: 3,
      price: ethers.parseEther("0.75"),
      content: "Decentralized creativity at its finest",
      hash: "QmThirdHash1122334455667788",
    },
  ];

  // Mint sample NFTs
  for (const post of samplePosts) {
    console.log(`\nMinting NFT for post ${post.postId}...`);
    const mintTx = await nftContract
      .connect(creator)
      .mintPostNFT(
        creator.address,
        post.postId,
        post.hash,
        post.price,
        `post-${post.postId}.json`
      );
    await mintTx.wait();
    console.log(`✅ NFT ${post.postId} minted`);

    // Add some social interactions
    console.log(`Adding social interactions to NFT ${post.postId}...`);

    // Random likes from different users
    const likers = [user1, user2, user3].slice(
      0,
      Math.floor(Math.random() * 3) + 1
    );
    for (const liker of likers) {
      const likeTx = await nftContract.connect(liker).likePost(post.postId);
      await likeTx.wait();
    }

    // Random comments
    const comments = [
      "This is amazing! 🔥",
      "Love this content!",
      "Keep up the great work!",
      "Revolutionary idea!",
      "Can't wait to see more!",
    ];

    const commentCount = Math.floor(Math.random() * 3) + 1;
    for (let i = 0; i < commentCount; i++) {
      const commenter = [user1, user2, user3][i % 3];
      const comment = comments[Math.floor(Math.random() * comments.length)];
      const commentTx = await nftContract
        .connect(commenter)
        .addComment(post.postId, comment);
      await commentTx.wait();
    }

    const likes = await nftContract.getLikeCount(post.postId);
    const commentTotal = await nftContract.getCommentCount(post.postId);
    console.log(`  👍 Likes: ${likes}, 💬 Comments: ${commentTotal}`);
  }

  console.log("\n🛒 Creating marketplace listings...");

  // List first two NFTs on marketplace
  for (let i = 1; i <= 2; i++) {
    console.log(`Listing NFT ${i} on marketplace...`);

    // Approve marketplace
    const approveTx = await nftContract
      .connect(creator)
      .approve(marketplaceAddress, i);
    await approveTx.wait();

    // Create listing
    const post = samplePosts[i - 1];
    const listTx = await marketplace.connect(creator).createListing(
      i,
      post.price,
      0,
      0,
      false // Fixed price listing
    );
    await listTx.wait();
    console.log(`✅ NFT ${i} listed for ${ethers.formatEther(post.price)} ETH`);
  }

  // Create an auction for the third NFT
  console.log("\nCreating auction for NFT 3...");
  const approveTx = await nftContract
    .connect(creator)
    .approve(marketplaceAddress, 3);
  await approveTx.wait();

  const auctionTx = await marketplace.connect(creator).createListing(
    3,
    ethers.parseEther("0.1"), // Starting price
    86400, // 24 hours
    0,
    true // Auction
  );
  await auctionTx.wait();
  console.log("✅ Auction created for NFT 3");

  // Place some bids on the auction
  console.log("Placing bids on auction...");
  const bid1Tx = await marketplace
    .connect(user1)
    .placeBid(3, { value: ethers.parseEther("0.2") });
  await bid1Tx.wait();
  console.log("  👤 User1 bid 0.2 ETH");

  const bid2Tx = await marketplace
    .connect(user2)
    .placeBid(3, { value: ethers.parseEther("0.35") });
  await bid2Tx.wait();
  console.log("  👤 User2 bid 0.35 ETH");

  console.log("\n💰 Making an offer...");

  // Make an offer on NFT 1
  const offerTx = await marketplace.connect(user3).makeOffer(
    1,
    86400, // 24 hours
    { value: ethers.parseEther("0.3") }
  );
  await offerTx.wait();
  console.log("✅ User3 made an offer of 0.3 ETH on NFT 1");

  console.log("\n💳 Simulating a purchase...");

  // Buy NFT 2
  const post2 = samplePosts[1];
  const buyTx = await marketplace
    .connect(user1)
    .buyNow(2, { value: post2.price });
  await buyTx.wait();
  console.log(
    `✅ User1 bought NFT 2 for ${ethers.formatEther(post2.price)} ETH`
  );

  // Verify the transfer
  const newOwner = await nftContract.ownerOf(2);
  console.log(`  👤 NFT 2 new owner: ${newOwner}`);

  // Verify social features persist after transfer
  const likesAfterSale = await nftContract.getLikeCount(2);
  const commentsAfterSale = await nftContract.getCommentCount(2);
  console.log(
    `  📊 Social metrics after sale: ${likesAfterSale} likes, ${commentsAfterSale} comments`
  );

  console.log("\n📊 Final Summary:");
  console.log("================");

  console.log("\n🎨 NFT Collection:");
  for (let i = 1; i <= 3; i++) {
    try {
      const owner = await nftContract.ownerOf(i);
      const likes = await nftContract.getLikeCount(i);
      const comments = await nftContract.getCommentCount(i);
      const postNFT = await nftContract.getPostNFT(i);

      console.log(`NFT ${i}:`);
      console.log(`  Owner: ${owner}`);
      console.log(`  Original Price: ${ethers.formatEther(postNFT.price)} ETH`);
      console.log(`  Listed: ${postNFT.isListed}`);
      console.log(`  Likes: ${likes}`);
      console.log(`  Comments: ${comments}`);

      // Get actual comments
      const [commentTexts, commenters] = await nftContract.getComments(i, 0, 5);
      if (commentTexts.length > 0) {
        console.log(`  Latest comments:`);
        commentTexts.forEach((text, idx) => {
          console.log(`    "${text}" - ${commenters[idx].slice(0, 8)}...`);
        });
      }
    } catch (error) {
      console.log(`NFT ${i}: Error retrieving data`);
    }
  }

  console.log("\n🛒 Active Marketplace Listings:");
  for (let i = 1; i <= 3; i++) {
    try {
      const listing = await marketplace.getListing(i);
      if (listing.isActive) {
        console.log(`Listing ${i}:`);
        console.log(`  Token ID: ${listing.tokenId}`);
        console.log(`  Seller: ${listing.seller}`);
        console.log(`  Price: ${ethers.formatEther(listing.price)} ETH`);
        console.log(`  Is Auction: ${listing.isAuction}`);

        if (listing.isAuction) {
          const auction = await marketplace.getAuction(i);
          console.log(`  Highest Bidder: ${auction.highestBidder}`);
          console.log(
            `  Highest Bid: ${ethers.formatEther(auction.highestBid)} ETH`
          );
        }
      }
    } catch (error) {
      // Listing might not exist
    }
  }

  console.log("\n💰 Platform Metrics:");
  const totalSupply = await nftContract.totalSupply();
  const platformFees = await marketplace.platformFeesCollected();
  console.log(`Total NFTs Minted: ${totalSupply}`);
  console.log(
    `Platform Fees Collected: ${ethers.formatEther(platformFees)} ETH`
  );

  console.log("\n🎯 Development Environment Ready!");
  console.log("=====================================");
  console.log("Contract Addresses:");
  console.log(`SoraITHubNFT: ${nftAddress}`);
  console.log(`SoraMarketplace: ${marketplaceAddress}`);
  console.log("\nYou can now:");
  console.log("1. Connect your frontend to these contracts");
  console.log("2. Test social features (likes, comments)");
  console.log("3. Test marketplace functionality");
  console.log("4. Run the test suite with: npm test");
  console.log("5. View contract interactions on local network");

  // Save demo data for frontend
  const demoData = {
    contracts: {
      nft: nftAddress,
      marketplace: marketplaceAddress,
    },
    accounts: {
      deployer: deployer.address,
      creator: creator.address,
      users: [user1.address, user2.address, user3.address],
    },
    samplePosts,
    totalSupply: totalSupply.toString(),
    platformFees: platformFees.toString(),
    features: {
      socialFeatures: true,
      marketplace: true,
      auctions: true,
      offers: true,
      royalties: true,
    },
  };

  const fs = require("fs");
  const path = require("path");

  const demoDataFile = path.join(__dirname, "..", "demo-data.json");
  fs.writeFileSync(demoDataFile, JSON.stringify(demoData, null, 2));
  console.log(`\n💾 Demo data saved to: ${demoDataFile}`);
}

if (require.main === module) {
  main()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

module.exports = main;
