import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../utils/prisma';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt.utils';
import { sendSuccess, sendError } from '../utils/response.utils';

const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12');

// ─── REGISTER ────────────────────────────────────────────────────────────────
export const register = async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body;

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return sendError(res, 409, 'DUPLICATE_EMAIL', 'An account with this email already exists.');
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

        // Create user (profile will be created during onboarding)
        const user = await prisma.user.create({
            data: { name, email, passwordHash },
            select: { id: true, name: true, email: true, isOnboarded: true, createdAt: true }
        });

        // Issue tokens
        const accessToken = generateAccessToken(user.id);
        const { token: refreshTokenValue, expiresAt } = generateRefreshToken(user.id);

        // Store refresh token in DB
        await prisma.refreshToken.create({
            data: { token: refreshTokenValue, userId: user.id, expiresAt }
        });

        // Set refresh token as HTTP-only cookie
        res.cookie('refreshToken', refreshTokenValue, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            expires: expiresAt
        });

        return sendSuccess(res, 201, 'Account created successfully.', {
            user,
            accessToken
        });
    } catch (err) {
        console.error('[register]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Something went wrong. Please try again.');
    }
};

// ─── LOGIN ────────────────────────────────────────────────────────────────────
export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        const user = await prisma.user.findUnique({
            where: { email },
            include: { profile: true }
        });

        if (!user) {
            return sendError(res, 401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
        }

        const passwordMatch = await bcrypt.compare(password, user.passwordHash);
        if (!passwordMatch) {
            return sendError(res, 401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
        }

        // Issue tokens
        const accessToken = generateAccessToken(user.id);
        const { token: refreshTokenValue, expiresAt } = generateRefreshToken(user.id);

        await prisma.refreshToken.create({
            data: { token: refreshTokenValue, userId: user.id, expiresAt }
        });

        res.cookie('refreshToken', refreshTokenValue, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            expires: expiresAt
        });

        const { passwordHash: _, ...safeUser } = user;

        return sendSuccess(res, 200, 'Login successful.', {
            user: safeUser,
            accessToken
        });
    } catch (err) {
        console.error('[login]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Something went wrong. Please try again.');
    }
};

// ─── LOGOUT ───────────────────────────────────────────────────────────────────
export const logout = async (req: Request, res: Response) => {
    try {
        const refreshTokenValue = req.cookies.refreshToken;

        if (refreshTokenValue) {
            await prisma.refreshToken.updateMany({
                where: { token: refreshTokenValue },
                data: { revoked: true }
            });
        }

        res.clearCookie('refreshToken');
        return sendSuccess(res, 200, 'Logged out successfully.', null);
    } catch (err) {
        console.error('[logout]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Logout failed.');
    }
};

// ─── REFRESH TOKEN ────────────────────────────────────────────────────────────
export const refreshToken = async (req: Request, res: Response) => {
    try {
        const tokenValue = req.cookies.refreshToken;
        if (!tokenValue) {
            return sendError(res, 401, 'NO_REFRESH_TOKEN', 'No refresh token provided.');
        }

        // Verify token signature
        const payload = verifyRefreshToken(tokenValue);
        if (!payload) {
            return sendError(res, 401, 'INVALID_TOKEN', 'Invalid refresh token.');
        }

        // Check DB
        const storedToken = await prisma.refreshToken.findUnique({
            where: { token: tokenValue }
        });

        if (!storedToken || storedToken.revoked || storedToken.expiresAt < new Date()) {
            return sendError(res, 401, 'TOKEN_EXPIRED', 'Refresh token expired or revoked.');
        }

        // Rotate: revoke old, issue new
        await prisma.refreshToken.update({
            where: { id: storedToken.id },
            data: { revoked: true }
        });

        const newAccessToken = generateAccessToken(storedToken.userId);
        const { token: newRefreshTokenValue, expiresAt } = generateRefreshToken(storedToken.userId);

        await prisma.refreshToken.create({
            data: { token: newRefreshTokenValue, userId: storedToken.userId, expiresAt }
        });

        res.cookie('refreshToken', newRefreshTokenValue, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            expires: expiresAt
        });

        return sendSuccess(res, 200, 'Token refreshed.', { accessToken: newAccessToken });
    } catch (err) {
        console.error('[refreshToken]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Token refresh failed.');
    }
};

// ─── GET ME ───────────────────────────────────────────────────────────────────
export const getMe = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true, name: true, email: true, campusId: true,
                year: true, department: true, isOnboarded: true, createdAt: true,
                profile: true
            }
        });

        if (!user) {
            return sendError(res, 404, 'USER_NOT_FOUND', 'User not found.');
        }

        return sendSuccess(res, 200, 'User fetched.', user);
    } catch (err) {
        console.error('[getMe]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to fetch user.');
    }
};
