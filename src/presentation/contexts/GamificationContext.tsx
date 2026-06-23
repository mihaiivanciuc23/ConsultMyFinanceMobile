import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

interface UserStats {
    points: number;
    streak: number;
    level: string;
    badges: string[];
    lastCheckIn: string | null;
    lastWeeklyReset?: string;
    completedChallenges: number[];
    lastTipReadDate: string | null;
    lastDailyReset: string | null;
}

interface GamificationContextType {
    stats: UserStats;
    addPoints: (points: number) => void;
    updateStreak: () => void;
    completeChallenge: (challengeId: number, points: number) => void;
    unlockBadge: (badge: string) => void;
    resetStats: () => void;
    markTipAsRead: () => void;
    activeDuels: Duel[];
    isInitialized: boolean;
}

const LEVELS = [
    { name: 'Începător', points: 0 },
    { name: 'Economistul', points: 100 },
    { name: 'Planificatorul', points: 300 },
    { name: 'Investitorul', points: 600 },
    { name: 'Expert Financiar', points: 1000 },
];

const defaultStats: UserStats = {
    points: 0,
    streak: 0,
    level: 'Începător',
    badges: [],
    lastCheckIn: null,
    completedChallenges: [],
    lastTipReadDate: null,
    lastDailyReset: null,
};

const GamificationContext = createContext<GamificationContextType>({
    stats: defaultStats,
    addPoints: () => { },
    updateStreak: () => { },
    completeChallenge: () => { },
    unlockBadge: () => { },
    resetStats: () => { },
    markTipAsRead: () => { },
    activeDuels: [],
    isInitialized: false
});

import { DuelService, Duel } from '@/domain/DuelService';
import { auth, db } from '@/data/firebaseConfig';
import { useApp } from './AppContext';

