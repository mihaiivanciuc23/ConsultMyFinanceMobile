import { UserData } from './index';

export interface Badge {
    id: string;
    name: string;
    description: string;
    icon: string;
    checkCondition: (userData: UserData) => boolean;
    category: 'streak' | 'social' | 'calculator' | 'savings' | 'time';
}

export const BADGES: Badge[] = [
    // Streak badges
    {
        id: 'streak_7',
        name: 'Maratonist Financiar',
        description: 'Intră 7 zile consecutive în aplicație',
        icon: '🏃',
        category: 'streak',
        checkCondition: (userData) => (userData.streak || 0) >= 7,
    },
    {
        id: 'streak_30',
        name: 'Campion de Consistență',
        description: 'Intră 30 de zile consecutive în aplicație',
        icon: '🏆',
        category: 'streak',
        checkCondition: (userData) => (userData.streak || 0) >= 30,
    },
    {
        id: 'streak_100',
        name: 'Legendă Financiară',
        description: 'Intră 100 de zile consecutive în aplicație',
        icon: '👑',
        category: 'streak',
        checkCondition: (userData) => (userData.streak || 0) >= 100,
    },

    // Time-based badges
    {
        id: 'early_bird',
        name: 'Bufnița Financiară',
        description: 'Citește sfatul zilei înainte de ora 08:00, 7 zile',
        icon: '🦉',
        category: 'time',
        checkCondition: (userData) => {
            // This will be tracked separately
            return userData.badges?.includes('early_bird') || false;
        },
    },

    // Calculator badges
    {
        id: 'calculator_master',
        name: 'Expert Calcule',
        description: 'Folosește toate cele 4 calculatoare',
        icon: '🧮',
        category: 'calculator',
        checkCondition: (userData) => {
            const used = userData.calculatorsUsedToday || [];
            return used.length >= 4;
        },
    },

    // Virtual savings badges
    {
        id: 'virtual_saver_100',
        name: 'Economisitor Virtual Bronz',
        description: 'Acumulează 100 RON prin rotunjire virtuală',
        icon: '🥉',
        category: 'savings',
        checkCondition: (userData) => (userData.virtualSavings || 0) >= 100,
    },
    {
        id: 'virtual_saver_500',
        name: 'Economisitor Virtual Argint',
        description: 'Acumulează 500 RON prin rotunjire virtuală',
        icon: '🥈',
        category: 'savings',
        checkCondition: (userData) => (userData.virtualSavings || 0) >= 500,
    },
    {
        id: 'virtual_saver_1000',
        name: 'Economisitor Virtual Aur',
        description: 'Acumulează 1000 RON prin rotunjire virtuală',
        icon: '🥇',
        category: 'savings',
        checkCondition: (userData) => (userData.virtualSavings || 0) >= 1000,
    },

    // Level badges
    {
        id: 'level_5',
        name: 'Începător Avansat',
        description: 'Atinge nivelul 5',
        icon: '⭐',
        category: 'streak',
        checkCondition: (userData) => (userData.level || 0) >= 5,
    },
    {
        id: 'level_10',
        name: 'Expert Financiar',
        description: 'Atinge nivelul 10',
        icon: '🌟',
        category: 'streak',
        checkCondition: (userData) => (userData.level || 0) >= 10,
    },
    {
        id: 'consultant_verified',
        name: 'Consultant GoalFlow',
        description: 'Membru oficial al echipei de consultanți financiari',
        icon: '💼',
        category: 'social',
        checkCondition: (userData) => !!userData.isConsultant,
    },
];

export function checkAndAwardBadges(userData: UserData): string[] {
    const currentBadges = userData.badges || [];
    const newBadges: string[] = [];

    for (const badge of BADGES) {
        // Skip if already earned
        if (currentBadges.includes(badge.id)) {
            continue;
        }

        // Check if condition is met
        if (badge.checkCondition(userData)) {
            newBadges.push(badge.id);
        }
    }

    return newBadges;
}

export function getBadgeById(badgeId: string): Badge | undefined {
    return BADGES.find(b => b.id === badgeId);
}

export function getUserBadges(userData: UserData): Badge[] {
    const badgeIds = userData.badges || [];
    return badgeIds.map(id => getBadgeById(id)).filter(b => b !== undefined) as Badge[];
}
