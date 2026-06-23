import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { Shield, Zap } from 'lucide-react-native';
import { useApp } from '@/presentation/contexts/AppContext';
import { STREAK_FREEZE_COST } from '@/domain/XpSystem';

export const StreakProtectionCard: React.FC = () => {
    const { userData, updateUserData } = useApp();
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    const streak = userData.streak || 0;
    const xp = userData.points || 0;
    const freezes = userData.streakFreezes || 0;

    // Only show if streak > 7 days
    if (streak < 7) return null;

    const canAfford = xp >= STREAK_FREEZE_COST;

    const handlePurchase = () => {
        if (!canAfford) return;

        updateUserData({
            points: xp - 50,
            streakFreezes: freezes + 1
        });
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.iconContainer}>
                    <Shield size={24} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.title}>Protecție Streak</Text>
                    <Text style={styles.subtitle}>
                        Ai {freezes} {freezes === 1 ? 'protecție' : 'protecții'} disponibil{freezes !== 1 ? 'e' : 'ă'}
                    </Text>
                </View>
            </View>

            <View style={styles.infoBox}>
                <Text style={styles.infoText}>
                    💡 Ai un streak de {streak} zile! Cumpără o protecție pentru a-ți salva streak-ul dacă uiți să intri o zi.
                </Text>
            </View>

            <View style={styles.benefitsBox}>
                <Text style={styles.benefitItem}>✅ Salvează automat streak-ul dacă lipsești o zi</Text>
                <Text style={styles.benefitItem}>✅ Folosire automată când ai nevoie</Text>
                <Text style={styles.benefitItem}>✅ Poți cumpăra nelimitat</Text>
            </View>

            <TouchableOpacity
                style={[styles.button, !canAfford && styles.buttonDisabled]}
                onPress={handlePurchase}
                disabled={!canAfford}
            >
                <Zap size={20} color="white" />
                <Text style={styles.buttonText}>
                    Cumpără Protecție ({STREAK_FREEZE_COST} XP)
                </Text>
            </TouchableOpacity>

            {!canAfford && (
                <Text style={styles.insufficientText}>
                    Mai ai nevoie de {STREAK_FREEZE_COST - xp} XP
                </Text>
            )}
        </View>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    container: {
        backgroundColor: colors.card,
        borderRadius: 20,
        padding: 20,
        borderWidth: 1,
        borderColor: colors.primary,
        gap: 16
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },
    iconContainer: {
        width: 48,
        height: 48,
        backgroundColor: colors.primary + '15',
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center'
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
    infoBox: {
        backgroundColor: colors.primary + '10',
        padding: 12,
        borderRadius: 12
    },
    infoText: {
        fontSize: 13,
        color: colors.text,
        lineHeight: 20
    },
    benefitsBox: {
        gap: 8
    },
    benefitItem: {
        fontSize: 13,
        color: colors.text,
        lineHeight: 20
    },
    button: {
        backgroundColor: colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        gap: 8
    },
    buttonDisabled: {
        opacity: 0.5
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700'
    },
    insufficientText: {
        fontSize: 12,
        color: colors.error,
        textAlign: 'center',
        fontWeight: '600'
    }
});
