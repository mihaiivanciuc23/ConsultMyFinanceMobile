import { UserData } from './index';

export interface MysteryReward {
    id: string;
    type: 'points' | 'streak_freeze' | 'xp_multiplier' | 'virtual_savings';
    value: number;
    rarity: 'common' | 'rare' | 'legendary';
    displayText: string;
    emoji: string;
}

export const MYSTERY_REWARDS: MysteryReward[] = [
    // Common rewards (60% chance)
    { id: 'xp_50', type: 'points', value: 50, rarity: 'common', displayText: '+50 XP Bonus', emoji: '⭐' },
    { id: 'xp_75', type: 'points', value: 75, rarity: 'common', displayText: '+75 XP Bonus', emoji: '⭐' },
    { id: 'xp_100', type: 'points', value: 100, rarity: 'common', displayText: '+100 XP Bonus', emoji: '✨' },
    { id: 'savings_10', type: 'virtual_savings', value: 10, rarity: 'common', displayText: '+10 RON Virtual Savings', emoji: '💰' },

    // Rare rewards (30% chance)
    { id: 'xp_200', type: 'points', value: 200, rarity: 'rare', displayText: '+200 XP Mega Bonus', emoji: '🌟' },
    { id: 'freeze_1', type: 'streak_freeze', value: 1, rarity: 'rare', displayText: '+1 Streak Freeze', emoji: '🛡️' },
    { id: 'savings_25', type: 'virtual_savings', value: 25, rarity: 'rare', displayText: '+25 RON Virtual Savings', emoji: '💎' },

    // Legendary rewards (10% chance)
    { id: 'xp_500', type: 'points', value: 500, rarity: 'legendary', displayText: '+500 XP LEGENDARY!', emoji: '👑' },
    { id: 'freeze_2', type: 'streak_freeze', value: 2, rarity: 'legendary', displayText: '+2 Streak Freezes', emoji: '🔰' },
    { id: 'xp_multiplier', type: 'xp_multiplier', value: 2, rarity: 'legendary', displayText: '2x XP pentru 24h', emoji: '🚀' },
];

export function isMysteryBoxAvailable(userData: UserData): boolean {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const streak = userData.streak || 0;
    const lastOpened = userData.lastMysteryBoxOpened;

    // Must be Sunday (0) and have 7+ day streak
    if (dayOfWeek !== 0 || streak < 7) {
        return false;
    }

    // Check if already opened this week
    if (lastOpened) {
        const lastOpenedDate = new Date(lastOpened);
        const diffDays = Math.floor((today.getTime() - lastOpenedDate.getTime()) / (1000 * 60 * 60 * 24));
        return diffDays >= 7; // At least 7 days since last open
    }

    return true;
}

export function selectRandomReward(): MysteryReward {
    const random = Math.random() * 100;

    let rewardPool: MysteryReward[];

    if (random < 10) {
        // 10% legendary
        rewardPool = MYSTERY_REWARDS.filter(r => r.rarity === 'legendary');
    } else if (random < 40) {
        // 30% rare
        rewardPool = MYSTERY_REWARDS.filter(r => r.rarity === 'rare');
    } else {
        // 60% common
        rewardPool = MYSTERY_REWARDS.filter(r => r.rarity === 'common');
    }

    return rewardPool[Math.floor(Math.random() * rewardPool.length)];
}

export function applyReward(userData: UserData, reward: MysteryReward): Partial<UserData> {
    const updates: Partial<UserData> = {
        lastMysteryBoxOpened: new Date().toISOString(),
    };

    switch (reward.type) {
        case 'points':
            updates.points = (userData.points || 0) + reward.value;
            break;
        case 'streak_freeze':
            updates.streakFreezes = (userData.streakFreezes || 0) + reward.value;
            break;
        case 'virtual_savings':
            updates.virtualSavings = (userData.virtualSavings || 0) + reward.value;
            break;
        case 'xp_multiplier':
            // This would need additional tracking for  expiry
            // For now, just give bonus XP
            updates.points = (userData.points || 0) + 200;
            break;
    }

    return updates;
}
