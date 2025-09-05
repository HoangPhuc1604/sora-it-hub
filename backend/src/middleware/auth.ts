import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User';

interface AuthRequest extends Request {
    user?: any;
}

export const auth = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        let token = req.header('Authorization');

        if (!token) {
            res.status(401).json({
                success: false,
                message: 'No token, authorization denied'
            });
            return;
        }

        // Remove Bearer prefix if present
        if (token.startsWith('Bearer ')) {
            token = token.slice(7);
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

        const user = await UserModel.findById(decoded.userId);

        if (!user) {
            res.status(401).json({
                success: false,
                message: 'Token is not valid'
            });
            return;
        }

        // Set user object (no password field in wallet-only auth)
        req.user = user;
        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            message: 'Token is not valid'
        });
        return;
    }
};

export const optionalAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        let token = req.header('Authorization');

        if (!token) {
            return next();
        }

        // Remove Bearer prefix if present
        if (token.startsWith('Bearer ')) {
            token = token.slice(7);
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

        const user = await UserModel.findById(decoded.userId);

        if (user) {
            // Set user object (no password field in wallet-only auth)
            req.user = user;
        }

        next();
    } catch (error) {
        // If token is invalid, just continue without user
        next();
    }
};
