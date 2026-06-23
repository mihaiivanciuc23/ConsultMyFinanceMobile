import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { Flame, Lightbulb } from 'lucide-react-native';
import { useApp } from '@/presentation/contexts/AppContext';
import { awardXp, XP_REWARDS, awardStreakBonus } from '@/domain/XpSystem';
import { checkAndAwardBadges } from '@/domain/BadgeSystem';

import { AIService, DailyStatus } from '@/data/AIService';

import { useGamification } from '@/presentation/contexts/GamificationContext';

export const DailyInsightCard: React.FC = () => {
    const { userData, updateUserData } = useApp();
    const { stats, addPoints, updateStreak, markTipAsRead } = useGamification();
    const [dailyStatus, setDailyStatus] = useState<DailyStatus | null>(null);
    const [loadingAI, setLoadingAI] = useState(false);
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    const today = new Date().toDateString();
    const hasReadTip = stats.lastTipReadDate === today;

    useEffect(() => {
        loadDailyStatus();
        awardDailyLoginXp();
        checkBadges();
    }, []);

    const loadDailyStatus = async () => {
        try {
            setLoadingAI(true);
            const status = await AIService.getDailyStatus();
            setDailyStatus(status);
        } catch (error) {
            console.error('Failed to load AI status');
        } finally {
            setLoadingAI(false);
        }
    };

    const awardDailyLoginXp = () => {
        if (userData.lastXpEarned !== today) {
            // Centralized award through GamificationContext
            addPoints(XP_REWARDS.DAILY_LOGIN);

            updateUserData({
                lastXpEarned: today
            });
        }
    };

    const checkBadges = () => {
        const newBadges = checkAndAwardBadges(userData);
        if (newBadges.length > 0) {
            const currentBadges = userData.badges || [];
            updateUserData({
                badges: [...currentBadges, ...newBadges]
            });
        }
    };

    const handleReadTip = () => {
        if (hasReadTip || !dailyStatus) return;

        const currentHour = new Date().getHours();
        const isEarlyBird = currentHour < 8;

        // Centralized award and persistence through GamificationContext
        markTipAsRead();

        const updates: any = {};

        // Track early bird reading
        if (isEarlyBird) {
            updates.lastTipReadBefore8am = today;
        }

        updateUserData(updates);
    };

    const streak = userData.streak || 0;

    return (
        <View style={styles.container}>
            {/* Streak Section */}
            <View style={styles.streakSection}>
                <View style={styles.streakIcon}>
                    <Flame size={32} color={streak > 0 ? colors.warning : colors.muted} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.streakLabel}>Streak-ul tău</Text>
                    <Text style={styles.streakValue}>{streak} {streak === 1 ? 'zi' : 'zile'} consecutiv{streak !== 1 ? 'e' : 'ă'}</Text>
                    <Text style={styles.streakDesc}>Continuă să intri zilnic pentru a-ți menține streak-ul!</Text>
                </View>
            </View>

            <View style={styles.divider} />

            {/* Daily Tip Section */}
            <TouchableOpacity
                style={styles.tipSection}
                onPress={handleReadTip}
                activeOpacity={0.8}
                disabled={loadingAI}
            >
                <View style={styles.tipHeader}>
                    <Lightbulb size={20} color={colors.primary} />
                    <Text style={styles.tipTitle}>
                        {dailyStatus?.topic || 'Sfatul zilei'}
                    </Text>
                    {!hasReadTip && dailyStatus && (
                        <View style={styles.newBadge}>
                            <Text style={styles.newBadgeText}>+{XP_REWARDS.READ_TIP} XP</Text>
                        </View>
                    )}
                </View>
                {loadingAI ? (
                    <Text style={[styles.tipText, { opacity: 0.5 }]}>Se generează viziunea AI...</Text>
                ) : (
                    <Text style={styles.tipText}>
                        {dailyStatus?.message || "Investește astăzi pentru a culege roadele mâine. Consistența este cheia succesului tău financiar."}
                    </Text>
                )}
            </TouchableOpacity>
        </View>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    container: {
        backgroundColor: colors.card,
        borderRadius: 20,
        padding: 20,
        borderWidth: 1,
        borderColor: colors.border,
        gap: 16
    },
    streakSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16
    },
    streakIcon: {
        width: 60,
        height: 60,
        backgroundColor: colors.warning + '15',
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center'
    },
    streakLabel: {
        fontSize: 12,
        color: colors.muted,
        fontWeight: '600',
        textTransform: 'uppercase',
        marginBottom: 4
    },
    streakValue: {
        fontSize: 24,
        fontWeight: '900',
        color: colors.text,
        marginBottom: 4
    },
    streakDesc: {
        fontSize: 12,
        color: colors.muted,
        lineHeight: 16
    },
    divider: {
        height: 1,
        backgroundColor: colors.border
    },
    tipSection: {
        gap: 12
    },
    tipHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    newBadge: {
        backgroundColor: colors.primary,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        marginLeft: 'auto'
    },
    newBadgeText: {
        fontSize: 10,
        fontWeight: '900',
        color: 'white'
    },
    tipTitle: {
        fontSize: 14,
        fontWeight: '800',
        color: colors.text,
        textTransform: 'uppercase'
    },
    tipText: {
        fontSize: 15,
        color: colors.text,
        lineHeight: 22,
        fontWeight: '500'
    }
});
