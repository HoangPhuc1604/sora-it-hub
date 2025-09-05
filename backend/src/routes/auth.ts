import express from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { UserModel } from "../models/User";
import { WalletAuth } from "../utils/walletAuth";

const router = express.Router();

// Validation schemas for wallet-only auth
const connectWalletSchema = z.object({
  walletAddress: z.string().min(42, "Invalid wallet address"),
  signature: z.string().min(1, "Signature is required"),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .optional(),
  displayName: z.string().min(1, "Display name is required").optional(),
});

const walletNonceSchema = z.object({
  walletAddress: z.string().min(42, "Invalid wallet address"),
});

const walletVerifySchema = z.object({
  message: z.string().min(1, "Message is required"),
  signature: z.string().min(1, "Signature is required"),
  walletAddress: z.string().min(42, "Invalid wallet address"),
});

// Generate JWT token
const generateToken = (userId: number): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not defined");
  }
  return jwt.sign({ userId }, secret, {
    expiresIn: "7d",
  });
};

// @desc    Get nonce for wallet authentication
// @route   GET /api/auth/nonce/:walletAddress
// @access  Public
router.get("/nonce/:walletAddress", async (req, res, next) => {
  try {
    const { walletAddress } = req.params;

    if (!walletAddress) {
      return res.status(400).json({
        success: false,
        message: "Wallet address is required",
      });
    }

    const nonce = await WalletAuth.generateNonce(walletAddress);

    res.status(200).json({
      success: true,
      data: {
        nonce,
        message: `Sign this message to verify your wallet: ${nonce}`,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Connect wallet (login/register)
// @route   POST /api/auth/connect-wallet
// @access  Public
router.post("/connect-wallet", async (req, res, next) => {
  try {
    const validationResult = connectWalletSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validationResult.error.errors,
      });
    }

    const { walletAddress, signature, username, displayName } =
      validationResult.data;

    // Verify signature
    const isValidSignature = await WalletAuth.verifySignature(
      walletAddress,
      signature
    );

    if (!isValidSignature) {
      return res.status(401).json({
        success: false,
        message: "Invalid signature",
      });
    }

    // Find existing user
    let user = await UserModel.findByWalletAddress(walletAddress);
    let isNewUser = false;

    if (!user) {
      // New user registration
      if (!username || !displayName) {
        return res.status(400).json({
          success: false,
          message: "Username and display name are required for new wallet",
          data: {
            walletAddress,
            requiresRegistration: true,
          },
        });
      }

      // Check if username is taken
      const existingUserByUsername = await UserModel.findByUsername(username);
      if (existingUserByUsername) {
        return res.status(400).json({
          success: false,
          message: "Username already taken",
        });
      }

      // Create new user
      user = await UserModel.create({
        username,
        displayName,
        walletAddress,
      });
      isNewUser = true;
    }

    // Generate token
    const token = generateToken(user.id);

    res.status(isNewUser ? 201 : 200).json({
      success: true,
      message: isNewUser
        ? "🎉 Wallet connected & account created successfully!"
        : "👋 Welcome back! Wallet connected successfully.",
      data: {
        user,
        token,
        isNewUser,
        walletAddress,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Check if wallet is registered
// @route   GET /api/auth/wallet-status/:walletAddress
// @access  Public
router.get("/wallet-status/:walletAddress", async (req, res, next) => {
  try {
    const { walletAddress } = req.params;

    if (!walletAddress) {
      return res.status(400).json({
        success: false,
        message: "Wallet address is required",
      });
    }

    const user = await UserModel.findByWalletAddress(walletAddress);

    res.json({
      success: true,
      data: {
        walletAddress,
        isRegistered: !!user,
        user: user
          ? {
              id: user.id,
              username: user.username,
              displayName: user.displayName,
              avatar: user.avatar,
            }
          : null,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
