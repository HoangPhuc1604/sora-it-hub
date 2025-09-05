// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/interfaces/IERC2981.sol";

/**
 * @title SoraITHubNFT
 * @dev Complete NFT contract for Sora IT Hub social media posts with social features
 */
contract SoraITHubNFT is
    ERC721,
    ERC721URIStorage,
    ERC721Burnable,
    Ownable,
    Pausable,
    ReentrancyGuard,
    IERC2981
{
    // Token counter - gas optimized
    uint256 private _currentTokenId;

    // Marketplace contract address
    address public marketplace;

    // Base URI for metadata
    string private _baseTokenURI;

    // Royalty settings - packed struct for gas optimization
    struct RoyaltyData {
        address recipient; // 20 bytes
        uint96 percentage; // 12 bytes
    }
    RoyaltyData public royaltySettings; // Fixed: renamed to avoid conflict with royaltyInfo function
    uint256 public constant MAX_ROYALTY_PERCENTAGE = 1000; // 10%

    // Post NFT structure - gas optimized packing
    struct PostNFT {
        uint256 postId; // Backend post ID
        address creator; // Original post creator (20 bytes)
        uint96 price; // Current price (12 bytes) - packed with creator
        string contentHash; // IPFS hash of content
        uint64 timestamp; // Creation timestamp (8 bytes)
        uint64 totalSales; // Number of times sold (8 bytes)
        uint128 lastSalePrice; // Last sale price (16 bytes) - packed with above
        address lastBuyer; // Last buyer address (20 bytes)
        bool isListed; // Whether currently listed (1 byte) - packed with lastBuyer
    }

    // Social features mappings
    mapping(uint256 => mapping(address => bool)) public hasLiked;
    mapping(uint256 => uint256) public likeCount;
    mapping(uint256 => uint256) public commentCount;
    mapping(uint256 => string[]) private comments;
    mapping(uint256 => address[]) private commenters;

    // Main mappings
    mapping(uint256 => PostNFT) public postNFTs;
    mapping(uint256 => uint256) public postIdToTokenId;
    mapping(address => uint256) public creatorPostCount;
    mapping(address => uint256) public creatorEarnings;

    // Events
    event PostNFTMinted(
        uint256 indexed tokenId,
        uint256 indexed postId,
        address indexed creator,
        string contentHash,
        uint256 price
    );

    event PostNFTListingUpdated(
        uint256 indexed tokenId,
        bool isListed,
        uint256 price
    );

    event PostNFTSold(
        uint256 indexed tokenId,
        address indexed seller,
        address indexed buyer,
        uint256 price
    );

    // Social events
    event PostLiked(
        uint256 indexed tokenId,
        address indexed liker
    );

    event PostUnliked(
        uint256 indexed tokenId,
        address indexed unliker
    );

    event CommentAdded(
        uint256 indexed tokenId,
        address indexed commenter,
        string content
    );

    event RoyaltyUpdated(address indexed recipient, uint256 percentage);
    event BaseURIUpdated(string newBaseURI);

    constructor(
        string memory name,
        string memory symbol,
        string memory baseTokenURI,
        address _royaltyRecipient,
        uint256 _royaltyPercentage
    ) ERC721(name, symbol) {
        require(
            _royaltyPercentage <= MAX_ROYALTY_PERCENTAGE,
            "Royalty too high"
        );

        _baseTokenURI = baseTokenURI;
        royaltySettings = RoyaltyData({
            recipient: _royaltyRecipient,
            percentage: uint96(_royaltyPercentage)
        });

        _currentTokenId = 1; // Start from 1
    }

    /**
     * @dev Set marketplace contract address (only owner)
     */
    function setMarketplace(address _marketplace) external onlyOwner {
        marketplace = _marketplace;
    }

    /**
     * @dev Update royalty settings (only owner)
     */
    function updateRoyalty(
        address _recipient,
        uint256 _percentage
    ) external onlyOwner {
        require(_percentage <= MAX_ROYALTY_PERCENTAGE, "Royalty too high");
        royaltySettings = RoyaltyData({
            recipient: _recipient,
            percentage: uint96(_percentage)
        });
        emit RoyaltyUpdated(_recipient, _percentage);
    }

    /**
     * @dev Update base URI (only owner)
     */
    function setBaseURI(string memory baseTokenURI) external onlyOwner {
        _baseTokenURI = baseTokenURI;
        emit BaseURIUpdated(baseTokenURI);
    }

    /**
     * @dev Mint a new post NFT - gas optimized
     */
    function mintPostNFT(
        address to,
        uint256 postId,
        string memory contentHash,
        uint256 price,
        string memory uri
    ) external whenNotPaused nonReentrant returns (uint256) {
        require(to != address(0), "Cannot mint to zero address");
        require(postIdToTokenId[postId] == 0, "Post already minted");
        require(bytes(contentHash).length > 0, "Content hash required");
        require(price > 0, "Price must be greater than zero");

        uint256 tokenId = _currentTokenId;
        unchecked {
            _currentTokenId = tokenId + 1;
        }

        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);

        postNFTs[tokenId] = PostNFT({
            postId: postId,
            creator: to,
            price: uint96(price),
            contentHash: contentHash,
            timestamp: uint64(block.timestamp),
            isListed: false,
            totalSales: 0,
            lastSalePrice: 0,
            lastBuyer: address(0)
        });

        postIdToTokenId[postId] = tokenId;
        unchecked {
            creatorPostCount[to]++;
        }

        emit PostNFTMinted(tokenId, postId, to, contentHash, price);
        return tokenId;
    }

    /**
     * @dev Like a post NFT
     */
    function likePost(uint256 tokenId) external whenNotPaused {
        require(_exists(tokenId), "Token does not exist");
        require(!hasLiked[tokenId][msg.sender], "Already liked this post");

        hasLiked[tokenId][msg.sender] = true;
        unchecked {
            likeCount[tokenId]++;
        }

        emit PostLiked(tokenId, msg.sender);
    }

    /**
     * @dev Unlike a post NFT
     */
    function unlikePost(uint256 tokenId) external whenNotPaused {
        require(_exists(tokenId), "Token does not exist");
        require(hasLiked[tokenId][msg.sender], "Not liked this post");

        hasLiked[tokenId][msg.sender] = false;
        unchecked {
            likeCount[tokenId]--;
        }

        emit PostUnliked(tokenId, msg.sender);
    }

    /**
     * @dev Add comment to post NFT
     */
    function addComment(uint256 tokenId, string memory content) external whenNotPaused {
        require(_exists(tokenId), "Token does not exist");
        require(bytes(content).length > 0, "Comment cannot be empty");
        require(bytes(content).length <= 500, "Comment too long");

        comments[tokenId].push(content);
        commenters[tokenId].push(msg.sender);
        unchecked {
            commentCount[tokenId]++;
        }

        emit CommentAdded(tokenId, msg.sender, content);
    }

    /**
     * @dev Get like count for a token
     */
    function getLikeCount(uint256 tokenId) external view returns (uint256) {
        require(_exists(tokenId), "Token does not exist");
        return likeCount[tokenId];
    }

    /**
     * @dev Get comment count for a token
     */
    function getCommentCount(uint256 tokenId) external view returns (uint256) {
        require(_exists(tokenId), "Token does not exist");
        return commentCount[tokenId];
    }

    /**
     * @dev Get comments for a token (paginated)
     */
    function getComments(uint256 tokenId, uint256 offset, uint256 limit) 
        external 
        view 
        returns (string[] memory, address[] memory) 
    {
        require(_exists(tokenId), "Token does not exist");
        
        uint256 totalComments = comments[tokenId].length;
        if (offset >= totalComments) {
            return (new string[](0), new address[](0));
        }

        uint256 end = offset + limit;
        if (end > totalComments) {
            end = totalComments;
        }

        uint256 length = end - offset;
        string[] memory commentList = new string[](length);
        address[] memory commenterList = new address[](length);

        for (uint256 i = 0; i < length; i++) {
            commentList[i] = comments[tokenId][offset + i];
            commenterList[i] = commenters[tokenId][offset + i];
        }

        return (commentList, commenterList);
    }

    /**
     * @dev Update listing status (only marketplace)
     */
    function updateListingStatus(uint256 tokenId, bool isListed) external {
        require(
            msg.sender == marketplace || msg.sender == owner(),
            "Only marketplace or owner"
        );
        require(_exists(tokenId), "Token does not exist");

        postNFTs[tokenId].isListed = isListed;
        emit PostNFTListingUpdated(tokenId, isListed, postNFTs[tokenId].price);
    }

    /**
     * @dev Update sale status (only marketplace)
     */
    function updateSaleStatus(
        uint256 tokenId,
        address buyer,
        uint256 salePrice
    ) external {
        require(
            msg.sender == marketplace || msg.sender == owner(),
            "Only marketplace or owner"
        );
        require(_exists(tokenId), "Token does not exist");

        PostNFT storage postNFT = postNFTs[tokenId];
        address previousOwner = ownerOf(tokenId);

        unchecked {
            postNFT.totalSales++;
        }
        postNFT.lastSalePrice = uint128(salePrice);
        postNFT.lastBuyer = buyer;

        if (previousOwner == postNFT.creator) {
            unchecked {
                creatorEarnings[postNFT.creator] += salePrice;
            }
        }

        emit PostNFTSold(tokenId, previousOwner, buyer, salePrice);
    }

    /**
     * @dev Get post NFT details
     */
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
        )
    {
        require(_exists(tokenId), "Token does not exist");
        PostNFT memory postNFT = postNFTs[tokenId];
        return (
            postNFT.postId,
            postNFT.creator,
            postNFT.price,
            postNFT.contentHash,
            postNFT.isListed
        );
    }

    /**
     * @dev Get full post NFT details
     */
    function getFullPostNFT(
        uint256 tokenId
    ) external view returns (PostNFT memory) {
        require(_exists(tokenId), "Token does not exist");
        return postNFTs[tokenId];
    }

    /**
     * @dev Get token ID by post ID
     */
    function getTokenIdByPostId(
        uint256 postId
    ) external view returns (uint256) {
        return postIdToTokenId[postId];
    }

    /**
     * @dev Get creator statistics
     */
    function getCreatorStats(
        address creator
    ) external view returns (uint256 postCount, uint256 earnings) {
        return (creatorPostCount[creator], creatorEarnings[creator]);
    }

    /**
     * @dev Get tokens owned by address - gas optimized
     */
    function getTokensByOwner(
        address owner
    ) external view returns (uint256[] memory) {
        uint256 tokenCount = balanceOf(owner);
        if (tokenCount == 0) return new uint256[](0);

        uint256[] memory tokenIds = new uint256[](tokenCount);
        uint256 currentIndex = 0;
        uint256 maxTokenId = _currentTokenId;

        for (uint256 i = 1; i < maxTokenId && currentIndex < tokenCount; ) {
            if (_exists(i) && ownerOf(i) == owner) {
                tokenIds[currentIndex] = i;
                unchecked {
                    currentIndex++;
                }
            }
            unchecked {
                i++;
            }
        }
        return tokenIds;
    }

    /**
     * @dev Get current token supply
     */
    function totalSupply() external view returns (uint256) {
        unchecked {
            return _currentTokenId - 1;
        }
    }

    /**
     * @dev Check if token exists
     */
    function exists(uint256 tokenId) external view returns (bool) {
        return _exists(tokenId);
    }

    /**
     * @dev Get base URI - public function for compatibility
     */
    function baseURI() external view returns (string memory) {
        return _baseURI();
    }

    /**
     * @dev Royalty info for EIP-2981
     */
    function royaltyInfo(
        uint256 tokenId,
        uint256 salePrice
    ) external view override returns (address receiver, uint256 royaltyAmount) {
        require(_exists(tokenId), "Token does not exist");

        RoyaltyData memory info = royaltySettings;
        uint256 royaltyPayment = (salePrice * info.percentage) / 10000;
        return (info.recipient, royaltyPayment);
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
     * @dev Override _baseURI
     */
    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }

    /**
     * @dev Override _beforeTokenTransfer to include pause functionality
     */
    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 tokenId,
        uint256 batchSize
    ) internal override whenNotPaused {
        super._beforeTokenTransfer(from, to, tokenId, batchSize);
    }

    /**
     * @dev Override _burn
     */
    function _burn(
        uint256 tokenId
    ) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
    }

    /**
     * @dev Override tokenURI
     */
    function tokenURI(
        uint256 tokenId
    ) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }

    /**
     * @dev Override supportsInterface
     */
    function supportsInterface(
        bytes4 interfaceId
    ) public view override(ERC721, ERC721URIStorage, IERC165) returns (bool) {
        return
            interfaceId == type(IERC2981).interfaceId ||
            super.supportsInterface(interfaceId);
    }

    /**
     * @dev Emergency withdraw (only owner)
     */
    function emergencyWithdraw() external onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }
}