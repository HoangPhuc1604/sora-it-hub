const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("SoraMarketplace", function () {
  let nftContract, marketplace, owner, seller, buyer, bidder1, bidder2;
  let ownerAddress, sellerAddress, buyerAddress, bidder1Address, bidder2Address;

  const LISTING_PRICE = ethers.parseEther("1.0");
  const AUCTION_STARTING_PRICE = ethers.parseEther("0.5");
  const OFFER_AMOUNT = ethers.parseEther("0.8");
  const POST_ID = 1;
  const TOKEN_ID = 1;

  beforeEach(async function () {
    [owner, seller, buyer, bidder1, bidder2] = await ethers.getSigners();
    ownerAddress = owner.address;
    sellerAddress = seller.address;
    buyerAddress = buyer.address;
    bidder1Address = bidder1.address;
    bidder2Address = bidder2.address;

    // Deploy contracts
    const SoraITHubNFT = await ethers.getContractFactory("SoraITHubNFT");
    nftContract = await SoraITHubNFT.deploy(
      "Sora IT Hub NFT",
      "SORA",
      "https://api.sora-it-hub.com/metadata/",
      ownerAddress,
      250 // 2.5% royalty
    );

    const SoraMarketplace = await ethers.getContractFactory("SoraMarketplace");
    marketplace = await SoraMarketplace.deploy();

    // Set up cross-references
    await nftContract.setMarketplace(await marketplace.getAddress());
    await marketplace.setNFTContract(await nftContract.getAddress());

    // Mint an NFT for testing
    await nftContract
      .connect(seller)
      .mintPostNFT(
        sellerAddress,
        POST_ID,
        "Test content hash",
        LISTING_PRICE,
        "post-1.json"
      );

    // Approve marketplace
    await nftContract
      .connect(seller)
      .approve(await marketplace.getAddress(), TOKEN_ID);
  });

  describe("Deployment", function () {
    it("Should set the correct NFT contract", async function () {
      expect(await marketplace.nftContract()).to.equal(
        await nftContract.getAddress()
      );
    });

    it("Should set the correct owner", async function () {
      expect(await marketplace.owner()).to.equal(ownerAddress);
    });

    it("Should initialize with zero platform fee", async function () {
      expect(await marketplace.platformFeePercentage()).to.equal(0);
    });
  });

  describe("Fixed Price Listings", function () {
    it("Should create a fixed price listing", async function () {
      const tx = await marketplace.connect(seller).createListing(
        TOKEN_ID,
        LISTING_PRICE,
        0, // Fixed price (not auction)
        0, // No duration for fixed price
        false // Not auction
      );

      await expect(tx)
        .to.emit(marketplace, "ListingCreated")
        .withArgs(1, TOKEN_ID, sellerAddress, LISTING_PRICE, 0, false);

      const listing = await marketplace.getListing(1);
      expect(listing.tokenId).to.equal(TOKEN_ID);
      expect(listing.seller).to.equal(sellerAddress);
      expect(listing.price).to.equal(LISTING_PRICE);
      expect(listing.isActive).to.be.true;
      expect(listing.isAuction).to.be.false;
    });

    it("Should allow buying at fixed price", async function () {
      await marketplace
        .connect(seller)
        .createListing(TOKEN_ID, LISTING_PRICE, 0, 0, false);

      const initialSellerBalance = await ethers.provider.getBalance(
        sellerAddress
      );

      const tx = await marketplace
        .connect(buyer)
        .buyNow(1, { value: LISTING_PRICE });

      await expect(tx)
        .to.emit(marketplace, "ItemSold")
        .withArgs(1, TOKEN_ID, sellerAddress, buyerAddress, LISTING_PRICE);

      // Check NFT ownership transfer
      expect(await nftContract.ownerOf(TOKEN_ID)).to.equal(buyerAddress);

      // Check listing is inactive
      const listing = await marketplace.getListing(1);
      expect(listing.isActive).to.be.false;

      // Check seller received payment (minus gas)
      const finalSellerBalance = await ethers.provider.getBalance(
        sellerAddress
      );
      expect(finalSellerBalance).to.be.gt(initialSellerBalance);
    });

    it("Should reject insufficient payment", async function () {
      await marketplace
        .connect(seller)
        .createListing(TOKEN_ID, LISTING_PRICE, 0, 0, false);

      await expect(
        marketplace.connect(buyer).buyNow(1, { value: LISTING_PRICE / 2n })
      ).to.be.revertedWith("Insufficient payment");
    });

    it("Should refund excess payment", async function () {
      await marketplace
        .connect(seller)
        .createListing(TOKEN_ID, LISTING_PRICE, 0, 0, false);

      const excessAmount = LISTING_PRICE * 2n;
      const initialBuyerBalance = await ethers.provider.getBalance(
        buyerAddress
      );

      const tx = await marketplace
        .connect(buyer)
        .buyNow(1, { value: excessAmount });
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;

      const finalBuyerBalance = await ethers.provider.getBalance(buyerAddress);
      const expectedBalance = initialBuyerBalance - LISTING_PRICE - gasUsed;

      expect(finalBuyerBalance).to.be.closeTo(
        expectedBalance,
        ethers.parseEther("0.001")
      );
    });

    it("Should prevent non-owner from listing NFT", async function () {
      await expect(
        marketplace
          .connect(buyer)
          .createListing(TOKEN_ID, LISTING_PRICE, 0, 0, false)
      ).to.be.revertedWith("Not the owner of this NFT");
    });

    it("Should prevent listing without approval", async function () {
      // Mint new NFT without approval
      await nftContract
        .connect(seller)
        .mintPostNFT(
          sellerAddress,
          2,
          "Test content hash 2",
          LISTING_PRICE,
          "post-2.json"
        );

      await expect(
        marketplace.connect(seller).createListing(2, LISTING_PRICE, 0, 0, false)
      ).to.be.revertedWith("Marketplace not approved for this NFT");
    });
  });

  describe("Auction Listings", function () {
    const AUCTION_DURATION = 86400; // 24 hours

    it("Should create an auction listing", async function () {
      const tx = await marketplace
        .connect(seller)
        .createListing(
          TOKEN_ID,
          AUCTION_STARTING_PRICE,
          AUCTION_DURATION,
          0,
          true
        );

      await expect(tx)
        .to.emit(marketplace, "AuctionCreated")
        .withArgs(
          1,
          TOKEN_ID,
          sellerAddress,
          AUCTION_STARTING_PRICE,
          AUCTION_DURATION
        );

      const listing = await marketplace.getListing(1);
      expect(listing.isAuction).to.be.true;
      expect(listing.endTime).to.be.gt(0);
    });

    it("Should allow bidding on auction", async function () {
      await marketplace
        .connect(seller)
        .createListing(
          TOKEN_ID,
          AUCTION_STARTING_PRICE,
          AUCTION_DURATION,
          0,
          true
        );

      const bidAmount = AUCTION_STARTING_PRICE * 2n;
      const tx = await marketplace
        .connect(bidder1)
        .placeBid(1, { value: bidAmount });

      await expect(tx)
        .to.emit(marketplace, "BidPlaced")
        .withArgs(1, bidder1Address, bidAmount);

      const auction = await marketplace.getAuction(1);
      expect(auction.highestBidder).to.equal(bidder1Address);
      expect(auction.highestBid).to.equal(bidAmount);
    });

    it("Should require higher bids", async function () {
      await marketplace
        .connect(seller)
        .createListing(
          TOKEN_ID,
          AUCTION_STARTING_PRICE,
          AUCTION_DURATION,
          0,
          true
        );

      const firstBid = AUCTION_STARTING_PRICE * 2n;
      await marketplace.connect(bidder1).placeBid(1, { value: firstBid });

      const lowerBid = firstBid - ethers.parseEther("0.1");
      await expect(
        marketplace.connect(bidder2).placeBid(1, { value: lowerBid })
      ).to.be.revertedWith("Bid must be higher than current highest bid");
    });

    it("Should refund previous bidder when outbid", async function () {
      await marketplace
        .connect(seller)
        .createListing(
          TOKEN_ID,
          AUCTION_STARTING_PRICE,
          AUCTION_DURATION,
          0,
          true
        );

      const firstBid = AUCTION_STARTING_PRICE * 2n;
      const secondBid = firstBid + ethers.parseEther("0.5");

      // First bid
      const initialBidder1Balance = await ethers.provider.getBalance(
        bidder1Address
      );
      await marketplace.connect(bidder1).placeBid(1, { value: firstBid });

      // Second bid (should refund first bidder)
      await marketplace.connect(bidder2).placeBid(1, { value: secondBid });

      // Check that first bidder was refunded
      const finalBidder1Balance = await ethers.provider.getBalance(
        bidder1Address
      );
      expect(finalBidder1Balance).to.be.gt(
        initialBidder1Balance - firstBid - ethers.parseEther("0.01")
      );
    });

    it("Should allow ending auction after time expires", async function () {
      await marketplace
        .connect(seller)
        .createListing(
          TOKEN_ID,
          AUCTION_STARTING_PRICE,
          AUCTION_DURATION,
          0,
          true
        );

      const bidAmount = AUCTION_STARTING_PRICE * 2n;
      await marketplace.connect(bidder1).placeBid(1, { value: bidAmount });

      // Fast forward time
      await time.increase(AUCTION_DURATION + 1);

      const tx = await marketplace.connect(seller).endAuction(1);

      await expect(tx)
        .to.emit(marketplace, "AuctionEnded")
        .withArgs(1, bidder1Address, bidAmount);

      // Check NFT transfer
      expect(await nftContract.ownerOf(TOKEN_ID)).to.equal(bidder1Address);
    });

    it("Should prevent ending auction before time expires", async function () {
      await marketplace
        .connect(seller)
        .createListing(
          TOKEN_ID,
          AUCTION_STARTING_PRICE,
          AUCTION_DURATION,
          0,
          true
        );

      await expect(
        marketplace.connect(seller).endAuction(1)
      ).to.be.revertedWith("Auction still active");
    });

    it("Should handle auction with no bids", async function () {
      await marketplace
        .connect(seller)
        .createListing(
          TOKEN_ID,
          AUCTION_STARTING_PRICE,
          AUCTION_DURATION,
          0,
          true
        );

      // Fast forward time
      await time.increase(AUCTION_DURATION + 1);

      const tx = await marketplace.connect(seller).endAuction(1);

      await expect(tx)
        .to.emit(marketplace, "AuctionEnded")
        .withArgs(1, ethers.ZeroAddress, 0);

      // NFT should remain with seller
      expect(await nftContract.ownerOf(TOKEN_ID)).to.equal(sellerAddress);
    });

    it("Should prevent bidding after auction ends", async function () {
      await marketplace
        .connect(seller)
        .createListing(
          TOKEN_ID,
          AUCTION_STARTING_PRICE,
          AUCTION_DURATION,
          0,
          true
        );

      // Fast forward time
      await time.increase(AUCTION_DURATION + 1);

      await expect(
        marketplace
          .connect(bidder1)
          .placeBid(1, { value: AUCTION_STARTING_PRICE })
      ).to.be.revertedWith("Auction has ended");
    });
  });

  describe("Offers System", function () {
    beforeEach(async function () {
      // Create a listing first
      await marketplace
        .connect(seller)
        .createListing(TOKEN_ID, LISTING_PRICE, 0, 0, false);
    });

    it("Should allow making offers", async function () {
      const offerDuration = 86400; // 24 hours
      const tx = await marketplace
        .connect(buyer)
        .makeOffer(TOKEN_ID, offerDuration, { value: OFFER_AMOUNT });

      const blockTimestamp = (await ethers.provider.getBlock("latest"))
        .timestamp;

      await expect(tx)
        .to.emit(marketplace, "OfferMade")
        .withArgs(
          1,
          TOKEN_ID,
          buyerAddress,
          OFFER_AMOUNT,
          blockTimestamp + offerDuration
        );

      const offer = await marketplace.getOffer(1);
      expect(offer.tokenId).to.equal(TOKEN_ID);
      expect(offer.buyer).to.equal(buyerAddress);
      expect(offer.amount).to.equal(OFFER_AMOUNT);
      expect(offer.isActive).to.be.true;
    });

    it("Should allow accepting offers", async function () {
      const offerDuration = 86400;
      await marketplace
        .connect(buyer)
        .makeOffer(TOKEN_ID, offerDuration, { value: OFFER_AMOUNT });

      const initialSellerBalance = await ethers.provider.getBalance(
        sellerAddress
      );

      const tx = await marketplace.connect(seller).acceptOffer(1);

      await expect(tx)
        .to.emit(marketplace, "OfferAccepted")
        .withArgs(1, TOKEN_ID, buyerAddress, OFFER_AMOUNT);

      // Check NFT transfer
      expect(await nftContract.ownerOf(TOKEN_ID)).to.equal(buyerAddress);

      // Check seller received payment
      const finalSellerBalance = await ethers.provider.getBalance(
        sellerAddress
      );
      expect(finalSellerBalance).to.be.gt(initialSellerBalance);

      // Check offer is inactive
      const offer = await marketplace.getOffer(1);
      expect(offer.isActive).to.be.false;
    });

    it("Should allow withdrawing offers", async function () {
      const offerDuration = 86400;
      await marketplace
        .connect(buyer)
        .makeOffer(TOKEN_ID, offerDuration, { value: OFFER_AMOUNT });

      const initialBuyerBalance = await ethers.provider.getBalance(
        buyerAddress
      );

      const tx = await marketplace.connect(buyer).withdrawOffer(1);

      await expect(tx)
        .to.emit(marketplace, "OfferWithdrawn")
        .withArgs(1, buyerAddress);

      // Check buyer was refunded
      const finalBuyerBalance = await ethers.provider.getBalance(buyerAddress);
      expect(finalBuyerBalance).to.be.gt(initialBuyerBalance);

      // Check offer is inactive
      const offer = await marketplace.getOffer(1);
      expect(offer.isActive).to.be.false;
    });

    it("Should prevent accepting expired offers", async function () {
      const shortDuration = 100;
      await marketplace
        .connect(buyer)
        .makeOffer(TOKEN_ID, shortDuration, { value: OFFER_AMOUNT });

      // Fast forward time
      await time.increase(shortDuration + 1);

      await expect(
        marketplace.connect(seller).acceptOffer(1)
      ).to.be.revertedWith("Offer has expired");
    });

    it("Should only allow NFT owner to accept offers", async function () {
      const offerDuration = 86400;
      await marketplace
        .connect(buyer)
        .makeOffer(TOKEN_ID, offerDuration, { value: OFFER_AMOUNT });

      await expect(
        marketplace.connect(bidder1).acceptOffer(1)
      ).to.be.revertedWith("Not the owner of this NFT");
    });

    it("Should only allow offer maker to withdraw", async function () {
      const offerDuration = 86400;
      await marketplace
        .connect(buyer)
        .makeOffer(TOKEN_ID, offerDuration, { value: OFFER_AMOUNT });

      await expect(
        marketplace.connect(seller).withdrawOffer(1)
      ).to.be.revertedWith("Not the offer maker");
    });
  });

  describe("Platform Fees", function () {
    it("Should set platform fee percentage", async function () {
      const feePercentage = 250; // 2.5%
      await marketplace.connect(owner).setPlatformFeePercentage(feePercentage);

      expect(await marketplace.platformFeePercentage()).to.equal(feePercentage);
    });

    it("Should collect platform fees on sales", async function () {
      const feePercentage = 250; // 2.5%
      await marketplace.connect(owner).setPlatformFeePercentage(feePercentage);

      await marketplace
        .connect(seller)
        .createListing(TOKEN_ID, LISTING_PRICE, 0, 0, false);

      await marketplace.connect(buyer).buyNow(1, { value: LISTING_PRICE });

      const expectedPlatformFee =
        (LISTING_PRICE * BigInt(feePercentage)) / 10000n;

      // Check platform fee was collected
      expect(await marketplace.platformFeesCollected()).to.equal(
        expectedPlatformFee
      );
    });

    it("Should allow owner to withdraw platform fees", async function () {
      const feePercentage = 250;
      await marketplace.connect(owner).setPlatformFeePercentage(feePercentage);

      await marketplace
        .connect(seller)
        .createListing(TOKEN_ID, LISTING_PRICE, 0, 0, false);

      await marketplace.connect(buyer).buyNow(1, { value: LISTING_PRICE });

      const feesCollected = await marketplace.platformFeesCollected();
      const initialOwnerBalance = await ethers.provider.getBalance(
        ownerAddress
      );

      const tx = await marketplace.connect(owner).withdrawPlatformFees();
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;

      const finalOwnerBalance = await ethers.provider.getBalance(ownerAddress);
      const expectedBalance = initialOwnerBalance + feesCollected - gasUsed;

      expect(finalOwnerBalance).to.be.closeTo(
        expectedBalance,
        ethers.parseEther("0.001")
      );
      expect(await marketplace.platformFeesCollected()).to.equal(0);
    });

    it("Should prevent setting fee percentage above maximum", async function () {
      const maxFee = 1000; // 10%

      await expect(
        marketplace.connect(owner).setPlatformFeePercentage(maxFee + 1)
      ).to.be.revertedWith("Platform fee too high");
    });

    it("Should prevent non-owner from setting fees", async function () {
      await expect(
        marketplace.connect(seller).setPlatformFeePercentage(250)
      ).to.be.revertedWithCustomError(
        marketplace,
        "OwnableUnauthorizedAccount"
      );
    });

    it("Should prevent non-owner from withdrawing fees", async function () {
      await expect(
        marketplace.connect(seller).withdrawPlatformFees()
      ).to.be.revertedWithCustomError(
        marketplace,
        "OwnableUnauthorizedAccount"
      );
    });
  });

  describe("Listing Management", function () {
    it("Should allow canceling active listings", async function () {
      await marketplace
        .connect(seller)
        .createListing(TOKEN_ID, LISTING_PRICE, 0, 0, false);

      const tx = await marketplace.connect(seller).cancelListing(1);

      await expect(tx).to.emit(marketplace, "ListingCanceled").withArgs(1);

      const listing = await marketplace.getListing(1);
      expect(listing.isActive).to.be.false;
    });

    it("Should only allow seller to cancel listings", async function () {
      await marketplace
        .connect(seller)
        .createListing(TOKEN_ID, LISTING_PRICE, 0, 0, false);

      await expect(
        marketplace.connect(buyer).cancelListing(1)
      ).to.be.revertedWith("Not the seller");
    });

    it("Should prevent canceling inactive listings", async function () {
      await marketplace
        .connect(seller)
        .createListing(TOKEN_ID, LISTING_PRICE, 0, 0, false);

      // Buy the item first
      await marketplace.connect(buyer).buyNow(1, { value: LISTING_PRICE });

      await expect(
        marketplace.connect(seller).cancelListing(1)
      ).to.be.revertedWith("Listing not active");
    });

    it("Should update listing price", async function () {
      await marketplace
        .connect(seller)
        .createListing(TOKEN_ID, LISTING_PRICE, 0, 0, false);

      const newPrice = LISTING_PRICE * 2n;
      const tx = await marketplace
        .connect(seller)
        .updateListingPrice(1, newPrice);

      await expect(tx)
        .to.emit(marketplace, "ListingUpdated")
        .withArgs(1, newPrice);

      const listing = await marketplace.getListing(1);
      expect(listing.price).to.equal(newPrice);
    });

    it("Should only allow seller to update listing price", async function () {
      await marketplace
        .connect(seller)
        .createListing(TOKEN_ID, LISTING_PRICE, 0, 0, false);

      await expect(
        marketplace.connect(buyer).updateListingPrice(1, LISTING_PRICE * 2n)
      ).to.be.revertedWith("Not the seller");
    });
  });

  describe("Emergency Functions", function () {
    it("Should allow owner to pause and unpause", async function () {
      await marketplace.connect(owner).pause();
      expect(await marketplace.paused()).to.be.true;

      // Should prevent new listings when paused
      await expect(
        marketplace
          .connect(seller)
          .createListing(TOKEN_ID, LISTING_PRICE, 0, 0, false)
      ).to.be.revertedWithCustomError(marketplace, "EnforcedPause");

      await marketplace.connect(owner).unpause();
      expect(await marketplace.paused()).to.be.false;

      // Should work after unpause
      await marketplace
        .connect(seller)
        .createListing(TOKEN_ID, LISTING_PRICE, 0, 0, false);
    });

    it("Should prevent non-owner from pausing", async function () {
      await expect(
        marketplace.connect(seller).pause()
      ).to.be.revertedWithCustomError(
        marketplace,
        "OwnableUnauthorizedAccount"
      );
    });
  });

  describe("Edge Cases and Error Handling", function () {
    it("Should handle non-existent listings", async function () {
      await expect(
        marketplace.connect(buyer).buyNow(999, { value: LISTING_PRICE })
      ).to.be.revertedWith("Listing does not exist");
    });

    it("Should handle non-existent offers", async function () {
      await expect(
        marketplace.connect(seller).acceptOffer(999)
      ).to.be.revertedWith("Offer does not exist");
    });

    it("Should handle zero price listings", async function () {
      await expect(
        marketplace.connect(seller).createListing(TOKEN_ID, 0, 0, 0, false)
      ).to.be.revertedWith("Price must be greater than zero");
    });

    it("Should handle zero duration auctions", async function () {
      await expect(
        marketplace
          .connect(seller)
          .createListing(TOKEN_ID, AUCTION_STARTING_PRICE, 0, 0, true)
      ).to.be.revertedWith("Auction duration must be greater than zero");
    });

    it("Should prevent buying your own NFT", async function () {
      await marketplace
        .connect(seller)
        .createListing(TOKEN_ID, LISTING_PRICE, 0, 0, false);

      await expect(
        marketplace.connect(seller).buyNow(1, { value: LISTING_PRICE })
      ).to.be.revertedWith("Cannot buy your own NFT");
    });

    it("Should prevent bidding on your own auction", async function () {
      await marketplace
        .connect(seller)
        .createListing(TOKEN_ID, AUCTION_STARTING_PRICE, 86400, 0, true);

      await expect(
        marketplace
          .connect(seller)
          .placeBid(1, { value: AUCTION_STARTING_PRICE })
      ).to.be.revertedWith("Cannot bid on your own auction");
    });
  });
});
