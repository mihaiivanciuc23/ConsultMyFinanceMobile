import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { Gift, Lock, Sparkles } from 'lucide-react-native';
import { useApp } from '@/presentation/contexts/AppContext';
import { isMysteryBoxAvailable, selectRandomReward, applyReward, MysteryReward } from '@/domain/MysteryBoxSystem';
import { playMysteryBoxFeedback } from '@/domain/FeedbackService';
import { checkAndAwardBadges } from '@/domain/BadgeSystem';

export const MysteryBoxCard: React.FC = () => {
    const { userData, updateUserData } = useApp();
    const [isOpening, setIsOpening] = useState(false);
    const [reward, setReward] = useState<MysteryReward | null>(null);
    const [scaleAnim] = useState(new Animated.Value(1));
    const [rotateAnim] = useState(new Animated.Value(0));
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    const available = isMysteryBoxAvailable(userData);
    const streak = userData.streak || 0;

    // Don't show if not available and not Sunday
    const today = new Date().getDay();
    if (!available && today !== 0 && streak < 7) {
        return null; // Hide completely if user doesn't qualify
    }

    useEffect(() => {
        if (available) {
            // Pulse animation for available box
            Animated.loop(
                Animated.sequence([
                    Animated.timing(scaleAnim, {
                        toValue: 1.05,
                        duration: 1000,
                        useNativeDriver: true
                    }),
                    Animated.timing(scaleAnim, {
                        toValue: 1,
                        duration: 1000,
                        useNativeDriver: true
                    })
                ])
            ).start();
        }
    }, [available]);

    const handleOpenBox = async () => {
        if (!available || isOpening) return;

        setIsOpening(true);

        // Play haptic feedback
        await playMysteryBoxFeedback();

        // Opening animation
        Animated.sequence([
            Animated.timing(rotateAnim, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true
            }),
            Animated.timing(scaleAnim, {
                toValue: 1.2,
                duration: 200,
                useNativeDriver: true
            }),
            Animated.timing(scaleAnim, {
                toValue: 1,
                duration: 200,
                useNativeDriver: true
            })
        ]).start();

        // Select reward after animation
        setTimeout(() => {
            const selectedReward = selectRandomReward();
            setReward(selectedReward);

            // Apply reward
            const rewardUpdate = applyReward(userData, selectedReward);

            // Check for new badges
            const newBadges = checkAndAwardBadges({ ...userData, ...rewardUpdate });
            if (newBadges.length > 0) {
                const currentBadges = userData.badges || [];
                rewardUpdate.badges = [...currentBadges, ...newBadges];
            }

            updateUserData(rewardUpdate);
        }, 800);
    };

    const getDaysUntilSunday = () => {
        const today = new Date().getDay();
        return today === 0 ? 0 : 7 - today;
    };

    const rotate = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg']
    });

    const getRarityColor = (rarity: string): string => {
        switch (rarity) {
            case 'common': return '#94a3b8';
            case 'rare': return '#3b82f6';
            case 'legendary': return '#f59e0b';
            default: return colors.text;
        }
    }

    if (reward) {
        // Reward reveal view
        return (
            <View style={styles.container}>
                <View style={styles.rewardReveal}>
                    <Text style={styles.rewardEmoji}>{reward.emoji}</Text>
                    <Text style={styles.rewardTitle}>Felicitări!</Text>
                    <Text style={styles.rewardText}>{reward.displayText}</Text>
                    <View style={[styles.rarityBadge, { backgroundColor: getRarityColor(reward.rarity) + '20' }]}>
                        <Text style={[styles.rarityText, { color: getRarityColor(reward.rarity) }]}>
                            {reward.rarity.toUpperCase()}
                        </Text>
                    </View>
                    <TouchableOpacity
                        style={styles.closeButton}
                        onPress={() => setReward(null)}
                    >
                        <Text style={styles.closeButtonText}>Continuă</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Sparkles size={24} color={colors.warning} />
                <View style={{ flex: 1 }}>
                    <Text style={styles.title}>Mystery Box Săptămânal</Text>
                    <Text style={styles.subtitle}>
                        {available ? 'DISPONIBIL ACUM!' : streak >= 7 ? `${getDaysUntilSunday()} zile până duminică` : `Ai nevoie de streak de 7 zile`}
                    </Text>
                </View>
                {!available && <Lock size={20} color={colors.muted} />}
            </View>

            <TouchableOpacity
                style={[styles.boxContainer, !available && styles.boxLocked]}
                onPress={handleOpenBox}
                disabled={!available || isOpening}
                activeOpacity={0.9}
            >
                <Animated.View style={{ transform: [{ scale: scaleAnim }, { rotate }] }}>
                    <Gift size={80} color={available ? colors.warning : colors.muted} />
                </Animated.View>

                <Text style={[styles.boxText, !available && styles.boxTextLocked]}>
                    {available ? 'Apasă pentru a deschide!' : 'Mai intâi, menține streak-ul de 7 zile!'}
                </Text>
            </TouchableOpacity>

            <View style={styles.rewardsPreview}>
                <Text style={styles.previewLabel}>Posibile recompense:</Text>
                <Text style={styles.previewText}>✨ XP Bonus (50-500)</Text>
                <Text style={styles.previewText}>🛡️ Streak Freeze</Text>
                <Text style={styles.previewText}>💰 Virtual Savings</Text>
                <Text style={styles.previewText}>🚀 2x XP Multiplier (Rar!)</Text>
            </View>
        </View >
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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },
    title: {
        fontSize: 16,
        fontWeight: '800',
        color: colors.text
    },
    subtitle: {
        fontSize: 12,
        color: colors.muted,
        fontWeight: '600'
    },
    boxContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
        backgroundColor: colors.background,
        borderRadius: 16,
        gap: 16,
        borderWidth: 2,
        borderColor: colors.warning,
        borderStyle: 'dashed'
    },
    boxLocked: {
        borderColor: colors.muted,
        opacity: 0.5
    },
    boxText: {
        fontSize: 14,
        fontWeight: '700',
        color: colors.text,
        textAlign: 'center'
    },
    boxTextLocked: {
        color: colors.muted
    },
    rewardsPreview: {
        backgroundColor: colors.background,
        padding: 12,
        borderRadius: 12,
        gap: 6
    },
    previewLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 4
    },
    previewText: {
        fontSize: 12,
        color: colors.muted
    },
    rewardReveal: {
        alignItems: 'center',
        padding: 20,
        gap: 16
    },
    rewardEmoji: {
        fontSize: 80
    },
    rewardTitle: {
        fontSize: 24,
        fontWeight: '900',
        color: colors.text
    },
    rewardText: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.primary,
        textAlign: 'center'
    },
    rarityBadge: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 12
    },
    rarityText: {
        fontSize: 12,
        fontWeight: '900'
    },
    closeButton: {
        backgroundColor: colors.primary,
        paddingHorizontal: 32,
        paddingVertical: 16,
        borderRadius: 12,
        marginTop: 8
    },
    closeButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700'
    }
});
