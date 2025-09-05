// SPDX-License-Identifier: MIT
// Changed pragma to match the project's standard version
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
import "@openzeppelin/contracts/interfaces/IERC2981.sol";

interface ISoraITHubNFT {
    function updateListingStatus(uint256 tokenId, bool isListed) external;
    function updateSaleStatus(
        uint256 tokenId,
        address buyer,
        uint256 salePrice
    ) external;
    function ownerOf(uint256 tokenId) external view returns (address);
    function getPostNFT(
        uint256 tokenId
    )
        external
        view
        returns (
            uint256 postId,
            address creator,
            uint256 price,
            string memory contentHash,
            bool isListed
        );
}

/**
 * @title SoraMarketplace
 * @dev Comprehensive marketplace for Sora IT Hub NFTs
 */
contract SoraMarketplace is
    ReentrancyGuard,
    Pausable,
    Ownable,
    IERC721Receiver
{
    // NFT contract reference
    address public nftContract;
    // Platform fee settings
    uint256 public platformFeePercentage = 0;
    // Can be set by owner
    uint256 public constant MAX_PLATFORM_FEE = 1000;
    // 10% maximum
    uint256 public platformFeesCollected;

    // Listing counter
    uint256 private _listingIdCounter = 1;
    // Offer counter
    uint256 private _offerIdCounter = 1;
    // Listing structure
    struct Listing {
        uint256 tokenId;
        address seller;
        uint256 price;
        uint256 endTime;
        uint256 reservePrice;
        bool isActive;
        bool isAuction;
    }

    // Auction structure
    struct Auction {
        uint256 listingId;
        address highestBidder;
        uint256 highestBid;
        bool isActive;
    }

    // Offer structure
    struct Offer {
        uint256 tokenId;
        address buyer;
        uint256 amount;
        uint256 endTime;
        bool isActive;
    }

    // Mappings
    mapping(uint256 => Listing) public listings;
    // listingId => Listing
    mapping(uint256 => Auction) public auctions;
    // listingId => Auction
    mapping(uint256 => Offer) public offers;
    // offerId => Offer

    // Events
    event ListingCreated(
        uint256 indexed listingId,
        uint256 indexed tokenId,
        address indexed seller,
        uint256 price,
        uint256 endTime,
        bool isAuction
    );
    event AuctionCreated(
        uint256 indexed listingId,
        uint256 indexed tokenId,
        address indexed seller,
        uint256 startingPrice,
        uint256 duration
    );
    event ItemSold(
        uint256 indexed listingId,
        uint256 indexed tokenId,
        address indexed seller,
        address buyer,
        uint256 price
    );
    event BidPlaced(
        uint256 indexed listingId,
        address indexed bidder,
        uint256 amount
    );
    event AuctionEnded(
        uint256 indexed listingId,
        address indexed winner,
        uint256 winningBid
    );
    event OfferMade(
        uint256 indexed offerId,
        uint256 indexed tokenId,
        address indexed buyer,
        uint256 amount,
        uint256 endTime
    );
    event OfferAccepted(
        uint256 indexed offerId,
        uint256 indexed tokenId,
        address indexed buyer,
        uint256 amount
    );
    event OfferWithdrawn(uint256 indexed offerId, address indexed buyer);

    event ListingCanceled(uint256 indexed listingId);
    event ListingUpdated(uint256 indexed listingId, uint256 newPrice);
    constructor() Ownable(msg.sender) {
        // Initialize with default values
    }

    /**
     * @dev Set the NFT contract address
     */
    function setNFTContract(address _nftContract) external onlyOwner {
        nftContract = _nftContract;
    }

    /**
     * @dev Set platform fee percentage
     */
    function setPlatformFeePercentage(
        uint256 _feePercentage
    ) external onlyOwner {
        require(_feePercentage <= MAX_PLATFORM_FEE, "Platform fee too high");
        platformFeePercentage = _feePercentage;
    }

    /**
     * @dev Create a listing (fixed price or auction)
     */
    function createListing(
        uint256 tokenId,
        uint256 price,
        uint256 duration,
        uint256 reservePrice,
        bool isAuction
    ) external whenNotPaused nonReentrant {
        require(nftContract != address(0), "NFT contract not set");
        require(
            IERC721(nftContract).ownerOf(tokenId) == msg.sender,
            "Not the owner of this NFT"
        );
        require(
            IERC721(nftContract).isApprovedForAll(msg.sender, address(this)) ||
                IERC721(nftContract).getApproved(tokenId) == address(this),
            "Marketplace not approved for this NFT"
        );
        require(price > 0, "Price must be greater than zero");

        if (isAuction) {
            require(duration > 0, "Auction duration must be greater than zero");
        }

        uint256 listingId = _listingIdCounter;
        _listingIdCounter++;

        uint256 endTime = isAuction ? block.timestamp + duration : 0;

        listings[listingId] = Listing({
            tokenId: tokenId,
            seller: msg.sender,
            price: price,
            endTime: endTime,
            reservePrice: reservePrice,
            isActive: true,
            isAuction: isAuction
        });

        if (isAuction) {
            auctions[listingId] = Auction({
                listingId: listingId,
                highestBidder: address(0),
                highestBid: 0,
                isActive: true
            });

            emit AuctionCreated(
                listingId,
                tokenId,
                msg.sender,
                price,
                duration
            );
        }

        // Update NFT contract listing status
        ISoraITHubNFT(nftContract).updateListingStatus(tokenId, true);
        emit ListingCreated(
            listingId,
            tokenId,
            msg.sender,
            price,
            endTime,
            isAuction
        );
    }

    /**
     * @dev Buy now (fixed price listing)
     */
    function buyNow(
        uint256 listingId
    ) external payable whenNotPaused nonReentrant {
        Listing storage listing = listings[listingId];
        require(listing.isActive, "Listing not active");
        require(!listing.isAuction, "Cannot buy auction directly");
        require(msg.value >= listing.price, "Insufficient payment");
        require(msg.sender != listing.seller, "Cannot buy your own NFT");
        require(listingId < _listingIdCounter, "Listing does not exist");

        address seller = listing.seller;
        uint256 tokenId = listing.tokenId;
        uint256 price = listing.price;

        // Mark listing as inactive
        listing.isActive = false;
        // Calculate fees
        uint256 platformFee = (price * platformFeePercentage) / 10000;
        uint256 royaltyAmount = 0;
        address royaltyRecipient = address(0);

        // Check for royalties
        if (
            IERC165(nftContract).supportsInterface(type(IERC2981).interfaceId)
        ) {
            (royaltyRecipient, royaltyAmount) = IERC2981(nftContract)
                .royaltyInfo(tokenId, price);
        }

        uint256 sellerAmount = price - platformFee - royaltyAmount;
        // Transfer NFT
        IERC721(nftContract).safeTransferFrom(seller, msg.sender, tokenId);
        // Update NFT contract
        ISoraITHubNFT(nftContract).updateListingStatus(tokenId, false);
        ISoraITHubNFT(nftContract).updateSaleStatus(tokenId, msg.sender, price);
        // Transfer payments
        if (platformFee > 0) {
            platformFeesCollected += platformFee;
        }

        if (royaltyAmount > 0 && royaltyRecipient != address(0)) {
            payable(royaltyRecipient).transfer(royaltyAmount);
        }

        payable(seller).transfer(sellerAmount);

        // Refund excess payment
        if (msg.value > price) {
            payable(msg.sender).transfer(msg.value - price);
        }

        emit ItemSold(listingId, tokenId, seller, msg.sender, price);
    }

    /**
     * @dev Place bid on auction
     */
    function placeBid(
        uint256 listingId
    ) external payable whenNotPaused nonReentrant {
        Listing storage listing = listings[listingId];
        Auction storage auction = auctions[listingId];

        require(listing.isActive, "Listing not active");
        require(listing.isAuction, "Not an auction");
        require(block.timestamp < listing.endTime, "Auction has ended");
        require(
            msg.value > auction.highestBid,
            "Bid must be higher than current highest bid"
        );
        require(msg.sender != listing.seller, "Cannot bid on your own auction");

        // Refund previous highest bidder
        if (auction.highestBidder != address(0)) {
            payable(auction.highestBidder).transfer(auction.highestBid);
        }

        auction.highestBidder = msg.sender;
        auction.highestBid = msg.value;

        emit BidPlaced(listingId, msg.sender, msg.value);
    }

    /**
     * @dev End auction
     */
    function endAuction(uint256 listingId) external whenNotPaused nonReentrant {
        Listing storage listing = listings[listingId];
        Auction storage auction = auctions[listingId];

        require(listing.isActive, "Listing not active");
        require(listing.isAuction, "Not an auction");
        require(block.timestamp >= listing.endTime, "Auction still active");
        listing.isActive = false;
        auction.isActive = false;

        uint256 tokenId = listing.tokenId;
        address seller = listing.seller;
        if (auction.highestBidder != address(0)) {
            // Successful auction
            uint256 winningBid = auction.highestBid;
            address winner = auction.highestBidder;

            // Calculate fees
            uint256 platformFee = (winningBid * platformFeePercentage) / 10000;
            uint256 royaltyAmount = 0;
            address royaltyRecipient = address(0);

            // Check for royalties
            if (
                IERC165(nftContract).supportsInterface(
                    type(IERC2981).interfaceId
                )
            ) {
                (royaltyRecipient, royaltyAmount) = IERC2981(nftContract)
                    .royaltyInfo(tokenId, winningBid);
            }

            uint256 sellerAmount = winningBid - platformFee - royaltyAmount;
            // Transfer NFT
            IERC721(nftContract).safeTransferFrom(seller, winner, tokenId);
            // Update NFT contract
            ISoraITHubNFT(nftContract).updateSaleStatus(
                tokenId,
                winner,
                winningBid
            );
            // Transfer payments
            if (platformFee > 0) {
                platformFeesCollected += platformFee;
            }

            if (royaltyAmount > 0 && royaltyRecipient != address(0)) {
                payable(royaltyRecipient).transfer(royaltyAmount);
            }

            payable(seller).transfer(sellerAmount);

            emit ItemSold(listingId, tokenId, seller, winner, winningBid);
        }

        // Update NFT contract listing status
        ISoraITHubNFT(nftContract).updateListingStatus(tokenId, false);
        emit AuctionEnded(listingId, auction.highestBidder, auction.highestBid);
    }

    /**
     * @dev Make an offer on an NFT
     */
    function makeOffer(
        uint256 tokenId,
        uint256 duration
    ) external payable whenNotPaused nonReentrant {
        require(msg.value > 0, "Offer must be greater than zero");
        require(duration > 0, "Duration must be greater than zero");
        require(
            IERC721(nftContract).ownerOf(tokenId) != msg.sender,
            "Cannot make offer on your own NFT"
        );
        uint256 offerId = _offerIdCounter;
        _offerIdCounter++;

        offers[offerId] = Offer({
            tokenId: tokenId,
            buyer: msg.sender,
            amount: msg.value,
            endTime: block.timestamp + duration,
            isActive: true
        });
        emit OfferMade(
            offerId,
            tokenId,
            msg.sender,
            msg.value,
            block.timestamp + duration
        );
    }

    /**
     * @dev Accept an offer
     */
    function acceptOffer(uint256 offerId) external whenNotPaused nonReentrant {
        Offer storage offer = offers[offerId];
        require(offer.isActive, "Offer not active");
        require(block.timestamp < offer.endTime, "Offer has expired");
        require(offerId < _offerIdCounter, "Offer does not exist");
        uint256 tokenId = offer.tokenId;
        require(
            IERC721(nftContract).ownerOf(tokenId) == msg.sender,
            "Not the owner of this NFT"
        );
        require(
            IERC721(nftContract).isApprovedForAll(msg.sender, address(this)) ||
                IERC721(nftContract).getApproved(tokenId) == address(this),
            "Marketplace not approved for this NFT"
        );
        address buyer = offer.buyer;
        uint256 amount = offer.amount;

        // Mark offer as inactive
        offer.isActive = false;
        // Calculate fees
        uint256 platformFee = (amount * platformFeePercentage) / 10000;
        uint256 royaltyAmount = 0;
        address royaltyRecipient = address(0);

        // Check for royalties
        if (
            IERC165(nftContract).supportsInterface(type(IERC2981).interfaceId)
        ) {
            (royaltyRecipient, royaltyAmount) = IERC2981(nftContract)
                .royaltyInfo(tokenId, amount);
        }

        uint256 sellerAmount = amount - platformFee - royaltyAmount;
        // Transfer NFT
        IERC721(nftContract).safeTransferFrom(msg.sender, buyer, tokenId);
        // Update NFT contract
        ISoraITHubNFT(nftContract).updateSaleStatus(tokenId, buyer, amount);
        // Transfer payments
        if (platformFee > 0) {
            platformFeesCollected += platformFee;
        }

        if (royaltyAmount > 0 && royaltyRecipient != address(0)) {
            payable(royaltyRecipient).transfer(royaltyAmount);
        }

        payable(msg.sender).transfer(sellerAmount);

        emit OfferAccepted(offerId, tokenId, buyer, amount);
        emit ItemSold(0, tokenId, msg.sender, buyer, amount);
        // Use 0 for offer-based sales
    }

    /**
     * @dev Withdraw an offer
     */
    function withdrawOffer(
        uint256 offerId
    ) external whenNotPaused nonReentrant {
        Offer storage offer = offers[offerId];
        require(offer.isActive, "Offer not active");
        require(offer.buyer == msg.sender, "Not the offer maker");
        require(offerId < _offerIdCounter, "Offer does not exist");
        uint256 amount = offer.amount;
        offer.isActive = false;

        payable(msg.sender).transfer(amount);

        emit OfferWithdrawn(offerId, msg.sender);
    }

    /**
     * @dev Cancel a listing
     */
    function cancelListing(
        uint256 listingId
    ) external whenNotPaused nonReentrant {
        Listing storage listing = listings[listingId];
        require(listing.isActive, "Listing not active");
        require(listing.seller == msg.sender, "Not the seller");

        listing.isActive = false;
        if (listing.isAuction) {
            Auction storage auction = auctions[listingId];
            auction.isActive = false;

            // Refund highest bidder
            if (auction.highestBidder != address(0)) {
                payable(auction.highestBidder).transfer(auction.highestBid);
            }
        }

        // Update NFT contract listing status
        ISoraITHubNFT(nftContract).updateListingStatus(listing.tokenId, false);
        emit ListingCanceled(listingId);
    }

    /**
     * @dev Update listing price
     */
    function updateListingPrice(
        uint256 listingId,
        uint256 newPrice
    ) external whenNotPaused {
        Listing storage listing = listings[listingId];
        require(listing.isActive, "Listing not active");
        require(listing.seller == msg.sender, "Not the seller");
        require(!listing.isAuction, "Cannot update auction price");
        require(newPrice > 0, "Price must be greater than zero");

        listing.price = newPrice;

        emit ListingUpdated(listingId, newPrice);
    }

    /**
     * @dev Get listing details
     */
    function getListing(
        uint256 listingId
    ) external view returns (Listing memory) {
        return listings[listingId];
    }

    /**
     * @dev Get auction details
     */
    function getAuction(
        uint256 listingId
    ) external view returns (Auction memory) {
        return auctions[listingId];
    }

    /**
     * @dev Get offer details
     */
    function getOffer(uint256 offerId) external view returns (Offer memory) {
        return offers[offerId];
    }

    /**
     * @dev Withdraw platform fees (owner only)
     */
    function withdrawPlatformFees() external onlyOwner {
        uint256 amount = platformFeesCollected;
        require(amount > 0, "No fees to withdraw");

        platformFeesCollected = 0;
        payable(owner()).transfer(amount);
    }

    /**
     * @dev Pause contract
     */
    function pause() public onlyOwner {
        _pause();
    }

    /**
     * @dev Unpause contract
     */
    function unpause() public onlyOwner {
        _unpause();
    }

    /**
     * @dev Handle NFT received
     */
    function onERC721Received(
        address,
        address,
        uint256,
        bytes calldata
    ) external pure override returns (bytes4) {
        return IERC721Receiver.onERC721Received.selector;
    }

    /**
     * @dev Emergency withdraw (only owner)
     */
    function emergencyWithdraw() external onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }
}