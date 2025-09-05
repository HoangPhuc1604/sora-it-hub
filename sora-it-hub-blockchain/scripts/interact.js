const { ethers } = require("hardhat");

async function main() {
  console.log("🔧 Starting interaction with deployed contracts...");

  // You can update these addresses after deployment
  const NFT_CONTRACT_ADDRESS =
    process.env.NFT_CONTRACT_ADDRESS || "YOUR_NFT_CONTRACT_ADDRESS";
  const MARKETPLACE_CONTRACT_ADDRESS =
    process.env.MARKETPLACE_CONTRACT_ADDRESS ||
    "YOUR_MARKETPLACE_CONTRACT_ADDRESS";

  if (
    NFT_CONTRACT_ADDRESS === "YOUR_NFT_CONTRACT_ADDRESS" ||
    MARKETPLACE_CONTRACT_ADDRESS === "YOUR_MARKETPLACE_CONTRACT_ADDRESS"
  ) {
    console.log(
      "❌ Please set the contract addresses in the script or environment variables"
    );
    console.log("You can find them in the deployment output or demo-data.json");
    return;
  }

  // Get signers
  const [deployer, creator, user1, user2] = await ethers.getSigners();

  // Get contract instances
  console.log("📋 Getting contract instances...");
  const nftContract = await ethers.getContractAt(
    "SoraITHubNFT",
    NFT_CONTRACT_ADDRESS
  );
  const marketplace = await ethers.getContractAt(
    "SoraMarketplace",
    MARKETPLACE_CONTRACT_ADDRESS
  );

  console.log("NFT Contract:", await nftContract.getAddress());
  console.log("Marketplace Contract:", await marketplace.getAddress());

  try {
    console.log("\n📊 Current Contract State:");

    // Check NFT contract info
    const nftName = await nftContract.name();
    const nftSymbol = await nftContract.symbol();
    const totalSupply = await nftContract.totalSupply();

    console.log(`NFT Collection: ${nftName} (${nftSymbol})`);
    console.log(`Total Supply: ${totalSupply}`);

    // Check marketplace info
    const platformFees = await marketplace.platformFeesCollected();
    console.log(
      `Platform Fees Collected: ${ethers.formatEther(platformFees)} ETH`
    );

    console.log("\n🎨 Demonstrating NFT operations...");

    // 1. Mint a new NFT
    console.log("\n1️⃣ Minting new NFT...");
    const newPostId = 999;
    const price = ethers.parseEther("0.5");
    const contentHash = "QmDemoContentHash123456789";

    const mintTx = await nftContract
      .connect(creator)
      .mintPostNFT(
        creator.address,
        newPostId,
        contentHash,
        price,
        "demo-post-999.json"
      );
    const mintReceipt = await mintTx.wait();
    console.log(`✅ NFT minted! Gas used: ${mintReceipt.gasUsed}`);

    const newTotalSupply = await nftContract.totalSupply();
    const newTokenId = newTotalSupply;
    console.log(`New Token ID: ${newTokenId}`);

    // 2. Add social interactions
    console.log("\n2️⃣ Adding social interactions...");

    // Like the post
    const likeTx = await nftContract.connect(user1).likePost(newTokenId);
    await likeTx.wait();
    console.log("✅ User1 liked the post");

    const anotherLikeTx = await nftContract.connect(user2).likePost(newTokenId);
    await anotherLikeTx.wait();
    console.log("✅ User2 liked the post");

    // Add comments
    const commentTx1 = await nftContract
      .connect(user1)
      .addComment(newTokenId, "Amazing NFT! 🔥");
    await commentTx1.wait();
    console.log("✅ User1 added a comment");

    const commentTx2 = await nftContract
      .connect(user2)
      .addComment(newTokenId, "Love the content!");
    await commentTx2.wait();
    console.log("✅ User2 added a comment");

    // Check social metrics
    const likeCount = await nftContract.getLikeCount(newTokenId);
    const commentCount = await nftContract.getCommentCount(newTokenId);
    console.log(`Post metrics: ${likeCount} likes, ${commentCount} comments`);

    // Get comments
    const [comments, commenters] = await nftContract.getComments(
      newTokenId,
      0,
      10
    );
    console.log("Comments:");
    comments.forEach((comment, index) => {
      console.log(`  ${commenters[index]}: "${comment}"`);
    });

    // 3. List on marketplace
    console.log("\n3️⃣ Listing on marketplace...");

    // Approve marketplace
    const approveTx = await nftContract
      .connect(creator)
      .approve(await marketplace.getAddress(), newTokenId);
    await approveTx.wait();
    console.log("✅ Marketplace approved");

    // Create listing
    const listingPrice = ethers.parseEther("0.75");
    const listTx = await marketplace.connect(creator).createListing(
      newTokenId,
      listingPrice,
      0, // No duration (fixed price)
      0, // No reserve
      false // Not auction
    );
    const listReceipt = await listTx.wait();
    console.log(`✅ NFT listed for ${ethers.formatEther(listingPrice)} ETH`);
    console.log(`Gas used: ${listReceipt.gasUsed}`);

    // Check listing status
    const postNFT = await nftContract.getPostNFT(newTokenId);
    console.log(`Listing status: ${postNFT.isListed}`);

    // 4. Make an offer
    console.log("\n4️⃣ Making an offer...");
    const offerAmount = ethers.parseEther("0.6");
    const offerDuration = 86400; // 24 hours

    const offerTx = await marketplace
      .connect(user1)
      .makeOffer(newTokenId, offerDuration, { value: offerAmount });
    await offerTx.wait();
    console.log(
      `✅ User1 made an offer of ${ethers.formatEther(offerAmount)} ETH`
    );

    // 5. Create an auction
    console.log("\n5️⃣ Creating another NFT for auction...");
    const auctionPostId = 1000;
    const auctionMintTx = await nftContract
      .connect(creator)
      .mintPostNFT(
        creator.address,
        auctionPostId,
        "QmAuctionContentHash987654321",
        ethers.parseEther("0.1"),
        "auction-post-1000.json"
      );
    await auctionMintTx.wait();

    const auctionTokenId = await nftContract.totalSupply();

    // Approve and create auction
    const auctionApproveTx = await nftContract
      .connect(creator)
      .approve(await marketplace.getAddress(), auctionTokenId);
    await auctionApproveTx.wait();

    const auctionTx = await marketplace.connect(creator).createListing(
      auctionTokenId,
      ethers.parseEther("0.1"), // Starting price
      3600, // 1 hour duration
      0,
      true // Is auction
    );
    await auctionTx.wait();
    console.log("✅ Auction created");

    // Place bids
    const bid1Tx = await marketplace
      .connect(user1)
      .placeBid(2, { value: ethers.parseEther("0.15") });
    await bid1Tx.wait();
    console.log("✅ User1 placed bid of 0.15 ETH");

    const bid2Tx = await marketplace
      .connect(user2)
      .placeBid(2, { value: ethers.parseEther("0.25") });
    await bid2Tx.wait();
    console.log("✅ User2 placed bid of 0.25 ETH");

    // Check auction status
    const auction = await marketplace.getAuction(2);
    console.log(
      `Current highest bid: ${ethers.formatEther(auction.highestBid)} ETH by ${
        auction.highestBidder
      }`
    );

    // 6. Demonstrate purchase
    console.log("\n6️⃣ Simulating purchase...");
    console.log("Buying the first listed NFT...");

    const buyTx = await marketplace
      .connect(user2)
      .buyNow(1, { value: listingPrice });
    const buyReceipt = await buyTx.wait();
    console.log(`✅ Purchase completed! Gas used: ${buyReceipt.gasUsed}`);

    // Verify ownership transfer
    const newOwner = await nftContract.ownerOf(newTokenId);
    console.log(`New owner: ${newOwner}`);
    console.log(`Expected: ${user2.address}`);
    console.log(`Ownership transferred: ${newOwner === user2.address}`);

    // Check updated metrics
    const updatedPlatformFees = await marketplace.platformFeesCollected();
    const feeDifference = updatedPlatformFees - platformFees;
    console.log(
      `Platform fees earned from sale: ${ethers.formatEther(feeDifference)} ETH`
    );

    // Verify social features persist after sale
    console.log("\n📈 Social features after ownership transfer:");
    const finalLikeCount = await nftContract.getLikeCount(newTokenId);
    const finalCommentCount = await nftContract.getCommentCount(newTokenId);
    console.log(
      `Post metrics: ${finalLikeCount} likes, ${finalCommentCount} comments (preserved)`
    );

    console.log("\n📈 Final Summary:");
    console.log("=================");

    const finalTotalSupply = await nftContract.totalSupply();
    const finalPlatformFees = await marketplace.platformFeesCollected();

    console.log(`Total NFTs: ${finalTotalSupply}`);
    console.log(
      `Total Platform Fees: ${ethers.formatEther(finalPlatformFees)} ETH`
    );

    console.log("\n🎯 Interaction Complete!");
    console.log("All blockchain operations executed successfully");
    console.log("✅ NFT minting with social features");
    console.log("✅ Social interactions (likes, comments)");
    console.log("✅ Marketplace listing");
    console.log("✅ Offer system");
    console.log("✅ Auction system");
    console.log("✅ Purchase and ownership transfer");
    console.log("✅ Fee collection and distribution");
    console.log("✅ Social features persistence");
  } catch (error) {
    console.error("❌ Error during interaction:", error.message);

    if (error.message.includes("call revert exception")) {
      console.log("\n🔧 Troubleshooting tips:");
      console.log("1. Make sure the contracts are deployed correctly");
      console.log("2. Check that the addresses are correct");
      console.log("3. Ensure accounts have sufficient ETH for gas");
      console.log("4. Verify the network configuration");
      console.log("5. Check that social features are implemented");
    }
  }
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
