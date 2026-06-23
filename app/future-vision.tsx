import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { ArrowLeft, Sparkles, Trophy, Award, Zap, ChevronLeft, Info, HelpCircle } from 'lucide-react-native';
import { ExplainerCard } from '@/presentation/components/ExplainerCard';
import { UserData } from '@/domain';
import { useApp } from '@/presentation/contexts/AppContext';
import { BADGES } from '@/domain/BadgeSystem';
import { useRouter } from 'expo-router';
import { useGamification } from '@/presentation/contexts/GamificationContext';
import { LegalDisclaimer } from '@/presentation/components/LegalDisclaimer';

export default function FutureVisionScreen() {
    const router = useRouter();
    const { completeChallenge } = useGamification();
    const { userData } = useApp();
    const [goalCompletion, setGoalCompletion] = useState(0);
    const [futureWealth, setFutureWealth] = useState(0);
    const [scaleAnim] = useState(new Animated.Value(1));
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    useEffect(() => {
        calculateGoalCompletion();
        calculateFutureWealth();

        // Finalizăm provocarea de vizualizare viitor
        completeChallenge(1, 10);

        // Pulse animation for emoji
        Animated.loop(
            Animated.sequence([
                Animated.timing(scaleAnim, {
                    toValue: 1.1,
                    duration: 1500,
                    useNativeDriver: true
                }),
                Animated.timing(scaleAnim, {
                    toValue: 1,
                    duration: 1500,
                    useNativeDriver: true
                })
            ])
        ).start();
    }, [userData]);


    const calculateGoalCompletion = () => {
        const streak = userData.streak || 0;
        const calculatorsUsed = userData.calculatorsUsedToday?.length || 0;
        const badgesEarned = userData.badges?.length || 0;
        const virtualSavings = userData.virtualSavings || 0;
        const totalBadges = BADGES.length;

        const targetSavings = 500;

        const completion = (
            (Math.min(streak, 30) / 30) * 0.3 +
            (calculatorsUsed / 4) * 0.2 +
            (badgesEarned / totalBadges) * 0.3 +
            (Math.min(virtualSavings, targetSavings) / targetSavings) * 0.2
        ) * 100;

        setGoalCompletion(Math.round(completion));
    };

    const calculateFutureWealth = () => {
        // Lump Sum Logic to match VirtualRoundingCard
        // FV = PV * (1 + r)^n
        // PV = Total Accumulated Virtual Savings

        const virtualSavings = userData.virtualSavings || 0;
        const currentAge = userData.varsta || 30; // Use user age or default
        const targetAge = 60;
        const yearsToGrow = Math.max(1, targetAge - currentAge);
        const annualRate = 0.08; // 8% average return

        // Project ONLY the current accumulated amount
        const futureValue = virtualSavings * Math.pow(1 + annualRate, yearsToGrow);

        setFutureWealth(Math.round(futureValue));
    };

    const getVisualTheme = () => {
        if (goalCompletion < 20) {
            return {
                bgGradient: ['#475569', '#1e293b'],
                emoji: '😰',
                title: 'Atenție! Acționează Acum',
                message: 'Viitorul tău financiar necesită atenție urgentă!',
                highlightColor: colors.error
            };
        } else if (goalCompletion < 70) {
            return {
                bgGradient: [colors.primary, colors.secondary],
                emoji: '😊',
                title: 'Foarte Bine! Continuă Așa',
                message: 'Ești pe drumul corect spre succesul financiar!',
                highlightColor: colors.primary
            };
        } else {
            return {
                bgGradient: ['#f59e0b', '#d97706'],
                emoji: '🎉',
                title: 'Excepțional! Ești un Campion',
                message: 'La ritmul tău, vei avea o viață de lux!',
                highlightColor: '#f59e0b'
            };
        }
    };

    const visualTheme = getVisualTheme();

    return (
        <View style={[styles.container, { backgroundColor: visualTheme.bgGradient[0] }]}>
            <StatusBar barStyle="light-content" backgroundColor={visualTheme.bgGradient[0]} />

            {/* Gradient overlay */}
            <View style={[StyleSheet.absoluteFill, {
                backgroundColor: visualTheme.bgGradient[1],
                opacity: 0.3
            }]} />

            <SafeAreaView edges={['top']} style={{ zIndex: 10 }}>
                <View style={styles.topBar}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                        activeOpacity={0.7}
                    >
                        <ArrowLeft size={24} color="white" />
                    </TouchableOpacity>
                    <View style={styles.headerRow}>
                        <Sparkles size={28} color="#fbbf24" />
                        <Text style={styles.headerTitle}>Viziunea Ta la 60 de Ani</Text>
                    </View>
                </View>
            </SafeAreaView>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <ExplainerCard
                    title="Despre Future Vision"
                    description="Această secțiune anticipează viitorul tău financiar pe baza datelor actuale. Te ajutăm să vizualizezi impactul deciziilor de azi asupra averii tale de mâine."
                />
                <View style={styles.visionCard}>
                    {/* Animated Emoji */}
                    <Animated.Text style={[styles.bigEmoji, { transform: [{ scale: scaleAnim }] }]}>
                        {visualTheme.emoji}
                    </Animated.Text>

                    <View style={[styles.statusBadge, { backgroundColor: visualTheme.highlightColor }]}>
                        <Text style={styles.statusBadgeText}>{goalCompletion}% Progres</Text>
                    </View>

                    <Text style={[styles.statusTitle, { color: visualTheme.highlightColor }]}>
                        {visualTheme.title}
                    </Text>
                    <Text style={styles.statusMessage}>{visualTheme.message}</Text>

                    <View style={styles.divider} />

                    {/* Wealth Display */}
                    <View style={styles.wealthSection}>
                        <View style={styles.wealthHeader}>
                            <Trophy size={24} color={visualTheme.highlightColor} />
                            <Text style={styles.ageLabel}>LA 60 DE ANI VEI AVEA</Text>
                        </View>
                        <View style={[styles.wealthBox, {
                            backgroundColor: visualTheme.highlightColor + '15',
                            borderColor: visualTheme.highlightColor
                        }]}>
                            <View style={styles.wealthRow}>
                                <Zap size={32} color={visualTheme.highlightColor} />
                                <Text style={[styles.wealthAmount, { color: visualTheme.highlightColor }]}>
                                    {futureWealth.toLocaleString()}
                                </Text>
                            </View>
                            <Text style={[styles.wealthCurrency, { color: visualTheme.highlightColor }]}>RON</Text>
                            <View style={styles.euroBadge}>
                                <Text style={styles.wealthSub}>
                                    ≈ {Math.round(futureWealth / 5).toLocaleString()} EUR
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    {/* Progress Metrics */}
                    <View style={styles.metricsSection}>
                        <View style={styles.metricsTitleRow}>
                            <Award size={20} color={visualTheme.highlightColor} />
                            <Text style={[styles.metricsTitle, { color: visualTheme.highlightColor }]}>
                                Progresul Tău
                            </Text>
                        </View>

                        <MetricBar
                            label="Consistență (Streak)"
                            value={`${userData.streak || 0} zile`}
                            progress={Math.min((userData.streak || 0) / 30, 1)}
                            color={visualTheme.highlightColor}
                            emoji="🔥"
                            colors={colors}
                            styles={styles}
                        />

                        <MetricBar
                            label="Insigne Deblocate"
                            value={`${userData.badges?.length || 0} / ${BADGES.length}`}
                            progress={(userData.badges?.length || 0) / BADGES.length}
                            color={visualTheme.highlightColor}
                            emoji="🏅"
                            colors={colors}
                            styles={styles}
                        />

                        <MetricBar
                            label="Economii Virtuale"
                            value={`${userData.virtualSavings || 0} RON`}
                            progress={Math.min((userData.virtualSavings || 0) / 500, 1)}
                            color={visualTheme.highlightColor}
                            emoji="💰"
                            colors={colors}
                            styles={styles}
                        />
                    </View>

                    {/* Completion Badge */}
                    <View style={[styles.completionBadge, { backgroundColor: visualTheme.highlightColor }]}>
                        <Trophy size={24} color="white" />
                        <Text style={styles.completionText}>
                            Nivel: {goalCompletion < 20 ? 'Începător' : goalCompletion < 70 ? 'Intermediar' : 'Expert'}
                        </Text>
                    </View>
                </View>

                {/* Tips Card */}
                <View style={styles.tipCard}>
                    <View style={styles.tipHeader}>
                        <View style={[styles.tipIconCircle, { backgroundColor: visualTheme.highlightColor + '20' }]}>
                            <Text style={styles.tipHeaderEmoji}>💡</Text>
                        </View>
                        <Text style={styles.tipTitle}>Cum să Crești Averea</Text>
                    </View>

                    <TipItem text="Menține un streak constant de cel puțin 30 de zile" color={visualTheme.highlightColor} colors={colors} styles={styles} />
                    <TipItem text="Folosește toate cele 4 calculatoare regulat" color={visualTheme.highlightColor} colors={colors} styles={styles} />
                    <TipItem text="Deblochează cât mai multe insigne" color={visualTheme.highlightColor} colors={colors} styles={styles} />
                    <TipItem text="Adaugă economii virtuale zilnic" color={visualTheme.highlightColor} colors={colors} styles={styles} />
                </View>

                <LegalDisclaimer />

                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
    );
}

