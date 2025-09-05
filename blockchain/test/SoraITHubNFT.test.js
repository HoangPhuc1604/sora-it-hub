const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("SoraITHubNFT", function () {
  let nftContract, marketplace, owner, creator, buyer, royaltyRecipient;
  let ownerAddress, creatorAddress, buyerAddress, royaltyAddress;

  const BASE_URI = "https://api.sora-it-hub.com/metadata/";
  const ROYALTY_PERCENTAGE = 250; // 2.5%
  const POST_ID = 1;
  const INITIAL_PRICE = ethers.parseEther("0.1");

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

    // Set marketplace in NFT contract
    await nftContract.setMarketplace(await marketplace.getAddress());

    // Set NFT contract in marketplace
    await marketplace.setNFTContract(await nftContract.getAddress());
  });

  describe("Deployment", function () {
    it("Should set the correct name and symbol", async function () {
      expect(await nftContract.name()).to.equal("Sora IT Hub NFT");
      expect(await nftContract.symbol()).to.equal("SORA");
    });

    it("Should set the correct base URI", async function () {
      expect(await nftContract.baseURI()).to.equal(BASE_URI);
    });

    it("Should set the correct royalty info", async function () {
      // First mint a token
      await nftContract
        .connect(creator)
        .mintPostNFT(
          creatorAddress,
          POST_ID,
          "Test hash",
          INITIAL_PRICE,
          "post-1.json"
        );

      const royaltyInfo = await nftContract.royaltyInfo(1, 10000);
      expect(royaltyInfo[0]).to.equal(royaltyAddress);
      expect(royaltyInfo[1]).to.equal(ROYALTY_PERCENTAGE);
    });

    it("Should set the correct owner", async function () {
      expect(await nftContract.owner()).to.equal(ownerAddress);
    });

    it("Should set the marketplace address", async function () {
      expect(await nftContract.marketplace()).to.equal(
        await marketplace.getAddress()
      );
    });
  });

  describe("Minting", function () {
    it("Should mint a post NFT successfully", async function () {
      const tx = await nftContract
        .connect(creator)
        .mintPostNFT(
          creatorAddress,
          POST_ID,
          "Test post content hash",
          INITIAL_PRICE,
          "post-1.json"
        );

      await expect(tx)
        .to.emit(nftContract, "PostNFTMinted")
        .withArgs(
          1,
          POST_ID,
          creatorAddress,
          "Test post content hash",
          INITIAL_PRICE
        );

      expect(await nftContract.ownerOf(1)).to.equal(creatorAddress);
      expect(await nftContract.totalSupply()).to.equal(1);
    });

    it("Should set correct token URI", async function () {
      await nftContract
        .connect(creator)
        .mintPostNFT(
          creatorAddress,
          POST_ID,
          "Test post content hash",
          INITIAL_PRICE,
          "post-1.json"
        );

      expect(await nftContract.tokenURI(1)).to.equal(BASE_URI + "post-1.json");
    });

    it("Should track post NFT data correctly", async function () {
      await nftContract
        .connect(creator)
        .mintPostNFT(
          creatorAddress,
          POST_ID,
          "Test post content hash",
          INITIAL_PRICE,
          "post-1.json"
        );

      const postNFT = await nftContract.getPostNFT(1);
      expect(postNFT.postId).to.equal(POST_ID);
      expect(postNFT.creator).to.equal(creatorAddress);
      expect(postNFT.price).to.equal(INITIAL_PRICE);
      expect(postNFT.contentHash).to.equal("Test post content hash");
      expect(postNFT.isListed).to.be.false;
    });

    it("Should increment token ID correctly", async function () {
      await nftContract
        .connect(creator)
        .mintPostNFT(creatorAddress, 1, "Hash 1", INITIAL_PRICE, "post-1.json");

      await nftContract
        .connect(creator)
        .mintPostNFT(creatorAddress, 2, "Hash 2", INITIAL_PRICE, "post-2.json");

      expect(await nftContract.totalSupply()).to.equal(2);
      expect(await nftContract.ownerOf(1)).to.equal(creatorAddress);
      expect(await nftContract.ownerOf(2)).to.equal(creatorAddress);
    });

    it("Should prevent duplicate post IDs", async function () {
      await nftContract
        .connect(creator)
        .mintPostNFT(
          creatorAddress,
          POST_ID,
          "Hash 1",
          INITIAL_PRICE,
          "post-1.json"
        );

      await expect(
        nftContract
          .connect(creator)
          .mintPostNFT(
            creatorAddress,
            POST_ID,
            "Hash 2",
            INITIAL_PRICE,
            "post-2.json"
          )
      ).to.be.revertedWith("Post already minted");
    });

    it("Should only allow minting to non-zero address", async function () {
      await expect(
        nftContract
          .connect(creator)
          .mintPostNFT(
            ethers.ZeroAddress,
            POST_ID,
            "Test hash",
            INITIAL_PRICE,
            "post-1.json"
          )
      ).to.be.revertedWith("Cannot mint to zero address");
    });

    it("Should require non-zero price", async function () {
      await expect(
        nftContract
          .connect(creator)
          .mintPostNFT(creatorAddress, POST_ID, "Test hash", 0, "post-1.json")
      ).to.be.revertedWith("Price must be greater than zero");
    });
  });

  describe("Social Features", function () {
    beforeEach(async function () {
      await nftContract
        .connect(creator)
        .mintPostNFT(
          creatorAddress,
          POST_ID,
          "Test post content hash",
          INITIAL_PRICE,
          "post-1.json"
        );
    });

    it("Should like a post NFT", async function () {
      const tx = await nftContract.connect(buyer).likePost(1);

      await expect(tx)
        .to.emit(nftContract, "PostLiked")
        .withArgs(1, buyerAddress);

      expect(await nftContract.getLikeCount(1)).to.equal(1);
      expect(await nftContract.hasLiked(1, buyerAddress)).to.be.true;
    });

    it("Should prevent double liking", async function () {
      await nftContract.connect(buyer).likePost(1);

      await expect(nftContract.connect(buyer).likePost(1)).to.be.revertedWith(
        "Already liked this post"
      );
    });

    it("Should unlike a post NFT", async function () {
      await nftContract.connect(buyer).likePost(1);

      const tx = await nftContract.connect(buyer).unlikePost(1);

      await expect(tx)
        .to.emit(nftContract, "PostUnliked")
        .withArgs(1, buyerAddress);

      expect(await nftContract.getLikeCount(1)).to.equal(0);
      expect(await nftContract.hasLiked(1, buyerAddress)).to.be.false;
    });

    it("Should prevent unliking when not liked", async function () {
      await expect(nftContract.connect(buyer).unlikePost(1)).to.be.revertedWith(
        "Not liked this post"
      );
    });

    it("Should add comments to post NFT", async function () {
      const commentContent = "Great post!";
      const tx = await nftContract.connect(buyer).addComment(1, commentContent);

      await expect(tx)
        .to.emit(nftContract, "CommentAdded")
        .withArgs(1, buyerAddress, commentContent);

      expect(await nftContract.getCommentCount(1)).to.equal(1);
    });

    it("Should track multiple likes and comments", async function () {
      // Multiple users like the post
      const [, , user1, user2, user3] = await ethers.getSigners();

      await nftContract.connect(user1).likePost(1);
      await nftContract.connect(user2).likePost(1);
      await nftContract.connect(user3).likePost(1);

      expect(await nftContract.getLikeCount(1)).to.equal(3);

      // Multiple comments
      await nftContract.connect(user1).addComment(1, "Comment 1");
      await nftContract.connect(user2).addComment(1, "Comment 2");

      expect(await nftContract.getCommentCount(1)).to.equal(2);
    });

    it("Should get comments with pagination", async function () {
      // Add multiple comments
      await nftContract.connect(buyer).addComment(1, "First comment");
      await nftContract.connect(creator).addComment(1, "Second comment");

      const [comments, commenters] = await nftContract.getComments(1, 0, 10);

      expect(comments.length).to.equal(2);
      expect(commenters.length).to.equal(2);
      expect(comments[0]).to.equal("First comment");
      expect(comments[1]).to.equal("Second comment");
      expect(commenters[0]).to.equal(buyerAddress);
      expect(commenters[1]).to.equal(creatorAddress);
    });

    it("Should prevent liking/commenting non-existent tokens", async function () {
      await expect(nftContract.connect(buyer).likePost(999)).to.be.revertedWith(
        "Token does not exist"
      );

      await expect(
        nftContract.connect(buyer).addComment(999, "Comment")
      ).to.be.revertedWith("Token does not exist");
    });

    it("Should prevent empty comments", async function () {
      await expect(
        nftContract.connect(buyer).addComment(1, "")
      ).to.be.revertedWith("Comment cannot be empty");
    });
  });

  describe("Marketplace Integration", function () {
    beforeEach(async function () {
      await nftContract
        .connect(creator)
        .mintPostNFT(
          creatorAddress,
          POST_ID,
          "Test post content hash",
          INITIAL_PRICE,
          "post-1.json"
        );
    });

    it("Should update listing status when listed on marketplace", async function () {
      await nftContract
        .connect(creator)
        .approve(await marketplace.getAddress(), 1);

      const tx = await nftContract.updateListingStatus(1, true);

      await expect(tx)
        .to.emit(nftContract, "PostNFTListingUpdated")
        .withArgs(1, true, INITIAL_PRICE);

      const postNFT = await nftContract.getPostNFT(1);
      expect(postNFT.isListed).to.be.true;
    });

    it("Should update listing status when unlisted", async function () {
      await nftContract.updateListingStatus(1, true);

      const tx = await nftContract.updateListingStatus(1, false);

      await expect(tx)
        .to.emit(nftContract, "PostNFTListingUpdated")
        .withArgs(1, false, INITIAL_PRICE);

      const postNFT = await nftContract.getPostNFT(1);
      expect(postNFT.isListed).to.be.false;
    });

    it("Should only allow marketplace or owner to update listing status", async function () {
      await expect(
        nftContract.connect(creator).updateListingStatus(1, true)
      ).to.be.revertedWith("Only marketplace or owner");
    });

    it("Should update sale status when sold", async function () {
      const salePrice = ethers.parseEther("0.2");

      const tx = await nftContract.updateSaleStatus(1, buyerAddress, salePrice);

      await expect(tx)
        .to.emit(nftContract, "PostNFTSold")
        .withArgs(1, creatorAddress, buyerAddress, salePrice);
    });

    it("Should only allow marketplace or owner to update sale status", async function () {
      await expect(
        nftContract
          .connect(creator)
          .updateSaleStatus(1, buyerAddress, INITIAL_PRICE)
      ).to.be.revertedWith("Only marketplace or owner");
    });
  });

  describe("Admin Functions", function () {
    it("Should allow owner to set new base URI", async function () {
      const newBaseURI = "https://new-api.sora-it-hub.com/metadata/";

      await nftContract.connect(owner).setBaseURI(newBaseURI);
      expect(await nftContract.baseURI()).to.equal(newBaseURI);
    });

    it("Should prevent non-owner from setting base URI", async function () {
      await expect(
        nftContract.connect(creator).setBaseURI("https://malicious.com/")
      ).to.be.revertedWithCustomError(
        nftContract,
        "OwnableUnauthorizedAccount"
      );
    });

    it("Should allow owner to set new marketplace", async function () {
      const newMarketplace = buyer.address; // Use existing address for test

      await nftContract.connect(owner).setMarketplace(newMarketplace);
      expect(await nftContract.marketplace()).to.equal(newMarketplace);
    });

    it("Should prevent non-owner from setting marketplace", async function () {
      await expect(
        nftContract.connect(creator).setMarketplace(creatorAddress)
      ).to.be.revertedWithCustomError(
        nftContract,
        "OwnableUnauthorizedAccount"
      );
    });

    it("Should allow owner to pause and unpause", async function () {
      await nftContract.connect(owner).pause();
      expect(await nftContract.paused()).to.be.true;

      await expect(
        nftContract
          .connect(creator)
          .mintPostNFT(
            creatorAddress,
            2,
            "Test hash",
            INITIAL_PRICE,
            "post-2.json"
          )
      ).to.be.revertedWithCustomError(nftContract, "EnforcedPause");

      await nftContract.connect(owner).unpause();
      expect(await nftContract.paused()).to.be.false;

      // Should work after unpause
      await nftContract
        .connect(creator)
        .mintPostNFT(
          creatorAddress,
          2,
          "Test hash",
          INITIAL_PRICE,
          "post-2.json"
        );
    });
  });

  describe("Royalty System", function () {
    it("Should return correct royalty info", async function () {
      // First mint a token
      await nftContract
        .connect(creator)
        .mintPostNFT(
          creatorAddress,
          POST_ID,
          "Test hash",
          INITIAL_PRICE,
          "post-1.json"
        );

      const salePrice = ethers.parseEther("1.0");
      const royaltyInfo = await nftContract.royaltyInfo(1, salePrice);

      expect(royaltyInfo[0]).to.equal(royaltyAddress);
      expect(royaltyInfo[1]).to.equal(
        (salePrice * BigInt(ROYALTY_PERCENTAGE)) / 10000n
      );
    });

    it("Should support ERC2981 interface", async function () {
      const ERC2981_INTERFACE_ID = "0x2a55205a";
      expect(await nftContract.supportsInterface(ERC2981_INTERFACE_ID)).to.be
        .true;
    });

    it("Should support ERC721 interface", async function () {
      const ERC721_INTERFACE_ID = "0x80ac58cd";
      expect(await nftContract.supportsInterface(ERC721_INTERFACE_ID)).to.be
        .true;
    });
  });

  describe("Edge Cases", function () {
    it("Should handle large numbers of NFTs", async function () {
      const mintCount = 10; // Reduced for faster test

      for (let i = 1; i <= mintCount; i++) {
        await nftContract
          .connect(creator)
          .mintPostNFT(
            creatorAddress,
            i,
            `Hash ${i}`,
            INITIAL_PRICE,
            `post-${i}.json`
          );
      }

      expect(await nftContract.totalSupply()).to.equal(mintCount);
      expect(await nftContract.balanceOf(creatorAddress)).to.equal(mintCount);
    });

    it("Should handle token URI for non-existent token", async function () {
      await expect(nftContract.tokenURI(999)).to.be.revertedWithCustomError(
        nftContract,
        "ERC721NonexistentToken"
      );
    });

    it("Should handle zero price in royalty calculation", async function () {
      // First mint a token
      await nftContract
        .connect(creator)
        .mintPostNFT(
          creatorAddress,
          POST_ID,
          "Test hash",
          INITIAL_PRICE,
          "post-1.json"
        );

      const royaltyInfo = await nftContract.royaltyInfo(1, 0);
      expect(royaltyInfo[1]).to.equal(0);
    });

    it("Should handle maximum royalty percentage", async function () {
      const maxRoyalty = 1000; // 10%
      const testSalePrice = ethers.parseEther("1.0");

      // Deploy new contract with max royalty
      const SoraITHubNFT = await ethers.getContractFactory("SoraITHubNFT");
      const maxRoyaltyContract = await SoraITHubNFT.deploy(
        "Test",
        "TEST",
        BASE_URI,
        royaltyAddress,
        maxRoyalty
      );

      // First mint a token
      await maxRoyaltyContract
        .connect(creator)
        .mintPostNFT(
          creatorAddress,
          POST_ID,
          "Test hash",
          INITIAL_PRICE,
          "post-1.json"
        );

      const royaltyInfo = await maxRoyaltyContract.royaltyInfo(
        1,
        testSalePrice
      );
      expect(royaltyInfo[1]).to.equal(
        (testSalePrice * BigInt(maxRoyalty)) / 10000n
      );
    });
  });
});
