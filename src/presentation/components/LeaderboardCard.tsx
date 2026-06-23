import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { Trophy } from 'lucide-react-native';
import { useApp } from '@/presentation/contexts/AppContext';

interface LeaderboardEntry {
    rank: number;
    name: string;
    points: number;
    isCurrentUser: boolean;
}

const MOCK_USERS = [
    'Alex M.', 'Maria P.', 'Ion D.', 'Ana B.', 'Andrei S.',
    'Cristina R.', 'Mihai V.', 'Elena T.', 'George C.', 'Diana F.'
];

export const LeaderboardCard: React.FC = () => {
    const { userData } = useApp();
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [currentUserRanking, setCurrentUserRanking] = useState<LeaderboardEntry | null>(null);
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    useEffect(() => {
        generateLeaderboard();
    }, [userData.points]);

    const generateLeaderboard = () => {
        const currentUserPoints = userData.points || 0;

        // Generăm mai mulți utilizatori pentru a simula un clasament real
        const extraNames = [
            'Stefan L.', 'Vasile G.', 'Raluca N.', 'Matei P.', 'Laura S.',
            'Bogdan T.', 'Andreea M.', 'Gabriel S.', 'Sonia K.', 'Paul R.'
        ];

        const mockEntries: LeaderboardEntry[] = [...MOCK_USERS, ...extraNames].map((name) => ({
            rank: 0,
            name,
            points: Math.floor(Math.random() * 5000) + 500,
            isCurrentUser: false
        }));

        // Add current user
        const userEntry: LeaderboardEntry = {
            rank: 0,
            name: 'Tu',
            points: currentUserPoints,
            isCurrentUser: true
        };

        // Combine and sort
        const allEntries = [...mockEntries, userEntry].sort((a, b) => b.points - a.points);

        // Assign ranks
        allEntries.forEach((entry, index) => {
            entry.rank = index + 1;
        });

        const top10 = allEntries.slice(0, 10);
        setLeaderboard(top10);

        // Găsim rank-ul exact al utilizatorului
        const userRank = allEntries.find(e => e.isCurrentUser);
        setCurrentUserRanking(userRank || null);
    };

    const getRankIcon = (rank: number) => {
        if (rank === 1) return '🥇';
        if (rank === 2) return '🥈';
        if (rank === 3) return '🥉';
        return `${rank}`;
    };

    const getRankColor = (rank: number) => {
        if (rank === 1) return colors.warning;
        if (rank === 2) return '#C0C0C0';
        if (rank === 3) return '#CD7F32';
        return colors.muted;
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Trophy size={24} color={colors.warning} />
                <View style={{ flex: 1 }}>
                    <Text style={styles.title}>Clasament Săptămânal</Text>
                    <Text style={styles.subtitle}>Top economisitori</Text>
                </View>
                <View style={styles.liveBadge}>
                    <View style={styles.liveDot} />
                    <Text style={styles.liveText}>LIVE</Text>
                </View>
            </View>

            <View style={styles.disclaimer}>
                <Text style={styles.disclaimerText}>
                    ℹ️ Acest clasament este demonstrativ și include utilizatori fictivi
                </Text>
            </View>

            <ScrollView style={styles.leaderboardList} showsVerticalScrollIndicator={false}>
                {leaderboard.map((entry) => (
                    <View
                        key={entry.name + entry.rank}
                        style={[
                            styles.leaderboardItem,
                            entry.isCurrentUser && styles.currentUserItem,
                            entry.rank <= 3 && styles.topThreeItem
                        ]}
                    >
                        <View style={[styles.rankBadge, { backgroundColor: getRankColor(entry.rank) + '20' }]}>
                            <Text style={[styles.rankText, { color: getRankColor(entry.rank) }]}>
                                {getRankIcon(entry.rank)}
                            </Text>
                        </View>

                        <View style={{ flex: 1 }}>
                            <Text style={[styles.userName, entry.isCurrentUser && styles.currentUserText]}>
                                {entry.name}
                                {entry.isCurrentUser && ' (Tu)'}
                            </Text>
                        </View>

                        <View style={styles.xpContainer}>
                            <Text style={styles.xpValue}>{entry.points}</Text>
                            <Text style={styles.xpLabel}>XP</Text>
                        </View>
                    </View>
                ))}
            </ScrollView>

            {currentUserRanking && currentUserRanking.rank > 10 && (
                <View style={styles.myRankFooter}>
                    <View style={styles.footerDivider} />
                    <View style={[styles.leaderboardItem, styles.premiumUserItem]}>
                        <View style={[styles.rankBadge, { backgroundColor: colors.primary + '20' }]}>
                            <Text style={[styles.rankText, { color: colors.primary }]}>
                                #{currentUserRanking.rank}
                            </Text>
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.userName, { color: colors.primary }]}>
                                Poziția Ta Actuală
                            </Text>
                            <Text style={styles.subtitle}>Ești în afara Top 10</Text>
                        </View>
                        <View style={styles.xpContainer}>
                            <Text style={[styles.xpValue, { color: colors.primary }]}>{currentUserRanking.points}</Text>
                            <Text style={styles.xpLabel}>XP</Text>
                        </View>
                    </View>
                </View>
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
        borderColor: colors.border,
        gap: 16,
        maxHeight: 500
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
        color: colors.muted
    },
    liveBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: colors.error + '15',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12
    },
    liveDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: colors.error
    },
    liveText: {
        fontSize: 10,
        fontWeight: '900',
        color: colors.error
    },
    disclaimer: {
        backgroundColor: colors.primary + '10',
        padding: 10,
        borderRadius: 12
    },
    disclaimerText: {
        fontSize: 10,
        color: colors.muted,
        textAlign: 'center',
        fontStyle: 'italic'
    },
    leaderboardList: {
        maxHeight: 300
    },
    leaderboardItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 12,
        backgroundColor: colors.background,
        marginBottom: 8,
        gap: 12
    },
    currentUserItem: {
        backgroundColor: colors.primary + '10',
        borderWidth: 2,
        borderColor: colors.primary
    },
    topThreeItem: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3
    },
    rankBadge: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center'
    },
    rankText: {
        fontSize: 18,
        fontWeight: '900'
    },
    userName: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.text
    },
    currentUserText: {
        color: colors.primary
    },
    xpContainer: {
        alignItems: 'flex-end'
    },
    xpValue: {
        fontSize: 16,
        fontWeight: '900',
        color: colors.text
    },
    xpLabel: {
        fontSize: 10,
        color: colors.muted,
        fontWeight: '600'
    },
    myRankFooter: {
        marginTop: 8
    },
    footerDivider: {
        height: 1,
        backgroundColor: colors.border,
        marginBottom: 12,
        opacity: 0.5
    },
    premiumUserItem: {
        backgroundColor: colors.primary + '08',
        borderColor: colors.primary,
        borderWidth: 1,
        borderStyle: 'dashed'
    }
});