const MetricBar: React.FC<{
    label: string;
    value: string;
    progress: number;
    color: string;
    emoji: string;
    colors: any;
    styles: any;
}> = ({ label, value, progress, color, emoji, colors, styles }) => (
    <View style={styles.metricBar}>
        <View style={styles.metricLabel}>
            <View style={styles.metricLabelRow}>
                <Text style={styles.metricEmoji}>{emoji}</Text>
                <Text style={styles.metricText}>{label}</Text>
            </View>
            <Text style={[styles.metricValue, { color }]}>{value}</Text>
        </View>
        <View style={styles.barContainer}>
            <View style={[styles.barFill, { width: `${progress * 100}%`, backgroundColor: color }]} />
            <View style={[styles.barGlow, { width: `${progress * 100}%`, backgroundColor: color + '40' }]} />
        </View>
    </View>
);

const TipItem: React.FC<{ text: string; color: string; colors: any; styles: any }> = ({ text, color, colors, styles }) => (
    <View style={styles.tipItem}>
        <View style={[styles.tipDot, { backgroundColor: color }]} />
        <Text style={styles.tipText}>{text}</Text>
    </View>
);

const createStyles = (colors: any) => StyleSheet.create({
    container: {
        flex: 1
    },
    topBar: {
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 16
    },
    backButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255, 255, 255, 0.25)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },
    headerTitle: {
        fontSize: 26,
        fontWeight: '900',
        color: 'white',
        textShadowColor: 'rgba(0, 0, 0, 0.4)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
        letterSpacing: -0.5
    },
    scrollView: {
        flex: 1
    },
    scrollContent: {
        padding: 20,
        paddingTop: 8
    },
    visionCard: {
        backgroundColor: colors.card,
        borderRadius: 32,
        padding: 32,
        alignItems: 'center',
        gap: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
        elevation: 12
    },
    bigEmoji: {
        fontSize: 100,
        marginBottom: 8
    },
    statusBadge: {
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 3
    },
    statusBadgeText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '900',
        letterSpacing: 0.5
    },
    statusTitle: {
        fontSize: 28,
        fontWeight: '900',
        textAlign: 'center',
        letterSpacing: -0.5
    },
    statusMessage: {
        fontSize: 17,
        color: colors.muted,
        textAlign: 'center',
        lineHeight: 26,
        paddingHorizontal: 12,
        fontWeight: '600'
    },
    divider: {
        width: '100%',
        height: 2,
        backgroundColor: colors.border,
        marginVertical: 12,
        borderRadius: 1
    },
    wealthSection: {
        alignItems: 'center',
        gap: 20,
        width: '100%'
    },
    wealthHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10
    },
    ageLabel: {
        fontSize: 14,
        color: colors.muted,
        fontWeight: '900',
        letterSpacing: 1,
        textTransform: 'uppercase'
    },
    wealthBox: {
        paddingVertical: 28,
        paddingHorizontal: 28,
        borderRadius: 24,
        alignItems: 'center',
        width: '100%',
        borderWidth: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5
    },
    wealthRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },
    wealthAmount: {
        fontSize: 48,
        fontWeight: '900',
        letterSpacing: -2
    },
    wealthCurrency: {
        fontSize: 20,
        fontWeight: '800',
        marginTop: -8
    },
    euroBadge: {
        marginTop: 12,
        backgroundColor: colors.background,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 12
    },
    wealthSub: {
        fontSize: 15,
        color: colors.muted,
        fontWeight: '700'
    },
    metricsSection: {
        width: '100%',
        gap: 20
    },
    metricsTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        marginBottom: 8
    },
    metricsTitle: {
        fontSize: 18,
        fontWeight: '900',
        letterSpacing: 0.5
    },
    metricBar: {
        gap: 12,
        backgroundColor: colors.background,
        padding: 16,
        borderRadius: 16
    },
    metricLabel: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    metricLabelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10
    },
    metricEmoji: {
        fontSize: 20
    },
    metricText: {
        fontSize: 15,
        color: colors.text,
        fontWeight: '700'
    },
    metricValue: {
        fontSize: 15,
        fontWeight: '900'
    },
    barContainer: {
        height: 12,
        backgroundColor: colors.border,
        borderRadius: 6,
        overflow: 'hidden',
        position: 'relative'
    },
    barFill: {
        height: '100%',
        borderRadius: 6,
        position: 'absolute'
    },
    barGlow: {
        height: '100%',
        borderRadius: 6,
        position: 'absolute',
        top: 0,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 6
    },
    completionBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 28,
        paddingVertical: 18,
        borderRadius: 24,
        marginTop: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 6
    },
    completionText: {
        fontSize: 19,
        fontWeight: '900',
        color: 'white',
        letterSpacing: 0.5
    },
    tipCard: {
        backgroundColor: colors.card,
        borderRadius: 28,
        padding: 28,
        marginTop: 20,
        gap: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 8
    },
    tipHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        marginBottom: 8
    },
    tipIconCircle: {
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center'
    },
    tipHeaderEmoji: {
        fontSize: 28
    },
    tipTitle: {
        flex: 1,
        fontSize: 20,
        fontWeight: '900',
        color: colors.text,
        letterSpacing: -0.5
    },
    tipItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 14,
        backgroundColor: colors.background,
        padding: 16,
        borderRadius: 16
    },
    tipDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginTop: 8
    },
    tipText: {
        flex: 1,
        fontSize: 16,
        color: colors.text,
        lineHeight: 24,
        fontWeight: '600'
    }
});
