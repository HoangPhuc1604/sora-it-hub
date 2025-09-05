const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Basic Contract Tests", function () {
  let nftContract, marketplace, owner, creator, buyer;

  beforeEach(async function () {
    [owner, creator, buyer] = await ethers.getSigners();

    // Deploy NFT contract
    const SoraITHubNFT = await ethers.getContractFactory("SoraITHubNFT");
    nftContract = await SoraITHubNFT.deploy(
      "Sora IT Hub NFT",
      "SORA",
      "https://api.sora-it-hub.com/metadata/",
      owner.address,
      250 // 2.5% royalty
    );

    // Deploy marketplace
    const SoraMarketplace = await ethers.getContractFactory("SoraMarketplace");
    marketplace = await SoraMarketplace.deploy();

    // Set up cross-references
    await nftContract.setMarketplace(await marketplace.getAddress());
    await marketplace.setNFTContract(await nftContract.getAddress());
  });

  describe("Basic Functionality", function () {
    it("Should deploy contracts successfully", async function () {
      expect(await nftContract.name()).to.equal("Sora IT Hub NFT");
      expect(await nftContract.symbol()).to.equal("SORA");
      expect(await marketplace.nftContract()).to.equal(
        await nftContract.getAddress()
      );
    });

    it("Should mint a post NFT", async function () {
      const tx = await nftContract
        .connect(creator)
        .mintPostNFT(
          creator.address,
          1,
          "Test content hash",
          ethers.parseEther("1.0"),
          "post-1.json"
        );

      expect(await nftContract.ownerOf(1)).to.equal(creator.address);
      expect(await nftContract.totalSupply()).to.equal(1);
    });

    it("Should handle social features", async function () {
      // Mint NFT first
      await nftContract
        .connect(creator)
        .mintPostNFT(
          creator.address,
          1,
          "Test content hash",
          ethers.parseEther("1.0"),
          "post-1.json"
        );

      // Like the post
      await nftContract.connect(buyer).likePost(1);
      expect(await nftContract.getLikeCount(1)).to.equal(1);
      expect(await nftContract.hasLiked(1, buyer.address)).to.be.true;

      // Add comment
      await nftContract.connect(buyer).addComment(1, "Great post!");
      expect(await nftContract.getCommentCount(1)).to.equal(1);

      // Get comments
      const [comments, commenters] = await nftContract.getComments(1, 0, 10);
      expect(comments.length).to.equal(1);
      expect(comments[0]).to.equal("Great post!");
      expect(commenters[0]).to.equal(buyer.address);
    });

    it("Should create marketplace listing", async function () {
      // Mint NFT
      await nftContract
        .connect(creator)
        .mintPostNFT(
          creator.address,
          1,
          "Test content hash",
          ethers.parseEther("1.0"),
          "post-1.json"
        );

      // Approve and list
      await nftContract
        .connect(creator)
        .approve(await marketplace.getAddress(), 1);
      await marketplace
        .connect(creator)
        .createListing(1, ethers.parseEther("1.0"), 0, 0, false);

      const listing = await marketplace.getListing(1);
      expect(listing.isActive).to.be.true;
      expect(listing.tokenId).to.equal(1);
    });

    it("Should complete purchase", async function () {
      // Mint and list NFT
      await nftContract
        .connect(creator)
        .mintPostNFT(
          creator.address,
          1,
          "Test content hash",
          ethers.parseEther("1.0"),
          "post-1.json"
        );

      await nftContract
        .connect(creator)
        .approve(await marketplace.getAddress(), 1);
      await marketplace
        .connect(creator)
        .createListing(1, ethers.parseEther("1.0"), 0, 0, false);

      // Purchase
      await marketplace.connect(buyer).buyNow(1, {
        value: ethers.parseEther("1.0"),
      });

      expect(await nftContract.ownerOf(1)).to.equal(buyer.address);
    });
  });
});
