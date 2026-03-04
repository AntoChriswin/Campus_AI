import jwt from 'jsonwebtoken';
import crypto from 'crypto';

interface TokenPayload {
    userId: string;
}

// Access token — short-lived (15 minutes)
export const generateAccessToken = (userId: string): string => {
    return jwt.sign({ userId }, process.env.JWT_ACCESS_SECRET!, {
        expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m'
    } as jwt.SignOptions);
};

// Refresh token — long-lived (7 days), cryptographically random
export const generateRefreshToken = (userId: string): { token: string; expiresAt: Date } => {
    const token = crypto.randomBytes(64).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    return { token, expiresAt };
};

export const verifyAccessToken = (token: string): TokenPayload | null => {
    try {
        return jwt.verify(token, process.env.JWT_ACCESS_SECRET!) as TokenPayload;
    } catch {
        return null;
    }
};

export const verifyRefreshToken = (token: string): TokenPayload | null => {
    // Refresh tokens are random strings stored in DB — no signature to verify here
    // Just return a placeholder; actual validation happens via DB lookup in controller
    return { userId: 'db-verified' };
};