export const GamificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [stats, setStats] = useState<UserStats>(defaultStats);
    const [isInitialized, setIsInitialized] = useState(false);
    const [activeDuels, setActiveDuels] = useState<Duel[]>([]);
    const { userData, updateUserData } = useApp();

    useEffect(() => {
        const unsubscribe = DuelService.subscribeToUserDuels((duels) => {
            setActiveDuels(duels);
        });
        return () => unsubscribe();
    }, []);

    const updateResets = (currentStats: UserStats): UserStats => {
        const now = new Date();
        const today = now.toDateString();

        // --- Daily Challenge Reset ---
        let updatedStats = { ...currentStats };
        if (currentStats.lastDailyReset !== today) {
            updatedStats.completedChallenges = [];
            updatedStats.lastDailyReset = today;
            console.log('Daily reset triggered: challenges cleared');
        }

        // --- Weekly Reset (Monday) ---
        // Find the most recent Monday
        const dayOfWeek = now.getDay(); // 0 (Sun) - 6 (Sat)
        const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
        const lastMonday = new Date(now);
        lastMonday.setDate(now.getDate() - diffToMonday);
        lastMonday.setHours(0, 0, 0, 0);

        const lastResetDate = currentStats.lastWeeklyReset ? new Date(currentStats.lastWeeklyReset) : new Date(0);

        if (now.getTime() >= lastMonday.getTime() && lastResetDate.getTime() < lastMonday.getTime()) {
            // It's a new week (Monday 00:00 has passed since last reset)
            // Reset weekly leaderboard stats here if they were separate.
            // For now, we'll just track the reset date.
            updatedStats.lastWeeklyReset = today;
            // Optionally: console.log('Weekly reset triggered');
        }

        return updatedStats;
    };

    const loadStats = async () => {
        try {
            const user = auth.currentUser;
            let firestoreStats: any = null;

            if (user) {
                const userDoc = await getDoc(doc(db, 'users', user.uid));
                if (userDoc.exists()) {
                    firestoreStats = userDoc.data();
                }
            }

            const jsonValue = await AsyncStorage.getItem('@gamification_stats');
            let localStats = jsonValue != null ? JSON.parse(jsonValue) : defaultStats;

            // Merge Logic: Firestore wins for critical progress (points, challenges, streak)
            const finalStats = {
                ...localStats,
                points: firestoreStats?.points ?? localStats.points,
                completedChallenges: firestoreStats?.completedChallenges ?? localStats.completedChallenges,
                streak: firestoreStats?.streak ?? localStats.streak,
                lastCheckIn: firestoreStats?.lastCheckIn ?? localStats.lastCheckIn,
                badges: firestoreStats?.badges ?? localStats.badges,
                level: firestoreStats?.level ?? localStats.level,
                lastTipReadDate: firestoreStats?.lastTipReadDate ?? localStats.lastTipReadDate,
                lastDailyReset: firestoreStats?.lastDailyReset ?? localStats.lastDailyReset,
            };

            const synchronisedStats = updateResets(finalStats);
            setStats(synchronisedStats);
            setIsInitialized(true);
        } catch (e) {
            console.error('Failed to load stats', e);
            setIsInitialized(true); // Ensure app isn't blocked even on error
        }
    };

    const saveStats = async (newStats: UserStats) => {
        if (!isInitialized) return;

        try {
            // Save to Local Storage
            await AsyncStorage.setItem('@gamification_stats', JSON.stringify(newStats));

            // Save to Firestore if logged in
            const user = auth.currentUser;
            if (user) {
                const userRef = doc(db, 'users', user.uid);
                await updateDoc(userRef, {
                    points: newStats.points,
                    completedChallenges: newStats.completedChallenges,
                    streak: newStats.streak,
                    lastCheckIn: newStats.lastCheckIn,
                    badges: newStats.badges,
                    level: newStats.level,
                    lastTipReadDate: newStats.lastTipReadDate,
                    lastDailyReset: newStats.lastDailyReset,
                });
            }
        } catch (e) {
            console.error('Failed to save stats', e);
        }
    };

    useEffect(() => {
        loadStats();
    }, []);

    useEffect(() => {
        saveStats(stats);
    }, [stats]);

    // Safe synchronization with AppContext
    useEffect(() => {
        if (isInitialized) {
            updateUserData({
                points: stats.points,
                streak: stats.streak,
                lastTipReadDate: stats.lastTipReadDate || ''
            });
        }
    }, [stats.points, stats.streak, stats.lastTipReadDate, isInitialized]);

    // Safe level-up check
    useEffect(() => {
        if (isInitialized) {
            const newLevel = LEVELS.slice().reverse().find((l: { points: number; name: string }) => stats.points >= l.points);
            if (newLevel && newLevel.name !== stats.level) {
                setStats((prev: UserStats) => ({ ...prev, level: newLevel.name }));
            }
        }
    }, [stats.points, isInitialized]);


    const addPoints = (amount: number) => {
        setStats((prev: UserStats) => ({
            ...prev,
            points: prev.points + amount
        }));
    };

    const updateStreak = () => {
        const today = new Date().toDateString();
        // Check if already checked in today
        if (stats.lastCheckIn === today) return;

        setStats((prev: UserStats) => {
            let newStreak = 1;

            if (prev.lastCheckIn) {
                const lastDate = new Date(prev.lastCheckIn);
                const todayDate = new Date(today);

                // Clear time parts for accurate day comparison
                lastDate.setHours(12, 0, 0, 0);
                todayDate.setHours(12, 0, 0, 0);

                const diffTime = todayDate.getTime() - lastDate.getTime();
                const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

                if (diffDays === 1) { // Exactly one day apart
                    newStreak = prev.streak + 1;
                } else if (diffDays <= 0) { // Same day, shouldn't happen due to guard above
                    newStreak = prev.streak;
                } else { // 2+ days or clock went back, streak broken
                    newStreak = 1;
                }
            }

            return {
                ...prev,
                lastCheckIn: today,
                streak: newStreak
            };
        });
    };

    const completeChallenge = (id: number, points: number) => {
        if (stats.completedChallenges.includes(id)) return;
        setStats((prev: UserStats) => ({
            ...prev,
            completedChallenges: [...prev.completedChallenges, id]
        }));
        addPoints(points);
    };

    // Actualizăm scorul în duelurile active la fiecare schimbare de virtualSavings
    useEffect(() => {
        if (isInitialized && activeDuels.length > 0) {
            const currentSavings = userData.virtualSavings || 0;
            activeDuels.forEach(duel => {
                if (duel.id && duel.status === 'active') {
                    const isChallenger = duel.challengerId === auth.currentUser?.uid;
                    DuelService.updateScore(duel.id, isChallenger, currentSavings);
                }
            });
        }
    }, [userData.virtualSavings, activeDuels.length, isInitialized]);

    // Verificăm dacă vreun duel s-a terminat și acordăm bonusul de 80 XP
    useEffect(() => {
        if (isInitialized && activeDuels.length > 0) {
            const now = new Date();
            activeDuels.forEach(async (duel) => {
                if (duel.id && duel.status === 'active' && duel.endTime) {
                    const endTime = duel.endTime.toDate();
                    if (now >= endTime) {
                        // Duel expired, determine winner
                        const isChallenger = duel.challengerId === auth.currentUser?.uid;
                        const myScore = isChallenger ? duel.challengerScore : duel.opponentScore;
                        const opponentScore = isChallenger ? duel.opponentScore : duel.challengerScore;

                        let winnerId = null;
                        if (myScore > opponentScore) winnerId = auth.currentUser?.uid;
                        else if (opponentScore > myScore) winnerId = isChallenger ? duel.opponentId : duel.challengerId;

                        await updateDoc(doc(db, 'duels', duel.id), {
                            status: 'completed',
                            winnerId: winnerId
                        });

                        if (winnerId === auth.currentUser?.uid) {
                            addPoints(80); // Câștigătorul primește 80 XP
                        }
                    }
                }
            });
        }
    }, [activeDuels, isInitialized]);

    const unlockBadge = (badge: string) => {
        if (!stats.badges.includes(badge)) {
            setStats((prev: UserStats) => ({ ...prev, badges: [...prev.badges, badge] }));
        }
    };

    const resetStats = () => {
        setStats(defaultStats);
        AsyncStorage.removeItem('@gamification_stats');
    };

    const markTipAsRead = () => {
        const today = new Date().toDateString();
        if (stats.lastTipReadDate === today) return;

        setStats((prev: UserStats) => ({
            ...prev,
            lastTipReadDate: today
        }));

        // Award points and update streak
        addPoints(5); // READ_TIP amount
        updateStreak();
    };

    return (
        <GamificationContext.Provider value={{ stats, addPoints, updateStreak, completeChallenge, unlockBadge, resetStats, markTipAsRead, activeDuels, isInitialized }}>
            {children}
        </GamificationContext.Provider>
    );
};

export const useGamification = () => useContext(GamificationContext);
