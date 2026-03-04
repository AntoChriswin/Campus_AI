import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response.utils';

// ─── GET PROFILE ──────────────────────────────────────────────────────────────
export const getProfile = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;

        const profile = await prisma.userProfile.findUnique({ where: { userId } });

        if (!profile) {
            return sendError(res, 404, 'PROFILE_NOT_FOUND', 'Profile not created yet. Complete onboarding first.');
        }

        return sendSuccess(res, 200, 'Profile fetched.', profile);
    } catch (err) {
        console.error('[getProfile]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to fetch profile.');
    }
};

// ─── COMPLETE ONBOARDING ──────────────────────────────────────────────────────
// Called once after registration to create the profile and mark isOnboarded = true
export const completeOnboarding = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const {
            year, department, dietaryPreference,
            interests, budgetAmount, savingsGoal,
            preferredBlock, notifyEvents, notifyBudgetAlerts, notifyMediaPosts,
            clubName, clubDomain, bio,
            startDate, endDate,
            notifyClubPosts // For backward compatibility
        } = req.body;

        console.log(`[Onboarding] User ${userId} completing onboarding with data:`, req.body);

        // Map notifyClubPosts to notifyMediaPosts if only the old one is provided
        const finalNotifyMediaPosts = notifyMediaPosts ?? notifyClubPosts ?? true;

        // 1. Upsert profile
        const profile = await prisma.userProfile.upsert({
            where: { userId },
            create: {
                userId, 
                dietaryPreference: dietaryPreference || 'NO_PREFERENCE', 
                interests: interests || [],
                budgetAmount: (budgetAmount !== undefined && budgetAmount !== null) ? parseFloat(budgetAmount) : null, 
                savingsGoal: (savingsGoal !== undefined && savingsGoal !== null) ? parseFloat(savingsGoal) : null, 
                preferredBlock,
                notifyEvents: notifyEvents ?? true, 
                notifyBudgetAlerts: notifyBudgetAlerts ?? true, 
                notifyMediaPosts: finalNotifyMediaPosts,
                clubName, clubDomain, bio
            },
            update: {
                dietaryPreference: dietaryPreference || 'NO_PREFERENCE', 
                interests: interests || [],
                budgetAmount: (budgetAmount !== undefined && budgetAmount !== null) ? parseFloat(budgetAmount) : null, 
                savingsGoal: (savingsGoal !== undefined && savingsGoal !== null) ? parseFloat(savingsGoal) : null, 
                preferredBlock,
                notifyEvents: notifyEvents ?? true, 
                notifyBudgetAlerts: notifyBudgetAlerts ?? true, 
                notifyMediaPosts: finalNotifyMediaPosts,
                clubName, clubDomain, bio
            }
        });

        // 2. Create initial budget cycle if amount and dates provided and valid
        if (budgetAmount && startDate && endDate && startDate !== '' && endDate !== '') {
            const start = new Date(startDate);
            const end = new Date(endDate);

            if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
                console.log(`[Onboarding] Creating initial budget cycle for user ${userId}`);
                await prisma.budgetCycle.updateMany({
                    where: { userId, status: 'ACTIVE' },
                    data: { status: 'COMPLETED' }
                });

                await prisma.budgetCycle.create({
                    data: {
                        userId,
                        totalAmount: parseFloat(budgetAmount),
                        savingsGoal: savingsGoal ? parseFloat(savingsGoal) : null,
                        spentAmount: 0,
                        overspentAmount: 0,
                        remainingAmount: parseFloat(budgetAmount),
                        cycleStartDate: start,
                        cycleEndDate: end,
                        status: 'ACTIVE'
                    }
                });
            }
        }

        // 3. Update user base info and mark as onboarded
        await prisma.user.update({
            where: { id: userId },
            data: { 
                year: (year && year !== '') ? year : undefined, 
                department: (department && department !== '') ? department : undefined, 
                isOnboarded: true 
            }
        });

        return sendSuccess(res, 200, 'Onboarding complete.', profile);
    } catch (err) {
        console.error('[completeOnboarding] ERROR:', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Onboarding failed due to a server error.');
    }
};

// ─── UPDATE PROFILE ───────────────────────────────────────────────────────────
export const updateProfile = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).userId;
        const {
            name, year, department,
            dietaryPreference, interests, budgetAmount,
            savingsGoal, preferredBlock,
            notifyEvents, notifyBudgetAlerts, notifyMediaPosts,
            clubName, clubDomain, bio
        } = req.body;

        // Update user table
        await prisma.user.update({
            where: { id: userId },
            data: { name, year, department }
        });

        // Update profile table
        const profile = await prisma.userProfile.update({
            where: { userId },
            data: {
                dietaryPreference, interests,
                budgetAmount, savingsGoal, preferredBlock,
                notifyEvents, notifyBudgetAlerts, notifyMediaPosts,
                clubName, clubDomain, bio
            }
        });

        return sendSuccess(res, 200, 'Profile updated.', profile);
    } catch (err) {
        console.error('[updateProfile]', err);
        return sendError(res, 500, 'SERVER_ERROR', 'Failed to update profile.');
    }
};
