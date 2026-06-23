import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { ArrowRight, Lightbulb } from 'lucide-react-native';

export const DailyEducation: React.FC = () => {
    const [expanded, setExpanded] = useState(false);
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    const tip = {
        title: 'Regula 50/30/20',
        content: 'Împarte venitul: 50% necesități, 30% dorințe, 20% economii și investiții.',
        actionable: 'Calculează-ți bugetul după această regulă astăzi',
        impact: 'Poți economisi cu 25% mai mult lunar'
    };

    return (
        <View style={styles.card}>
            <View style={styles.headerRow}>
                <Lightbulb size={20} color={colors.primary} />
                <Text style={styles.cardTitle}>Sfatul Financiar</Text>
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>Zilnic</Text>
                </View>
            </View>

            <Text style={styles.tipTitle}>{tip.title}</Text>
            <Text style={styles.tipContent}>{tip.content}</Text>

            {expanded && (
                <View style={styles.expandedContent}>
                    <View style={styles.actionBlock}>
                        <ArrowRight size={14} color={colors.primary} />
                        <Text style={styles.actionText}>{tip.actionable}</Text>
                    </View>
                    <Text style={styles.impactText}>Impact: {tip.impact}</Text>
                </View>
            )}

            <TouchableOpacity style={styles.moreBtn} onPress={() => setExpanded(!expanded)}>
                <Text style={styles.moreBtnText}>{expanded ? 'Mai puțin' : 'Află mai multe'}</Text>
            </TouchableOpacity>
        </View>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    card: {
        backgroundColor: colors.card,
        borderRadius: 20,
        padding: 24,
        borderWidth: 1,
        borderColor: colors.border,
        marginVertical: 10
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: colors.text,
        flex: 1
    },
    badge: {
        backgroundColor: colors.primary + '15',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12
    },
    badgeText: {
        color: colors.primary,
        fontSize: 10,
        fontWeight: '800'
    },
    tipTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.primary,
        marginBottom: 6
    },
    tipContent: {
        fontSize: 14,
        color: colors.muted,
        lineHeight: 22,
        fontWeight: '500'
    },
    expandedContent: {
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: colors.border
    },
    actionBlock: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 8,
        alignItems: 'center'
    },
    actionText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text
    },
    impactText: {
        fontSize: 13,
        color: colors.success,
        fontWeight: '700',
        marginLeft: 22
    },
    moreBtn: {
        marginTop: 20,
        alignSelf: 'center'
    },
    moreBtnText: {
        color: colors.primary,
        fontSize: 14,
        fontWeight: '700'
    }
});
