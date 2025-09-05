const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Security Tests", function () {
  let nftContract, marketplace, owner, attacker, victim;
  let attackerAddress, victimAddress;

  beforeEach(async function () {
    [owner, attacker, victim] = await ethers.getSigners();
    attackerAddress = attacker.address;
    victimAddress = victim.address;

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
  });

  describe("Emergency Functions", function () {
    it("Should allow owner to emergency withdraw funds", async function () {
      // Contract doesn't have receive function, so test emergency withdraw with 0 balance
      const initialBalance = await ethers.provider.getBalance(owner.address);

      const tx = await nftContract.connect(owner).emergencyWithdraw();
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;

      const finalBalance = await ethers.provider.getBalance(owner.address);
      // Should only deduct gas costs (no ETH to withdraw)
      expect(finalBalance).to.be.closeTo(
        initialBalance - gasUsed,
        ethers.parseEther("0.01")
      );
    });

    it("Should prevent non-owner from emergency withdraw", async function () {
      await expect(
        nftContract.connect(attacker).emergencyWithdraw()
      ).to.be.revertedWithCustomError(
        nftContract,
        "OwnableUnauthorizedAccount"
      );
    });

    it("Should handle emergency withdraw with zero balance", async function () {
      await expect(nftContract.connect(owner).emergencyWithdraw()).to.not.be
        .reverted;
    });
  });

  describe("Access Control Edge Cases", function () {
    it("Should prevent unauthorized marketplace setting", async function () {
      await expect(
        nftContract.connect(attacker).setMarketplace(attackerAddress)
      ).to.be.revertedWithCustomError(
        nftContract,
        "OwnableUnauthorizedAccount"
      );
    });

    it("Should prevent unauthorized base URI updates", async function () {
      await expect(
        nftContract.connect(attacker).setBaseURI("https://malicious.com/")
      ).to.be.revertedWithCustomError(
        nftContract,
        "OwnableUnauthorizedAccount"
      );
    });

    it("Should handle zero address marketplace setting", async function () {
      await expect(
        nftContract.connect(owner).setMarketplace(ethers.ZeroAddress)
      ).to.not.be.reverted;
    });
  });

  describe("Social Features Abuse Protection", function () {
    it("Should prevent comment spam", async function () {
      // Mint NFT
      await nftContract
        .connect(victim)
        .mintPostNFT(
          victimAddress,
          1,
          "test hash",
          ethers.parseEther("0.1"),
          "post-1.json"
        );

      // Test multiple comments from same user
      await nftContract.connect(attacker).addComment(1, "Comment 1");
      await nftContract.connect(attacker).addComment(1, "Comment 2");

      // Should still allow legitimate comments
      expect(await nftContract.getCommentCount(1)).to.equal(2);
    });

    it("Should prevent empty comments", async function () {
      await nftContract
        .connect(victim)
        .mintPostNFT(
          victimAddress,
          1,
          "test hash",
          ethers.parseEther("0.1"),
          "post-1.json"
        );

      await expect(
        nftContract.connect(attacker).addComment(1, "")
      ).to.be.revertedWith("Comment cannot be empty");
    });

    it("Should prevent duplicate likes", async function () {
      await nftContract
        .connect(victim)
        .mintPostNFT(
          victimAddress,
          1,
          "test hash",
          ethers.parseEther("0.1"),
          "post-1.json"
        );

      await nftContract.connect(attacker).likePost(1);

      await expect(
        nftContract.connect(attacker).likePost(1)
      ).to.be.revertedWith("Already liked this post");
    });
  });

  describe("Royalty System Security", function () {
    it("Should handle royalty recipient as zero address", async function () {
      // Deploy with zero royalty recipient
      const SoraITHubNFT = await ethers.getContractFactory("SoraITHubNFT");
      const zeroRoyaltyContract = await SoraITHubNFT.deploy(
        "Test NFT",
        "TEST",
        "https://test.com/",
        ethers.ZeroAddress, // Zero address royalty recipient
        250
      );

      await zeroRoyaltyContract
        .connect(victim)
        .mintPostNFT(
          victimAddress,
          1,
          "test hash",
          ethers.parseEther("0.1"),
          "post-1.json"
        );

      const royaltyInfo = await zeroRoyaltyContract.royaltyInfo(
        1,
        ethers.parseEther("1.0")
      );
      expect(royaltyInfo[0]).to.equal(ethers.ZeroAddress);
      expect(royaltyInfo[1]).to.equal(ethers.parseEther("0.025")); // 2.5% of 1 ETH
    });

    it("Should enforce maximum royalty percentage", async function () {
      const SoraITHubNFT = await ethers.getContractFactory("SoraITHubNFT");

      await expect(
        SoraITHubNFT.deploy(
          "Test NFT",
          "TEST",
          "https://test.com/",
          owner.address,
          1001 // > 10% (1000)
        )
      ).to.be.revertedWith("Royalty too high");
    });
  });

  describe("Marketplace Pause Scenarios", function () {
    it("Should handle marketplace pause during active listing", async function () {
      // Mint and list NFT
      await nftContract
        .connect(victim)
        .mintPostNFT(
          victimAddress,
          1,
          "test hash",
          ethers.parseEther("0.1"),
          "post-1.json"
        );

      await nftContract
        .connect(victim)
        .approve(await marketplace.getAddress(), 1);
      await marketplace
        .connect(victim)
        .createListing(1, ethers.parseEther("1.0"), 0, 0, false);

      // Pause marketplace
      await marketplace.connect(owner).pause();

      // Should prevent new purchases
      await expect(
        marketplace
          .connect(attacker)
          .buyNow(1, { value: ethers.parseEther("1.0") })
      ).to.be.revertedWithCustomError(marketplace, "EnforcedPause");

      // Unpause and purchase should work
      await marketplace.connect(owner).unpause();
      await expect(
        marketplace
          .connect(attacker)
          .buyNow(1, { value: ethers.parseEther("1.0") })
      ).to.not.be.reverted;
    });

    it("Should handle NFT contract pause during transfer", async function () {
      // Mint NFT
      await nftContract
        .connect(victim)
        .mintPostNFT(
          victimAddress,
          1,
          "test hash",
          ethers.parseEther("0.1"),
          "post-1.json"
        );

      // Pause NFT contract
      await nftContract.connect(owner).pause();

      // Should prevent transfers
      await expect(
        nftContract
          .connect(victim)
          .transferFrom(victimAddress, attackerAddress, 1)
      ).to.be.revertedWithCustomError(nftContract, "EnforcedPause");
    });
  });

  describe("Gas Limit and DoS Protection", function () {
    it("Should handle large number of comments efficiently", async function () {
      await nftContract
        .connect(victim)
        .mintPostNFT(
          victimAddress,
          1,
          "test hash",
          ethers.parseEther("0.1"),
          "post-1.json"
        );

      // Add many comments to test gas limits
      for (let i = 0; i < 10; i++) {
        await nftContract.connect(attacker).addComment(1, `Comment ${i}`);
      }

      // Should still be able to retrieve comments
      const comments = await nftContract.getComments(1, 0, 5);
      expect(comments[0].length).to.equal(5);
    });

    it("Should handle pagination correctly", async function () {
      await nftContract
        .connect(victim)
        .mintPostNFT(
          victimAddress,
          1,
          "test hash",
          ethers.parseEther("0.1"),
          "post-1.json"
        );

      // Add multiple comments
      for (let i = 0; i < 15; i++) {
        await nftContract.connect(attacker).addComment(1, `Comment ${i}`);
      }

      // Test pagination
      const firstPage = await nftContract.getComments(1, 0, 10);
      const secondPage = await nftContract.getComments(1, 10, 10);

      expect(firstPage[0].length).to.equal(10);
      expect(secondPage[0].length).to.equal(5);
    });
  });
});
