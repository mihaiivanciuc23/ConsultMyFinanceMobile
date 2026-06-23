import { UserData } from './index';

/**
 * XP System for Gamification
 * Manages experience points and level progression
 */

export const XP_REWARDS = {
    DAILY_LOGIN: 10,
    READ_TIP: 5,
    USE_CALCULATOR: 15,
    VIRTUAL_ROUNDING: 3,
    COMPLETE_PROFILE: 50,
    STREAK_7_BONUS: 100,
    STREAK_30_BONUS: 500,
    STREAK_100_BONUS: 2000,
    REFERRAL_SIGNUP: 40,
};

export const STREAK_FREEZE_COST = 500; // XP cost

export function calculateLevel(points: number): number {
    return Math.floor(Math.sqrt(points / 100));
}

export function getXpForNextLevel(currentLevel: number): number {
    const nextLevel = currentLevel + 1;
    return (nextLevel * nextLevel) * 100;
}

export function canAwardXp(userData: UserData, actionType: keyof typeof XP_REWARDS): boolean {
    const today = new Date().toDateString();

    // Daily login XP - only once per day
    if (actionType === 'DAILY_LOGIN') {
        return userData.lastXpEarned !== today;
    }

    // Tip reading - only once per day
    if (actionType === 'READ_TIP') {
        return userData.lastXpEarned !== today;
    }

    // Calculator usage - once per calculator per day
    if (actionType === 'USE_CALCULATOR') {
        return true; // Handled separately with calculatorsUsedToday array
    }

    // Virtual rounding - unlimited
    if (actionType === 'VIRTUAL_ROUNDING') {
        return true;
    }

    return true;
}

export function awardXp(
    userData: UserData,
    amount: number,
    updateLastEarned: boolean = true
): Partial<UserData> {
    const currentPoints = userData.points || 0;
    const newPoints = currentPoints + amount;
    const newLevel = calculateLevel(newPoints);

    const updates: Partial<UserData> = {
        points: newPoints,
        level: newLevel,
    };

    if (updateLastEarned) {
        updates.lastXpEarned = new Date().toDateString();
    }

    return updates;
}

export function awardStreakBonus(userData: UserData): Partial<UserData> | null {
    const streak = userData.streak || 0;

    if (streak === 7 || streak === 30 || streak === 100) {
        const bonusAmount = streak === 7 ? XP_REWARDS.STREAK_7_BONUS :
            streak === 30 ? XP_REWARDS.STREAK_30_BONUS :
                XP_REWARDS.STREAK_100_BONUS;

        return awardXp(userData, bonusAmount, false);
    }

    return null;
}
