import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { Award, Lock } from 'lucide-react-native';
import { useApp } from '@/presentation/contexts/AppContext';
import { BADGES, getUserBadges } from '@/domain/BadgeSystem';

export const BadgeGalleryCard: React.FC = () => {
    const { userData } = useApp();
    const earnedBadges = getUserBadges(userData);
    const totalBadges = BADGES.length;
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    const renderBadge = (badge: typeof BADGES[0], earned: boolean) => (
        <View key={badge.id} style={[styles.badgeItem, !earned && styles.badgeItemLocked]}>
            <View style={[styles.badgeIcon, !earned && styles.badgeIconLocked]}>
                {earned ? (
                    <Text style={styles.badgeEmoji}>{badge.icon}</Text>
                ) : (
                    <Lock size={24} color={colors.muted} />
                )}
            </View>
            <Text style={[styles.badgeName, !earned && styles.badgeNameLocked]} numberOfLines={1}>
                {badge.name}
            </Text>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Award size={24} color={colors.warning} />
                <View style={{ flex: 1 }}>
                    <Text style={styles.title}>Colecția Ta de Insigne</Text>
                    <Text style={styles.subtitle}>
                        {earnedBadges.length} / {totalBadges} deblocate
                    </Text>
                </View>
                <View style={styles.progressCircle}>
                    <Text style={styles.progressText}>
                        {Math.round((earnedBadges.length / totalBadges) * 100)}%
                    </Text>
                </View>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.badgesScrollContent}
            >
                {BADGES.map(badge => {
                    const earned = (userData.badges || []).includes(badge.id);
                    return renderBadge(badge, earned);
                })}
            </ScrollView>

            {earnedBadges.length > 0 && (
                <View style={styles.latestBadge}>
                    <Text style={styles.latestLabel}>Ultima insignă câștigată:</Text>
                    <View style={styles.latestBadgeCard}>
                        <Text style={styles.latestEmoji}>{earnedBadges[earnedBadges.length - 1].icon}</Text>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.latestName}>{earnedBadges[earnedBadges.length - 1].name}</Text>
                            <Text style={styles.latestDesc}>{earnedBadges[earnedBadges.length - 1].description}</Text>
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
    progressCircle: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: colors.warning + '15',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: colors.warning
    },
    progressText: {
        fontSize: 12,
        fontWeight: '900',
        color: colors.warning
    },
    badgesScrollContent: {
        gap: 12,
        paddingVertical: 8
    },
    badgeItem: {
        alignItems: 'center',
        width: 80,
        gap: 8
    },
    badgeItemLocked: {
        opacity: 0.4
    },
    badgeIcon: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: colors.warning + '15',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: colors.warning
    },
    badgeIconLocked: {
        backgroundColor: colors.border,
        borderColor: colors.muted
    },
    badgeEmoji: {
        fontSize: 32
    },
    badgeName: {
        fontSize: 10,
        fontWeight: '700',
        color: colors.text,
        textAlign: 'center'
    },
    badgeNameLocked: {
        color: colors.muted
    },
    latestBadge: {
        gap: 8
    },
    latestLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: colors.muted,
        textTransform: 'uppercase'
    },
    latestBadgeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: colors.background,
        padding: 12,
        borderRadius: 12
    },
    latestEmoji: {
        fontSize: 40
    },
    latestName: {
        fontSize: 14,
        fontWeight: '800',
        color: colors.text
    },
    latestDesc: {
        fontSize: 12,
        color: colors.muted
    }
});
