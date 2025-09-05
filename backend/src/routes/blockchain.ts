import { Router, Request, Response } from "express";
import blockchainService from "../services/blockchainService";
import { HTTP_STATUS, ERROR_MESSAGES, SUCCESS_MESSAGES } from "../constants";

const router = Router();

// Simple test route without blockchain calls
router.get("/test", async (req: Request, res: Response) => {
  res.json({
    success: true,
    message: "Blockchain routes are working!",
    timestamp: new Date().toISOString(),
  });
});

// Test route to check blockchain connection
router.get("/status", async (req: Request, res: Response) => {
  try {
    const networkInfo = await blockchainService.getNetworkInfo();
    const contractAddresses = await blockchainService.getContractAddresses();

    res.json({
      success: true,
      data: {
        network: networkInfo,
        contracts: contractAddresses,
        message: "Blockchain service connected successfully",
      },
    });
  } catch (error) {
    console.error("Blockchain status error:", error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: ERROR_MESSAGES.INTERNAL_ERROR,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Mint NFT for a post
router.post("/mint-nft", async (req: Request, res: Response) => {
  try {
    const { postId, creator, contentHash, price, metadataURI } = req.body;

    if (!postId || !creator || !contentHash || !price || !metadataURI) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message:
          "Missing required fields: postId, creator, contentHash, price, metadataURI",
      });
    }

    const result = await blockchainService.mintPostNFT(
      creator,
      postId,
      contentHash,
      price,
      metadataURI
    );

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      data: result,
      message: "NFT minted successfully",
    });
  } catch (error) {
    console.error("Mint NFT error:", error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: ERROR_MESSAGES.INTERNAL_ERROR,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// One-click publish as NFT (Zora-like flow)
router.post("/publish-as-nft", async (req: Request, res: Response) => {
  try {
    const {
      title,
      content,
      tags,
      difficulty,
      estimatedReadTime,
      creator,
      price,
      autoList = true,
    } = req.body;

    if (!title || !content || !creator) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: "Missing required fields: title, content, creator",
      });
    }

    // Default price if not provided (like Zora)
    const finalPrice = price || "0.01";

    // 1. Create content hash
    const contentData = {
      title,
      content,
      tags: tags || [],
      difficulty: difficulty || "Beginner",
      estimatedReadTime: estimatedReadTime || "5 mins",
      timestamp: new Date().toISOString(),
    };

    const contentHash = require("crypto")
      .createHash("sha256")
      .update(JSON.stringify(contentData))
      .digest("hex");

    // 2. Create metadata URI (in real app, upload to IPFS)
    const metadata = {
      name: title,
      description:
        content.substring(0, 200) + (content.length > 200 ? "..." : ""),
      image: `https://api.sora-it-hub.com/generate-thumbnail/${encodeURIComponent(
        title
      )}`,
      attributes: [
        { trait_type: "Category", value: "Tech Post" },
        { trait_type: "Difficulty", value: difficulty || "Beginner" },
        {
          trait_type: "Estimated Read Time",
          value: estimatedReadTime || "5 mins",
        },
        { trait_type: "Tags", value: (tags || []).join(", ") },
        { trait_type: "Content Hash", value: contentHash },
      ],
      external_url: `https://sora-it-hub.com/posts/${contentHash}`,
      content: contentData,
    };

    // For demo, we'll use a placeholder URI
    const metadataURI = `https://api.sora-it-hub.com/metadata/${contentHash}`;

    // 3. Generate unique post ID
    const postId = Math.floor(Math.random() * 1000000);

    // 4. Mint NFT
    const mintResult = await blockchainService.mintPostNFT(
      creator,
      postId,
      contentHash,
      finalPrice,
      metadataURI
    );

    // 5. Auto-approve and list on marketplace if requested
    let listingResult = null;
    let approvalTxHash = null;
    if (autoList && mintResult.tokenId) {
      try {
        // Auto-approve marketplace for this NFT
        approvalTxHash = await blockchainService.approveMarketplace(
          mintResult.tokenId
        );

        // Create listing
        listingResult = await blockchainService.createListing(
          mintResult.tokenId,
          finalPrice,
          0, // duration (0 = no expiry)
          "0", // reserve price
          false // not auction
        );
      } catch (listError) {
        console.warn("Auto-listing failed:", listError);
        // Continue even if listing fails
      }
    }

    // 6. Return complete result
    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      data: {
        post: {
          id: postId,
          title,
          content,
          tags,
          difficulty,
          estimatedReadTime,
          contentHash,
          metadataURI,
        },
        nft: {
          tokenId: mintResult.tokenId,
          txHash: mintResult.txHash,
          creator,
          price: finalPrice,
        },
        listing: listingResult,
        marketplace: {
          listed: !!listingResult,
          listingId: listingResult?.listingId || null,
          approvalTxHash: approvalTxHash,
        },
      },
      message: "Post published as NFT successfully",
    });
  } catch (error) {
    console.error("Publish as NFT error:", error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: ERROR_MESSAGES.INTERNAL_ERROR,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Like a post NFT
router.post("/like/:tokenId", async (req: Request, res: Response) => {
  try {
    const { tokenId } = req.params;
    const { userWallet } = req.body;

    if (!userWallet) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: "userWallet is required",
      });
    }

    const txHash = await blockchainService.likePost(
      Number(tokenId),
      userWallet
    );

    res.json({
      success: true,
      data: { txHash },
      message: "Post liked successfully",
    });
  } catch (error) {
    console.error("Like post error:", error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: ERROR_MESSAGES.INTERNAL_ERROR,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Unlike a post NFT
router.post("/unlike/:tokenId", async (req: Request, res: Response) => {
  try {
    const { tokenId } = req.params;
    const { userWallet } = req.body;

    if (!userWallet) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: "userWallet is required",
      });
    }

    const txHash = await blockchainService.unlikePost(
      Number(tokenId),
      userWallet
    );

    res.json({
      success: true,
      data: { txHash },
      message: "Post unliked successfully",
    });
  } catch (error) {
    console.error("Unlike post error:", error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: ERROR_MESSAGES.INTERNAL_ERROR,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Add comment to post NFT
router.post("/comment/:tokenId", async (req: Request, res: Response) => {
  try {
    const { tokenId } = req.params;
    const { content, userWallet } = req.body;

    if (!content || !userWallet) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: "content and userWallet are required",
      });
    }

    const txHash = await blockchainService.addComment(
      Number(tokenId),
      content,
      userWallet
    );

    res.json({
      success: true,
      data: { txHash },
      message: "Comment added successfully",
    });
  } catch (error) {
    console.error("Add comment error:", error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: ERROR_MESSAGES.INTERNAL_ERROR,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Get NFT information
router.get("/nft/:tokenId", async (req: Request, res: Response) => {
  try {
    const { tokenId } = req.params;

    const [nftData, likeCount, commentCount] = await Promise.all([
      blockchainService.getPostNFT(Number(tokenId)),
      blockchainService.getLikeCount(Number(tokenId)),
      blockchainService.getCommentCount(Number(tokenId)),
    ]);

    res.json({
      success: true,
      data: {
        ...nftData,
        likeCount,
        commentCount,
        tokenId: Number(tokenId),
      },
      message: "NFT data retrieved successfully",
    });
  } catch (error) {
    console.error("Get NFT error:", error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: ERROR_MESSAGES.INTERNAL_ERROR,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Get comprehensive NFT page data (Zora-like)
router.get("/nft/:tokenId/page", async (req: Request, res: Response) => {
  try {
    const { tokenId } = req.params;
    const tokenIdNum = Number(tokenId);

    // Get all NFT data in parallel
    const [
      nftData,
      likeCount,
      commentCount,
      comments,
      // Try to get listing info (may not exist)
    ] = await Promise.all([
      blockchainService.getPostNFT(tokenIdNum),
      blockchainService.getLikeCount(tokenIdNum),
      blockchainService.getCommentCount(tokenIdNum),
      blockchainService.getComments(tokenIdNum, 0, 10),
      // blockchainService.getActiveListingForToken(tokenIdNum), // We'll implement this
    ]);

    // Calculate market metrics (mock for now)
    const marketMetrics = {
      marketCap:
        likeCount > 0
          ? `${(parseFloat(nftData.price) * likeCount).toFixed(3)} ETH`
          : "NEW",
      volume24h: "0 ETH", // TODO: implement real volume tracking
      creatorEarnings: "0 ETH", // TODO: implement earnings tracking
      holders: Math.max(1, Math.floor(likeCount / 2)), // Approximate based on likes
    };

    // Prepare trading interface data
    const tradingData = {
      currentPrice: nftData.price,
      priceOptions: ["0.001", "0.01", "0.1", "1.0"],
      isListed: nftData.isListed,
      canTrade: true,
    };

    // Social data
    const socialData = {
      likeCount,
      commentCount,
      recentComments: comments.comments.slice(0, 3).map((comment, index) => ({
        content: comment,
        author: comments.commenters[index],
        timestamp: new Date().toISOString(), // Mock timestamp
      })),
    };

    // Metadata enhancement
    const enhancedMetadata = {
      ...nftData,
      displayImage: `https://api.sora-it-hub.com/generate-thumbnail/${encodeURIComponent(
        nftData.contentHash
      )}`,
      category: "Tech Post",
      tags: ["React", "JavaScript", "Tutorial"], // TODO: extract from content
      difficulty: "Intermediate", // TODO: get from metadata
      estimatedReadTime: "10 mins", // TODO: get from metadata
    };

    res.json({
      success: true,
      data: {
        // Core NFT data
        nft: {
          tokenId: tokenIdNum,
          ...enhancedMetadata,
        },

        // Market data
        market: marketMetrics,

        // Trading interface
        trading: tradingData,

        // Social features
        social: socialData,

        // Tech-specific features
        tech: {
          hasCodeSnippets: nftData.contentHash?.includes("code") || false,
          verified: likeCount >= 5, // Simple verification based on engagement
          difficulty: enhancedMetadata.difficulty,
          category: "Tech Post",
        },

        // Navigation
        navigation: {
          tabs: ["Comments", "Holders", "Activity", "Details"],
          defaultTab: "Comments",
        },
      },
      message: "NFT page data retrieved successfully",
    });
  } catch (error) {
    console.error("Get NFT page error:", error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: ERROR_MESSAGES.INTERNAL_ERROR,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Get comments for NFT
router.get("/nft/:tokenId/comments", async (req: Request, res: Response) => {
  try {
    const { tokenId } = req.params;
    const { offset = 0, limit = 20 } = req.query;

    const comments = await blockchainService.getComments(
      Number(tokenId),
      Number(offset),
      Number(limit)
    );

    res.json({
      success: true,
      data: comments,
      message: "Comments retrieved successfully",
    });
  } catch (error) {
    console.error("Get comments error:", error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: ERROR_MESSAGES.INTERNAL_ERROR,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Check if user liked a post
router.get(
  "/nft/:tokenId/liked/:userAddress",
  async (req: Request, res: Response) => {
    try {
      const { tokenId, userAddress } = req.params;

      const hasLiked = await blockchainService.hasLiked(
        Number(tokenId),
        userAddress
      );

      res.json({
        success: true,
        data: { hasLiked },
        message: "Like status retrieved successfully",
      });
    } catch (error) {
      console.error("Check like status error:", error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: ERROR_MESSAGES.INTERNAL_ERROR,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

// Create marketplace listing
router.post("/marketplace/list", async (req: Request, res: Response) => {
  try {
    const {
      tokenId,
      price,
      duration = 0,
      reservePrice = "0",
      isAuction = false,
    } = req.body;

    if (!tokenId || !price) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: "tokenId and price are required",
      });
    }

    const result = await blockchainService.createListing(
      tokenId,
      price,
      duration,
      reservePrice,
      isAuction
    );

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      data: result,
      message: "Listing created successfully",
    });
  } catch (error) {
    console.error("Create listing error:", error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: ERROR_MESSAGES.INTERNAL_ERROR,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Buy NFT from marketplace
router.post(
  "/marketplace/buy/:listingId",
  async (req: Request, res: Response) => {
    try {
      const { listingId } = req.params;
      const { price } = req.body;

      if (!price) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          message: "price is required",
        });
      }

      const txHash = await blockchainService.buyNow(Number(listingId), price);

      res.json({
        success: true,
        data: { txHash },
        message: "NFT purchased successfully",
      });
    } catch (error) {
      console.error("Buy NFT error:", error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: ERROR_MESSAGES.INTERNAL_ERROR,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

// Get marketplace listing
router.get(
  "/marketplace/listing/:listingId",
  async (req: Request, res: Response) => {
    try {
      const { listingId } = req.params;

      const listing = await blockchainService.getListing(Number(listingId));

      if (!listing) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          message: "Listing not found or inactive",
        });
      }

      res.json({
        success: true,
        data: listing,
        message: "Listing retrieved successfully",
      });
    } catch (error) {
      console.error("Get listing error:", error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: ERROR_MESSAGES.INTERNAL_ERROR,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

// Get wallet balance
router.get("/wallet/:address/balance", async (req: Request, res: Response) => {
  try {
    const { address } = req.params;

    const balance = await blockchainService.getWalletBalance(address);

    res.json({
      success: true,
      data: {
        address,
        balance,
        unit: "ETH",
      },
      message: "Balance retrieved successfully",
    });
  } catch (error) {
    console.error("Get balance error:", error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: ERROR_MESSAGES.INTERNAL_ERROR,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

export default router;
