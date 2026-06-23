import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { Swords, Trophy, Timer, UserPlus } from 'lucide-react-native';
import { useApp } from '@/presentation/contexts/AppContext';
import { useGamification } from '@/presentation/contexts/GamificationContext';
import { useRouter } from 'expo-router';
import { auth } from '@/data/firebaseConfig';

export const DuelChallengeCard: React.FC = () => {
    const { userData, updateUserData } = useApp();
    const { activeDuels } = useGamification();
    const router = useRouter();

    const activeDuel = activeDuels[0];
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    if (!activeDuel || activeDuel.status !== 'active') {
        // No duel, show invite button
        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <Swords size={24} color={colors.error} />
                    <View style={{ flex: 1 }}>
                        <Text style={styles.title}>Duel cu un Prieten</Text>
                        <Text style={styles.subtitle}>Provocă-ți prietenii la economisire!</Text>
                    </View>
                </View>

                <View style={styles.infoBox}>
                    <Text style={styles.infoText}>
                        🎯 Cine economisește mai mult în 24 de ore câștigă 80 XP!
                    </Text>
                </View>

                <TouchableOpacity
                    style={styles.startButton}
                    onPress={() => router.push('/social')}
                >
                    <UserPlus size={20} color="white" />
                    <Text style={styles.startButtonText}>Alege un Adversar</Text>
                </TouchableOpacity>
            </View>
        );
    }

    // Active duel view
    const getHoursRemaining = () => {
        if (!activeDuel.endTime) return 0;
        const now = new Date();
        const end = activeDuel.endTime.toDate();
        const diff = end.getTime() - now.getTime();
        return Math.max(0, Math.ceil(diff / (1000 * 60 * 60)));
    };

    const hours = getHoursRemaining();
    const isChallenger = activeDuel.challengerId === auth.currentUser?.uid;
    const myScore = isChallenger ? activeDuel.challengerScore : activeDuel.opponentScore;
    const opponentScore = isChallenger ? activeDuel.opponentScore : activeDuel.challengerScore;
    const opponentName = isChallenger ? activeDuel.opponentName : activeDuel.challengerName;

    const total = myScore + opponentScore + 1;
    const myProgress = (myScore / total) * 100;
    const opponentProgress = (opponentScore / total) * 100;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Swords size={24} color={colors.error} />
                <View style={{ flex: 1 }}>
                    <Text style={styles.title}>Duel Activ (Prieten)</Text>
                    <View style={styles.timerRow}>
                        <Timer size={14} color={colors.muted} />
                        <Text style={styles.subtitle}>{hours} {hours === 1 ? 'oră rămasă' : 'ore rămase'}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.vsSection}>
                <View style={styles.playerCard}>
                    <Text style={styles.playerName}>Tu</Text>
                    <Text style={styles.playerScore}>{myScore.toFixed(0)} RON</Text>
                    <View style={styles.progressBar}>
                        <View style={[styles.progressFill, { width: `${myProgress}%`, backgroundColor: colors.primary }]} />
                    </View>
                </View>

                <Text style={styles.vsText}>VS</Text>

                <View style={styles.playerCard}>
                    <Text style={styles.playerName}>{opponentName}</Text>
                    <Text style={styles.playerScore}>{opponentScore.toFixed(0)} RON</Text>
                    <View style={styles.progressBar}>
                        <View style={[styles.progressFill, { width: `${opponentProgress}%`, backgroundColor: colors.error }]} />
                    </View>
                </View>
            </View>

            <View style={styles.tipBox}>
                <Text style={styles.tipText}>
                    🏆 Câștigătorul primește 80 XP la final!
                </Text>
            </View>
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
    timerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4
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
    startButton: {
        backgroundColor: colors.error,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        gap: 8
    },
    startButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700'
    },
    vsSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },
    playerCard: {
        flex: 1,
        backgroundColor: colors.background,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        gap: 8
    },
    playerName: {
        fontSize: 13,
        fontWeight: '800',
        color: colors.text
    },
    playerScore: {
        fontSize: 20,
        fontWeight: '900',
        color: colors.primary
    },
    progressBar: {
        width: '100%',
        height: 6,
        backgroundColor: colors.border,
        borderRadius: 3,
        overflow: 'hidden'
    },
    progressFill: {
        height: '100%',
        borderRadius: 3
    },
    vsText: {
        fontSize: 16,
        fontWeight: '900',
        color: colors.muted
    },
    tipBox: {
        backgroundColor: colors.success + '10',
        padding: 12,
        borderRadius: 12
    },
    tipText: {
        fontSize: 12,
        color: colors.text,
        textAlign: 'center'
    },
    resultCard: {
        alignItems: 'center',
        padding: 20,
        gap: 16
    },
    resultEmoji: {
        fontSize: 60
    },
    resultTitle: {
        fontSize: 24,
        fontWeight: '900',
        color: colors.text
    },
    resultMessage: {
        fontSize: 16,
        color: colors.muted,
        textAlign: 'center'
    },
    bonusText: {
        fontSize: 18,
        fontWeight: '800',
        color: colors.primary
    },
    button: {
        backgroundColor: colors.primary,
        paddingHorizontal: 32,
        paddingVertical: 16,
        borderRadius: 12,
        marginTop: 8
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700'
    }
});
