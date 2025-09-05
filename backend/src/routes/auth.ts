import express from 'express';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { z } from 'zod';
import { UserModel } from '../models/User';
import { WalletAuth } from '../utils/walletAuth';

const router = express.Router();

// Validation schemas
const registerSchema = z.object({
  email: z.string().email('Invalid email format').optional(),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters').optional(),
  displayName: z.string().optional(),
  authMethod: z.enum(['email', 'wallet']),
  walletAddress: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email format').optional(),
  password: z.string().min(1, 'Password is required').optional(),
  authMethod: z.enum(['email', 'wallet']),
  walletAddress: z.string().optional(),
});

const walletNonceSchema = z.object({
  walletAddress: z.string().min(42, 'Invalid wallet address'),
});

const walletVerifySchema = z.object({
  message: z.string().min(1, 'Message is required'),
  signature: z.string().min(1, 'Signature is required'),
  walletAddress: z.string().min(42, 'Invalid wallet address'),
});

// Generate JWT token
const generateToken = (userId: number): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not defined');
  }
  return jwt.sign({ userId }, secret, {
    expiresIn: '7d',
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', async (req, res, next) => {
  try {
    const validationResult = registerSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationResult.error.errors,
      });
    }

    const { email, username, password, displayName, authMethod, walletAddress } = validationResult.data;

    // Validate based on auth method
    if (authMethod === 'email') {
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email and password are required for email authentication',
        });
      }
    } else if (authMethod === 'wallet') {
      if (!walletAddress) {
        return res.status(400).json({
          success: false,
          message: 'Wallet address is required for wallet authentication',
        });
      }
    }

    // Check if user already exists
    let existingUser = null;
    if (email) {
      existingUser = await UserModel.findByEmail(email);
    }
    if (!existingUser && walletAddress) {
      existingUser = await UserModel.findByWalletAddress(walletAddress);
    }
    const existingUserByUsername = await UserModel.findByUsername(username);

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: authMethod === 'email' ? 'User with this email already exists' : 'User with this wallet address already exists',
      });
    }

    if (existingUserByUsername) {
      return res.status(400).json({
        success: false,
        message: 'Username already taken',
      });
    }

    // Hash password if provided
    let hashedPassword = undefined;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 12);
    }

    // Create user
    const user = await UserModel.create({
      email,
      username,
      password: hashedPassword,
      displayName,
      walletAddress,
      authMethod,
    });

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    // Generate token
    const token = generateToken(user.id);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: userWithoutPassword,
        token,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res, next) => {
  try {
    const validationResult = loginSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationResult.error.errors,
      });
    }

    const { email, password, authMethod, walletAddress } = validationResult.data;

    // Validate based on auth method
    if (authMethod === 'email') {
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email and password are required for email authentication',
        });
      }
    } else if (authMethod === 'wallet') {
      if (!walletAddress) {
        return res.status(400).json({
          success: false,
          message: 'Wallet address is required for wallet authentication',
        });
      }
    }

    // Find user
    let user = null;
    if (authMethod === 'email' && email) {
      user = await UserModel.findByEmail(email);
    } else if (authMethod === 'wallet' && walletAddress) {
      user = await UserModel.findByWalletAddress(walletAddress);
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Check password if using email auth
    if (authMethod === 'email' && password) {
      if (!user.password) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials',
        });
      }
      
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials',
        });
      }
    }

    // Generate token
    const token = generateToken(user.id);

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: userWithoutPassword,
        token,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get nonce for wallet authentication
// @route   GET /api/auth/nonce/:walletAddress
// @access  Public
router.get('/nonce/:walletAddress', async (req, res, next) => {
  try {
    const { walletAddress } = req.params;
    
    if (!walletAddress) {
      return res.status(400).json({
        success: false,
        message: 'Wallet address is required',
      });
    }

    const nonce = await WalletAuth.generateNonce(walletAddress);

    res.status(200).json({
      success: true,
      data: { nonce },
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Verify wallet signature and login/register
// @route   POST /api/auth/wallet/verify
// @access  Public
router.post('/wallet/verify', async (req, res, next) => {
  try {
    const { walletAddress, signature, username, displayName } = req.body;

    if (!walletAddress || !signature) {
      return res.status(400).json({
        success: false,
        message: 'Wallet address and signature are required',
      });
    }

    // Verify signature
    const isValidSignature = await WalletAuth.verifySignature(walletAddress, signature);
    
    if (!isValidSignature) {
      return res.status(401).json({
        success: false,
        message: 'Invalid signature',
      });
    }

    // Find or create user
    let user = await UserModel.findByWalletAddress(walletAddress);

    if (!user) {
      // Register new user
      if (!username) {
        return res.status(400).json({
          success: false,
          message: 'Username is required for new wallet registration',
        });
      }

      // Check if username is taken
      const existingUserByUsername = await UserModel.findByUsername(username);
      if (existingUserByUsername) {
        return res.status(400).json({
          success: false,
          message: 'Username already taken',
        });
      }

      user = await UserModel.create({
        username,
        walletAddress,
        displayName,
        authMethod: 'wallet',
      });
    }

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    // Generate token
    const token = generateToken(user.id);

    res.status(200).json({
      success: true,
      message: user ? 'Wallet login successful' : 'Wallet registration and login successful',
      data: {
        user: userWithoutPassword,
        token,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
