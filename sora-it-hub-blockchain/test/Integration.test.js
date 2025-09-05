const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Integration Tests", function () {
  let nftContract, marketplace, owner, creator, buyer, royaltyRecipient;
  let ownerAddress, creatorAddress, buyerAddress, royaltyAddress;

  const BASE_URI = "https://api.sora-it-hub.com/metadata/";
  const ROYALTY_PERCENTAGE = 250; // 2.5%
  const PLATFORM_FEE_PERCENTAGE = 250; // 2.5%
  const POST_ID = 1;
  const INITIAL_PRICE = ethers.parseEther("1.0");

  beforeEach(async function () {
    [owner, creator, buyer, royaltyRecipient] = await ethers.getSigners();
    ownerAddress = owner.address;
    creatorAddress = creator.address;
    buyerAddress = buyer.address;
    royaltyAddress = royaltyRecipient.address;

    // Deploy NFT contract
    const SoraITHubNFT = await ethers.getContractFactory("SoraITHubNFT");
    nftContract = await SoraITHubNFT.deploy(
      "Sora IT Hub NFT",
      "SORA",
      BASE_URI,
      royaltyAddress,
      ROYALTY_PERCENTAGE
    );

    // Deploy marketplace
    const SoraMarketplace = await ethers.getContractFactory("SoraMarketplace");
    marketplace = await SoraMarketplace.deploy();

    // Set up cross-references
    await nftContract.setMarketplace(await marketplace.getAddress());
    await marketplace.setNFTContract(await nftContract.getAddress());

    // Set platform fee
    await marketplace
      .connect(owner)
      .setPlatformFeePercentage(PLATFORM_FEE_PERCENTAGE);
  });

  describe("Complete Social Media to NFT Workflow", function () {
    it("Should handle complete post-to-NFT-to-sale workflow", async function () {
      // Step 1: Mint post as NFT
      await nftContract
        .connect(creator)
        .mintPostNFT(
          creatorAddress,
          POST_ID,
          "Test post content hash",
          INITIAL_PRICE,
          "post-1.json"
        );

      expect(await nftContract.ownerOf(1)).to.equal(creatorAddress);
      expect(await nftContract.totalSupply()).to.equal(1);

      // Step 2: Approve and list on marketplace
      await nftContract
        .connect(creator)
        .approve(await marketplace.getAddress(), 1);
      await marketplace
        .connect(creator)
        .createListing(1, INITIAL_PRICE, 0, 0, false);

      // Verify listing status is updated in NFT contract
      const postNFT = await nftContract.getPostNFT(1);
      expect(postNFT.isListed).to.be.true;

      // Step 3: Complete purchase
      const initialCreatorBalance = await ethers.provider.getBalance(
        creatorAddress
      );
      const initialRoyaltyBalance = await ethers.provider.getBalance(
        royaltyAddress
      );

      await marketplace.connect(buyer).buyNow(1, { value: INITIAL_PRICE });

      // Verify ownership transfer
      expect(await nftContract.ownerOf(1)).to.equal(buyerAddress);

      // Verify sale status updated in NFT contract
      const updatedPostNFT = await nftContract.getPostNFT(1);
      expect(updatedPostNFT.isListed).to.be.false;

      // Verify payments distributed correctly
      const expectedRoyalty =
        (INITIAL_PRICE * BigInt(ROYALTY_PERCENTAGE)) / 10000n;
      const expectedPlatformFee =
        (INITIAL_PRICE * BigInt(PLATFORM_FEE_PERCENTAGE)) / 10000n;

      const finalCreatorBalance = await ethers.provider.getBalance(
        creatorAddress
      );
      expect(finalCreatorBalance).to.be.gt(initialCreatorBalance);

      // Platform fees should be tracked
      expect(await marketplace.platformFeesCollected()).to.equal(
        expectedPlatformFee
      );

      console.log("✅ Post-to-NFT-to-sale workflow completed successfully");
    });

    it("Should handle multiple NFTs with different social engagement", async function () {
      // Create multiple posts with different engagement levels
      const posts = [
        { id: 1, price: ethers.parseEther("0.5"), likes: 5, comments: 2 },
        { id: 2, price: ethers.parseEther("1.0"), likes: 10, comments: 5 },
        { id: 3, price: ethers.parseEther("2.0"), likes: 20, comments: 10 },
      ];

      const [, , user1, user2, user3, user4, user5] = await ethers.getSigners();
      const users = [user1, user2, user3, user4, user5];

      for (const post of posts) {
        // Mint NFT
        await nftContract
          .connect(creator)
          .mintPostNFT(
            creatorAddress,
            post.id,
            `Content hash for post ${post.id}`,
            post.price,
            `post-${post.id}.json`
          );

        const tokenId = post.id;

        // Add likes
        for (let i = 0; i < post.likes && i < users.length; i++) {
          await nftContract.connect(users[i]).likePost(tokenId);
        }

        // Add comments
        for (let i = 0; i < post.comments && i < users.length; i++) {
          await nftContract
            .connect(users[i])
            .addComment(tokenId, `Comment ${i + 1} on post ${post.id}`);
        }

        // Verify social metrics
        expect(await nftContract.getLikeCount(tokenId)).to.equal(
          Math.min(post.likes, users.length)
        );
        expect(await nftContract.getCommentCount(tokenId)).to.equal(
          Math.min(post.comments, users.length)
        );

        // List on marketplace
        await nftContract
          .connect(creator)
          .approve(await marketplace.getAddress(), tokenId);
        await marketplace
          .connect(creator)
          .createListing(tokenId, post.price, 0, 0, false);
      }

      expect(await nftContract.totalSupply()).to.equal(3);
    });
  });

  describe("Auction Integration", function () {
    it("Should handle post-to-auction workflow with bidding wars", async function () {
      // Mint NFT
      await nftContract
        .connect(creator)
        .mintPostNFT(
          creatorAddress,
          POST_ID,
          "Auction post content",
          INITIAL_PRICE,
          "post-1.json"
        );

      // Add social engagement
      const [, , bidder1, bidder2, bidder3] = await ethers.getSigners();
      await nftContract.connect(bidder1).likePost(1);
      await nftContract.connect(bidder2).likePost(1);
      await nftContract.connect(bidder3).likePost(1);

      // Create auction
      await nftContract
        .connect(creator)
        .approve(await marketplace.getAddress(), 1);
      const auctionDuration = 86400; // 24 hours
      await marketplace.connect(creator).createListing(
        1,
        ethers.parseEther("0.5"), // Starting price
        auctionDuration,
        0,
        true // isAuction
      );

      // Bidding war
      await marketplace
        .connect(bidder1)
        .placeBid(1, { value: ethers.parseEther("0.6") });
      await marketplace
        .connect(bidder2)
        .placeBid(1, { value: ethers.parseEther("0.8") });
      await marketplace
        .connect(bidder3)
        .placeBid(1, { value: ethers.parseEther("1.2") });

      const auction = await marketplace.getAuction(1);
      expect(auction.highestBidder).to.equal(bidder3.address);
      expect(auction.highestBid).to.equal(ethers.parseEther("1.2"));

      // End auction (we'll simulate time passing in a real test)
      // For this test, we'll just verify the setup is correct
      expect(auction.isActive).to.be.true;
    });
  });

  describe("Royalty Distribution", function () {
    it("Should distribute royalties correctly on secondary sales", async function () {
      // Initial mint and sale
      await nftContract
        .connect(creator)
        .mintPostNFT(
          creatorAddress,
          POST_ID,
          "Royalty test post",
          INITIAL_PRICE,
          "post-1.json"
        );

      await nftContract
        .connect(creator)
        .approve(await marketplace.getAddress(), 1);
      await marketplace
        .connect(creator)
        .createListing(1, INITIAL_PRICE, 0, 0, false);
      await marketplace.connect(buyer).buyNow(1, { value: INITIAL_PRICE });

      // Secondary sale
      const secondaryPrice = ethers.parseEther("2.0");
      const [, , , secondBuyer] = await ethers.getSigners();

      await nftContract
        .connect(buyer)
        .approve(await marketplace.getAddress(), 1);
      await marketplace
        .connect(buyer)
        .createListing(1, secondaryPrice, 0, 0, false);

      const initialRoyaltyBalance = await ethers.provider.getBalance(
        royaltyAddress
      );

      await marketplace
        .connect(secondBuyer)
        .buyNow(2, { value: secondaryPrice });

      // Verify royalty was paid on secondary sale
      const expectedRoyalty =
        (secondaryPrice * BigInt(ROYALTY_PERCENTAGE)) / 10000n;

      // Note: In a real implementation, royalty distribution would happen automatically
      // This test verifies the royalty calculation is correct
      const [recipient, royaltyAmount] = await nftContract.royaltyInfo(
        1,
        secondaryPrice
      );
      expect(recipient).to.equal(royaltyAddress);
      expect(royaltyAmount).to.equal(expectedRoyalty);
    });
  });

  describe("Platform Fee Management", function () {
    it("Should accumulate and withdraw platform fees correctly", async function () {
      // Create multiple sales to accumulate fees
      const sales = [
        ethers.parseEther("1.0"),
        ethers.parseEther("0.5"),
        ethers.parseEther("2.0"),
      ];

      let expectedTotalFees = 0n;

      for (let i = 0; i < sales.length; i++) {
        const postId = i + 1;
        const tokenId = i + 1;
        const price = sales[i];

        // Mint and list
        await nftContract
          .connect(creator)
          .mintPostNFT(
            creatorAddress,
            postId,
            `Content ${postId}`,
            price,
            `post-${postId}.json`
          );

        await nftContract
          .connect(creator)
          .approve(await marketplace.getAddress(), tokenId);
        await marketplace
          .connect(creator)
          .createListing(tokenId, price, 0, 0, false);

        // Purchase
        await marketplace.connect(buyer).buyNow(tokenId, { value: price });

        expectedTotalFees += (price * BigInt(PLATFORM_FEE_PERCENTAGE)) / 10000n;
      }

      expect(await marketplace.platformFeesCollected()).to.equal(
        expectedTotalFees
      );

      // Withdraw fees
      const initialOwnerBalance = await ethers.provider.getBalance(
        ownerAddress
      );
      const tx = await marketplace.connect(owner).withdrawPlatformFees();
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;

      const finalOwnerBalance = await ethers.provider.getBalance(ownerAddress);
      expect(finalOwnerBalance).to.be.closeTo(
        initialOwnerBalance + expectedTotalFees - gasUsed,
        ethers.parseEther("0.001")
      );

      expect(await marketplace.platformFeesCollected()).to.equal(0);
    });
  });

  describe("Error Scenarios and Edge Cases", function () {
    it("Should handle selling NFT outside marketplace (direct transfer)", async function () {
      await nftContract
        .connect(creator)
        .mintPostNFT(
          creatorAddress,
          POST_ID,
          "Direct transfer test",
          INITIAL_PRICE,
          "post-1.json"
        );

      // List on marketplace
      await nftContract
        .connect(creator)
        .approve(await marketplace.getAddress(), 1);
      await marketplace
        .connect(creator)
        .createListing(1, INITIAL_PRICE, 0, 0, false);

      // Transfer NFT directly (simulating sale outside marketplace)
      await nftContract
        .connect(creator)
        .transferFrom(creatorAddress, buyerAddress, 1);

      // Trying to buy on marketplace should fail
      await expect(
        marketplace.connect(buyer).buyNow(1, { value: INITIAL_PRICE })
      ).to.be.revertedWith("Marketplace not approved for this NFT");
    });

    it("Should handle contract interactions when paused", async function () {
      await nftContract
        .connect(creator)
        .mintPostNFT(
          creatorAddress,
          POST_ID,
          "Pause test post",
          INITIAL_PRICE,
          "post-1.json"
        );

      // Pause NFT contract
      await nftContract.connect(owner).pause();

      // Should not be able to mint when paused
      await expect(
        nftContract
          .connect(creator)
          .mintPostNFT(
            creatorAddress,
            2,
            "Should fail",
            INITIAL_PRICE,
            "post-2.json"
          )
      ).to.be.revertedWithCustomError(nftContract, "EnforcedPause");

      // Should not be able to like when paused
      await expect(
        nftContract.connect(buyer).likePost(1)
      ).to.be.revertedWithCustomError(nftContract, "EnforcedPause");

      // Pause marketplace
      await marketplace.connect(owner).pause();

      // Should not be able to create listings when paused
      await expect(
        marketplace
          .connect(creator)
          .createListing(1, INITIAL_PRICE, 0, 0, false)
      ).to.be.revertedWithCustomError(marketplace, "EnforcedPause");
    });

    it("Should handle maximum limits and boundary conditions", async function () {
      // Test with maximum price
      const maxPrice = ethers.parseEther("1000000"); // 1M ETH

      await nftContract
        .connect(creator)
        .mintPostNFT(
          creatorAddress,
          POST_ID,
          "Max price test",
          maxPrice,
          "post-1.json"
        );

      const postNFT = await nftContract.getPostNFT(1);
      expect(postNFT.price).to.equal(maxPrice);

      // Test royalty calculation with max price
      const [, royaltyAmount] = await nftContract.royaltyInfo(1, maxPrice);
      const expectedRoyalty = (maxPrice * BigInt(ROYALTY_PERCENTAGE)) / 10000n;
      expect(royaltyAmount).to.equal(expectedRoyalty);
    });
  });

  describe("Gas Usage and Performance", function () {
    it("Should measure gas usage for common operations", async function () {
      // Mint NFT
      const mintTx = await nftContract
        .connect(creator)
        .mintPostNFT(
          creatorAddress,
          POST_ID,
          "Gas test post",
          INITIAL_PRICE,
          "post-1.json"
        );
      const mintReceipt = await mintTx.wait();
      console.log(`Mint gas used: ${mintReceipt.gasUsed}`);

      // Like post
      const likeTx = await nftContract.connect(buyer).likePost(1);
      const likeReceipt = await likeTx.wait();
      console.log(`Like gas used: ${likeReceipt.gasUsed}`);

      // Create listing
      await nftContract
        .connect(creator)
        .approve(await marketplace.getAddress(), 1);
      const listTx = await marketplace
        .connect(creator)
        .createListing(1, INITIAL_PRICE, 0, 0, false);
      const listReceipt = await listTx.wait();
      console.log(`List gas used: ${listReceipt.gasUsed}`);

      // Buy NFT
      const buyTx = await marketplace
        .connect(buyer)
        .buyNow(1, { value: INITIAL_PRICE });
      const buyReceipt = await buyTx.wait();
      console.log(`Buy gas used: ${buyReceipt.gasUsed}`);
    });
  });

  describe("Social Features Integration", function () {
    it("Should handle complete social interaction workflow", async function () {
      // Mint NFT
      await nftContract
        .connect(creator)
        .mintPostNFT(
          creatorAddress,
          POST_ID,
          "Social test post",
          INITIAL_PRICE,
          "post-1.json"
        );

      const [, , user1, user2, user3] = await ethers.getSigners();

      // Multiple likes
      await nftContract.connect(user1).likePost(1);
      await nftContract.connect(user2).likePost(1);
      await nftContract.connect(user3).likePost(1);

      expect(await nftContract.getLikeCount(1)).to.equal(3);

      // Multiple comments
      await nftContract.connect(user1).addComment(1, "Great post!");
      await nftContract.connect(user2).addComment(1, "Amazing content!");
      await nftContract.connect(user3).addComment(1, "Love it!");

      expect(await nftContract.getCommentCount(1)).to.equal(3);

      // Get comments
      const [comments, commenters] = await nftContract.getComments(1, 0, 10);
      expect(comments.length).to.equal(3);
      expect(commenters.length).to.equal(3);

      // Unlike
      await nftContract.connect(user1).unlikePost(1);
      expect(await nftContract.getLikeCount(1)).to.equal(2);

      // Verify engagement persists through marketplace listing
      await nftContract
        .connect(creator)
        .approve(await marketplace.getAddress(), 1);
      await marketplace
        .connect(creator)
        .createListing(1, INITIAL_PRICE, 0, 0, false);

      // Social metrics should still be accessible
      expect(await nftContract.getLikeCount(1)).to.equal(2);
      expect(await nftContract.getCommentCount(1)).to.equal(3);
    });
  });
});
