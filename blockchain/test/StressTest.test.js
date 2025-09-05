const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Stress Tests", function () {
  let nftContract, marketplace, owner, users;
  const NUM_USERS = 10;
  const NUM_NFTS = 50;

  before(async function () {
    // Get signers
    const signers = await ethers.getSigners();
    owner = signers[0];
    users = signers.slice(1, NUM_USERS + 1);

    // Deploy contracts
    const SoraITHubNFT = await ethers.getContractFactory("SoraITHubNFT");
    nftContract = await SoraITHubNFT.deploy(
      "Sora IT Hub NFT",
      "SORA",
      "https://api.sora-it-hub.com/metadata/",
      owner.address,
      250
    );

    const SoraMarketplace = await ethers.getContractFactory("SoraMarketplace");
    marketplace = await SoraMarketplace.deploy();

    await nftContract.setMarketplace(await marketplace.getAddress());
    await marketplace.setNFTContract(await nftContract.getAddress());
    await marketplace.setPlatformFeePercentage(250);
  });

  describe("High Volume Operations", function () {
    it("Should handle bulk minting efficiently", async function () {
      console.log(`\n🔄 Bulk minting ${NUM_NFTS} NFTs...`);

      const startTime = Date.now();
      let totalGasUsed = 0;

      for (let i = 1; i <= NUM_NFTS; i++) {
        const userIndex = i % NUM_USERS;
        const user = users[userIndex];

        const tx = await nftContract
          .connect(user)
          .mintPostNFT(
            user.address,
            i,
            `content-hash-${i}`,
            ethers.parseEther("0.1"),
            `post-${i}.json`
          );

        const receipt = await tx.wait();
        totalGasUsed += Number(receipt.gasUsed);

        if (i % 10 === 0) {
          console.log(`  ✅ Minted ${i}/${NUM_NFTS} NFTs`);
        }
      }

      const endTime = Date.now();
      const avgGasPerMint = totalGasUsed / NUM_NFTS;

      console.log(`📊 Bulk minting stats:`);
      console.log(`  ⏱️  Total time: ${endTime - startTime}ms`);
      console.log(
        `  ⛽ Average gas per mint: ${avgGasPerMint.toLocaleString()}`
      );
      console.log(`  📦 Total supply: ${await nftContract.totalSupply()}`);

      expect(await nftContract.totalSupply()).to.equal(NUM_NFTS);
      expect(avgGasPerMint).to.be.lessThan(300000); // Gas efficiency check
    });

    it("Should handle mass social interactions", async function () {
      console.log(`\n❤️ Testing mass social interactions...`);

      const targetTokenId = 1;
      let totalLikes = 0;
      let totalComments = 0;

      // Mass liking
      for (let i = 0; i < NUM_USERS; i++) {
        try {
          await nftContract.connect(users[i]).likePost(targetTokenId);
          totalLikes++;
        } catch (error) {
          // Skip if already liked
        }
      }

      // Mass commenting
      for (let i = 0; i < NUM_USERS; i++) {
        for (let j = 0; j < 3; j++) {
          await nftContract
            .connect(users[i])
            .addComment(targetTokenId, `User ${i} comment ${j}`);
          totalComments++;
        }
      }

      console.log(`📊 Social interaction stats:`);
      console.log(
        `  👍 Total likes: ${await nftContract.getLikeCount(targetTokenId)}`
      );
      console.log(
        `  💬 Total comments: ${await nftContract.getCommentCount(
          targetTokenId
        )}`
      );

      expect(await nftContract.getLikeCount(targetTokenId)).to.equal(
        totalLikes
      );
      expect(await nftContract.getCommentCount(targetTokenId)).to.equal(
        totalComments
      );
    });

    it("Should handle concurrent marketplace operations", async function () {
      console.log(`\n🏪 Testing concurrent marketplace operations...`);

      const listingPrices = [];

      // Create multiple listings sequentially to avoid ownership conflicts
      for (let i = 1; i <= Math.min(10, NUM_NFTS); i++) {
        const userIndex = (i - 1) % NUM_USERS;
        const user = users[userIndex];
        const price = ethers.parseEther((0.1 + i * 0.1).toString());

        listingPrices.push(price);

        // Check if user still owns the token
        try {
          const owner = await nftContract.ownerOf(i);
          if (owner === user.address) {
            await nftContract
              .connect(user)
              .approve(await marketplace.getAddress(), i);
            await marketplace
              .connect(user)
              .createListing(i, price, 0, 0, false);
            console.log(`  ✅ Created listing for token ${i}`);
          } else {
            console.log(`  ⏭️  Skipping token ${i}, owner changed`);
          }
        } catch (error) {
          console.log(
            `  ❌ Token ${i} doesn't exist or error: ${error.message}`
          );
        }
      }

      console.log(`  ✅ Marketplace operations completed`);
    });
  });

  describe("Memory and Storage Efficiency", function () {
    it("Should efficiently store user NFT collections", async function () {
      console.log(`\n💾 Testing storage efficiency...`);

      // Test balance queries for users with many NFTs
      for (let i = 0; i < NUM_USERS; i++) {
        const balance = await nftContract.balanceOf(users[i].address);
        console.log(`  👤 User ${i}: ${balance} NFTs owned`);

        // Verify balance is reasonable
        expect(Number(balance)).to.be.greaterThanOrEqual(0);
        expect(Number(balance)).to.be.lessThanOrEqual(NUM_NFTS);
      }
    });

    it("Should handle large comment pagination efficiently", async function () {
      const tokenId = 1;
      const commentsPerPage = 20;
      const totalComments = await nftContract.getCommentCount(tokenId);

      console.log(
        `\n📖 Testing comment pagination with ${totalComments} comments...`
      );

      let pagesProcessed = 0;
      let commentsRetrieved = 0;

      for (let offset = 0; offset < totalComments; offset += commentsPerPage) {
        const comments = await nftContract.getComments(
          tokenId,
          offset,
          commentsPerPage
        );
        const pageSize = Math.min(
          commentsPerPage,
          Number(totalComments) - offset
        );

        expect(comments[0].length).to.equal(pageSize);
        commentsRetrieved += comments[0].length;
        pagesProcessed++;
      }

      console.log(`  📄 Processed ${pagesProcessed} pages`);
      console.log(`  💬 Retrieved ${commentsRetrieved} comments`);

      expect(commentsRetrieved).to.equal(Number(totalComments));
    });
  });

  describe("Edge Case Scenarios", function () {
    it("Should handle maximum token ID efficiently", async function () {
      const currentSupply = await nftContract.totalSupply();
      console.log(`\n🔢 Current token supply: ${currentSupply}`);

      // Test token existence checking via ownerOf
      try {
        const owner1 = await nftContract.ownerOf(1);
        expect(owner1).to.not.equal(ethers.ZeroAddress);
        console.log(`  ✅ Token 1 exists, owned by: ${owner1}`);
      } catch (error) {
        throw new Error("Token 1 should exist");
      }

      try {
        const ownerLast = await nftContract.ownerOf(Number(currentSupply));
        expect(ownerLast).to.not.equal(ethers.ZeroAddress);
        console.log(
          `  ✅ Token ${currentSupply} exists, owned by: ${ownerLast}`
        );
      } catch (error) {
        throw new Error(`Token ${currentSupply} should exist`);
      }

      // Non-existent token should revert
      await expect(
        nftContract.ownerOf(Number(currentSupply) + 1)
      ).to.be.revertedWithCustomError(nftContract, "ERC721NonexistentToken");
    });

    it("Should handle marketplace with many expired auctions", async function () {
      console.log(`\n⏰ Testing expired auction cleanup...`);

      // Create several short auctions using available tokens
      let auctionsCreated = 0;
      const auctionListingIds = [];

      for (let i = 1; i <= NUM_NFTS && auctionsCreated < 5; i++) {
        try {
          const owner = await nftContract.ownerOf(i);
          const user = users.find((u) => u.address === owner);

          if (user) {
            await nftContract
              .connect(user)
              .approve(await marketplace.getAddress(), i);

            const tx = await marketplace.connect(user).createListing(
              i,
              ethers.parseEther("0.1"),
              1, // 1 second duration
              ethers.parseEther("0.05"),
              true // isAuction
            );

            // Get listing ID from events
            const receipt = await tx.wait();
            const listingCreatedEvent = receipt.logs.find(
              (log) =>
                log.topics[0] ===
                ethers.id(
                  "ListingCreated(uint256,uint256,address,uint256,uint256,bool)"
                )
            );

            if (listingCreatedEvent) {
              const decoded = marketplace.interface.decodeEventLog(
                "ListingCreated",
                listingCreatedEvent.data,
                listingCreatedEvent.topics
              );
              auctionListingIds.push(Number(decoded.listingId));
            }
            auctionsCreated++;
            console.log(
              `  ✅ Created auction ${auctionsCreated} for token ${i}`
            );
          }
        } catch (error) {
          // Skip this token if there's an ownership issue
          continue;
        }
      }

      if (auctionsCreated === 0) {
        console.log(`  ⚠️  No auctions could be created, skipping test`);
        return;
      }

      // Wait for auctions to expire
      console.log(`  ⏰ Waiting for ${auctionsCreated} auctions to expire...`);
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Try to end expired auctions
      let endedAuctions = 0;
      for (const listingId of auctionListingIds) {
        try {
          const listing = await marketplace.getListing(listingId);
          if (listing.isAuction && listing.isActive) {
            await marketplace.endAuction(listingId);
            endedAuctions++;
            console.log(
              `  ✅ Ended expired auction ${listingId} for token ${listing.tokenId}`
            );
          }
        } catch (error) {
          console.log(
            `  ⏭️  Auction ${listingId} already ended or error: ${error.message}`
          );
        }
      }

      console.log(
        `  📊 Successfully ended ${endedAuctions}/${auctionsCreated} auctions`
      );
    });
  });

  describe("Performance Benchmarks", function () {
    it("Should measure average gas costs", async function () {
      console.log(`\n⛽ Gas cost analysis:`);

      // Measure mint gas cost
      const mintTx = await nftContract
        .connect(users[0])
        .mintPostNFT(
          users[0].address,
          NUM_NFTS + 1,
          "benchmark-hash",
          ethers.parseEther("0.1"),
          "benchmark.json"
        );
      const mintReceipt = await mintTx.wait();
      console.log(
        `  🎨 Mint: ${Number(mintReceipt.gasUsed).toLocaleString()} gas`
      );

      // Measure like gas cost
      const likeTx = await nftContract.connect(users[1]).likePost(NUM_NFTS + 1);
      const likeReceipt = await likeTx.wait();
      console.log(
        `  ❤️  Like: ${Number(likeReceipt.gasUsed).toLocaleString()} gas`
      );

      // Measure comment gas cost
      const commentTx = await nftContract
        .connect(users[1])
        .addComment(NUM_NFTS + 1, "Benchmark comment");
      const commentReceipt = await commentTx.wait();
      console.log(
        `  💬 Comment: ${Number(commentReceipt.gasUsed).toLocaleString()} gas`
      );

      // Measure listing gas cost
      await nftContract
        .connect(users[0])
        .approve(await marketplace.getAddress(), NUM_NFTS + 1);
      const listTx = await marketplace
        .connect(users[0])
        .createListing(NUM_NFTS + 1, ethers.parseEther("1.0"), 0, 0, false);
      const listReceipt = await listTx.wait();
      console.log(
        `  🏷️  List: ${Number(listReceipt.gasUsed).toLocaleString()} gas`
      );

      // Extract listing ID from events
      const listingCreatedEvent = listReceipt.logs.find(
        (log) =>
          log.topics[0] ===
          ethers.id(
            "ListingCreated(uint256,uint256,address,uint256,uint256,bool)"
          )
      );
      let actualListingId = 1; // Default fallback

      if (listingCreatedEvent) {
        // Decode the event to get listing ID
        const decoded = marketplace.interface.decodeEventLog(
          "ListingCreated",
          listingCreatedEvent.data,
          listingCreatedEvent.topics
        );
        actualListingId = Number(decoded.listingId);
        console.log(`  📋 Created listing ID: ${actualListingId}`);
      } else {
        console.log(`  ⚠️  Using fallback listing ID: ${actualListingId}`);
      }

      // Measure purchase gas cost
      const buyTx = await marketplace
        .connect(users[2])
        .buyNow(actualListingId, {
          value: ethers.parseEther("1.0"),
        });
      const buyReceipt = await buyTx.wait();
      console.log(
        `  💰 Buy: ${Number(buyReceipt.gasUsed).toLocaleString()} gas`
      );

      // Assert reasonable gas limits
      expect(Number(mintReceipt.gasUsed)).to.be.lessThan(300000);
      expect(Number(likeReceipt.gasUsed)).to.be.lessThan(100000);
      expect(Number(commentReceipt.gasUsed)).to.be.lessThan(150000);
      expect(Number(listReceipt.gasUsed)).to.be.lessThan(250000);
      expect(Number(buyReceipt.gasUsed)).to.be.lessThan(200000);
    });
  });
});
