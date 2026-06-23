export interface UserData {
    consimtamantGDPR: {
        gdpr: boolean;
        terms: boolean;
        marketing: boolean;
    };
    obiectivSelectat: string | null;
    dateCalculator: any;
    rezultateCalcule: any;
    dateContact: {
        nume: string;
        email: string;
        telefon: string;
    } | null;
    nume?: string;
    email?: string;
    phoneNumber?: string;
    oras?: string;
    isConsultant?: boolean;
    careerInterests?: boolean;
    tema: string;
    varsta?: number; // Added for pension calculation
    lastLoginDate?: string;
    streak?: number;
    // Gamification properties
    points?: number;
    level?: number;
    badges?: string[];
    streakFreezes?: number;
    virtualSavings?: number;
    lastXpEarned?: string;
    referralCount?: number;
    lastTipReadDate?: string;
    calculatorsUsedToday?: string[];
    futurePrediction?: {
        targetAmount: number;
        yearsToTarget: number;
        confidenceLevel: number;
    };
    // Mystery Box
    lastMysteryBoxOpened?: string;
    mysteryBoxAvailable?: boolean;
    // Resets
    lastDailyReset?: string;
    lastWeeklyReset?: string;
    // Duels
    activeDuels?: {
        duelId: string;
        opponentName: string;
        startDate: string;
        endDate: string;
        myVirtualSavings: number;
        opponentVirtualSavings: number;
        status: 'active' | 'won' | 'lost' | 'tied';
    }[];
}

export interface NewsArticle {
    id: string;
    title: string;
    summary: string;
    content: string;
    category: 'market' | 'currency' | 'inflation' | 'banking' | 'investment' | 'legislation';
    impact: 'positive' | 'negative' | 'neutral';
    personalizedInsight: string;
    actionableAdvice: string;
    source: string;
    url?: string;
    publishedAt: string;
    readTime: number;
    isBookmarked: boolean;
}

export interface MarketData {
    eurRon: { value: number; change: number; trend: 'up' | 'down' };
    usdRon: { value: number; change: number; trend: 'up' | 'down' };
    inflation: { value: number; change: number; trend: 'up' | 'down' };
    robor: { value: number; change: number; trend: 'up' | 'down' };
    ircc: { value: number; change: number; trend: 'up' | 'down' };
}

export interface UserProfile {
    age: number;
    income: number;
    goals: string[];
    riskProfile: 'conservative' | 'moderate' | 'aggressive';
}

export interface Message {
    id: string;
    senderId: string;
    text: string;
    type?: 'text' | 'duel_invite';
    duelId?: string;
    timestamp: any;
}

export interface ChatRoom {
    id: string;
    participants: string[];
    lastMessage?: string;
    lastMessageTimestamp?: any;
}
