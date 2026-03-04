import { z } from 'zod';

const VALID_INTERESTS = [
    'tech', 'cultural', 'sports', 'music', 'art',
    'finance', 'entrepreneurship', 'gaming', 'literature', 'film', 'fitness'
] as const;

const VALID_YEARS = ['FIRST', 'SECOND', 'THIRD', 'FOURTH', 'POSTGRADUATE', 'PHD'] as const;
const VALID_DIETARY = ['VEG', 'NON_VEG', 'VEGAN', 'NO_PREFERENCE'] as const;

const VALID_CLUB_DOMAINS = [
    'TECH', 'CULTURAL', 'SPORTS', 'MUSIC', 'ART', 'FINANCE', 
    'ENTREPRENEURSHIP', 'GAMING', 'LITERATURE', 'FILM', 
    'FITNESS', 'COMMUNITY', 'OTHER'
] as const;

export const onboardingSchema = z.object({
    year: z.enum(VALID_YEARS).optional().nullable(),
    department: z.string().max(100).optional().nullable(),
    clubName: z.string().max(100).optional().nullable(), // Optional in schema to avoid hard block
    clubDomain: z.enum(VALID_CLUB_DOMAINS).optional().nullable(),
    bio: z.string().max(500).optional().nullable(),
    dietaryPreference: z.enum(VALID_DIETARY).default('NO_PREFERENCE'),
    interests: z.array(z.enum(VALID_INTERESTS)).min(1, 'Select at least one interest').max(6),
    budgetAmount: z.number().positive().optional().nullable(),
    savingsGoal: z.number().nonnegative().optional().nullable(),
    startDate: z.string().optional().nullable(),
    endDate: z.string().optional().nullable(),
    preferredBlock: z.string().max(50).optional().nullable(),
    notifyEvents: z.boolean().default(true),
    notifyBudgetAlerts: z.boolean().default(true),
    notifyMediaPosts: z.boolean().default(true),
    notifyClubPosts: z.boolean().optional(), // For backward compatibility with old frontend
});

export const updateProfileSchema = z.object({
    name: z.string().min(2).max(80).optional(),
    year: z.enum(VALID_YEARS).optional(),
    department: z.string().min(2).max(100).optional(),
    clubName: z.string().min(2).max(100).optional(),
    clubDomain: z.enum(VALID_CLUB_DOMAINS).optional(),
    bio: z.string().min(10).max(500).optional(),
    dietaryPreference: z.enum(VALID_DIETARY).optional(),
    interests: z.array(z.enum(VALID_INTERESTS)).min(1).max(6).optional(),
    budgetAmount: z.number().positive().optional().nullable(),
    savingsGoal: z.number().positive().optional().nullable(),
    preferredBlock: z.string().max(50).optional().nullable(),
    notifyEvents: z.boolean().optional(),
    notifyBudgetAlerts: z.boolean().optional(),
    notifyMediaPosts: z.boolean().optional()
});
