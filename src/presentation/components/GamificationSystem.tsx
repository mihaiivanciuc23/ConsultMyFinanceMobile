import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useGamification } from '@/presentation/contexts/GamificationContext';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { Trophy, Star, Target, Crown } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export const GamificationSystem: React.FC = () => {
    const { stats, completeChallenge } = useGamification();
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);
    const router = useRouter();

    const dailyChallenges = [
        { id: 1, title: 'Vizualizează Viitorul', points: 10, route: '/future-vision' },
        { id: 2, title: 'Analiză Pensie', points: 15, route: '/pension-analysis' },
        { id: 4, title: 'Analiză Credit', points: 10, route: '/credit-analysis' }
    ];

    const handleChallengePress = (challenge: any) => {
        if (stats.completedChallenges.includes(challenge.id)) return;

        // Navigăm către secțiunea respectivă
        router.push(challenge.route as any);

        // Finalizarea se va face acum în interiorul fiecărei pagini 
        // după ce utilizatorul face o acțiune reală.
    };

    return (
        <View style={styles.container}>
            <View style={styles.statsBar}>
                <View style={styles.statItem}>
                    <Star size={20} color={colors.primary} />
                    <Text style={styles.statText}>{stats.points} Pct / XP</Text>
                </View>
                <View style={styles.statItem}>
                    <Crown size={20} color={colors.secondary} />
                    <Text style={styles.statText}>{stats.level}</Text>
                </View>
                <View style={styles.statItem}>
                    <Trophy size={20} color={colors.success} />
                    <Text style={styles.statText}>Streak: {stats.streak}</Text>
                </View>
            </View>

            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Target size={18} color={colors.primary} />
                    <Text style={styles.cardTitle}>Provocările Zilei</Text>
                </View>

                {dailyChallenges.map(challenge => {
                    const isCompleted = stats.completedChallenges.includes(challenge.id);
                    return (
                        <TouchableOpacity
                            key={challenge.id}
                            style={[styles.challengeItem, isCompleted && styles.completedItem]}
                            onPress={() => handleChallengePress(challenge)}
                            disabled={isCompleted}
                        >
                            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                                {isCompleted ? (
                                    <View style={styles.checkBadge}>
                                        <Text style={{ fontSize: 10 }}>✅</Text>
                                    </View>
                                ) : (
                                    <View style={styles.bullet} />
                                )}
                                <Text style={[styles.challengeText, isCompleted && styles.completedText]}>
                                    {challenge.title}
                                </Text>
                            </View>
                            <View style={[styles.pointsBadge, isCompleted && styles.completedBadge]}>
                                <Text style={[styles.pointsText, isCompleted && styles.completedPointsText]}>
                                    {isCompleted ? 'Finalizat' : `+${challenge.points}p`}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    container: {
        gap: 16,
        marginVertical: 10
    },
    statsBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: colors.card,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: colors.border
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    statText: {
        fontWeight: '800',
        color: colors.text,
        fontSize: 13
    },
    card: {
        backgroundColor: colors.card,
        borderRadius: 20,
        padding: 24,
        borderWidth: 1,
        borderColor: colors.border
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 20
    },
    cardTitle: {
        fontWeight: '800',
        fontSize: 18,
        color: colors.text
    },
    challengeItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: colors.border
    },
    completedItem: {
        opacity: 0.6
    },
    challengeText: {
        fontSize: 15,
        color: colors.muted,
        fontWeight: '600'
    },
    completedText: {
        textDecorationLine: 'line-through',
        color: colors.muted
    },
    bullet: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: colors.primary
    },
    checkBadge: {
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: colors.success + '20',
        alignItems: 'center',
        justifyContent: 'center'
    },
    pointsBadge: {
        backgroundColor: colors.primary + '15',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.primary + '30'
    },
    completedBadge: {
        backgroundColor: colors.success + '15',
        borderColor: colors.success + '30'
    },
    pointsText: {
        fontSize: 12,
        fontWeight: '800',
        color: colors.primary
    },
    completedPointsText: {
        color: colors.success
    }
});
