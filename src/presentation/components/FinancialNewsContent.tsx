import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, RefreshControl } from 'react-native';
import { useNewsUpdates } from '@/presentation/useNewsUpdates';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { useGamification } from '@/presentation/contexts/GamificationContext';
import { TrendingUp, Globe, Clock, Tag, ExternalLink } from 'lucide-react-native';

export const FinancialNewsContent: React.FC = () => {
    const { news, marketData, loading, refetch } = useNewsUpdates();
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);
    const { completeChallenge } = useGamification();

    const handleNewsClick = (url?: string) => {
        completeChallenge(3, 5);
        Linking.openURL(url || 'https://google.com');
    };

    const getImpactColor = (impact: string) => {
        switch (impact) {
            case 'positive': return colors.success;
            case 'negative': return colors.error;
            default: return colors.muted;
        }
    };

    return (
        <ScrollView
            style={styles.container}
            showsVerticalScrollIndicator={false}
            refreshControl={
                <RefreshControl refreshing={loading} onRefresh={refetch} tintColor={colors.primary} colors={[colors.primary]} />
            }
        >
            {/* Temporar ascuns pentru lansare
            marketData && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.marketStrip} contentContainerStyle={{ paddingHorizontal: 4 }}>
                    <MarketCard colors={colors} styles={styles} label="EUR / RON" value={marketData.eurRon.value.toFixed(4)} change={marketData.eurRon.change} trend={marketData.eurRon.trend} />
                    <MarketCard colors={colors} styles={styles} label="USD / RON" value={marketData.usdRon.value.toFixed(4)} change={marketData.usdRon.change} trend={marketData.usdRon.trend} />
                    <MarketCard colors={colors} styles={styles} label="Inflație" value={`${marketData.inflation.value.toFixed(2)}%`} change={marketData.inflation.change} trend={marketData.inflation.trend} reverseColor />
                    <MarketCard colors={colors} styles={styles} label="ROBOR 3M" value={`${marketData.robor.value.toFixed(2)}%`} change={marketData.robor.change} trend={marketData.robor.trend} reverseColor />
                    <MarketCard colors={colors} styles={styles} label="IRCC" value={`${marketData.ircc.value.toFixed(2)}%`} change={marketData.ircc.change} trend={marketData.ircc.trend} reverseColor />
                </ScrollView>
            )
            */}

            <View style={styles.headerRow}>
                <Text style={styles.header}>Ultimele Știri</Text>
                <View style={styles.liveBadge}>
                    <View style={styles.liveDot} />
                    <Text style={styles.liveText}>LIVE</Text>
                </View>
            </View>

            {loading && !news.length ? (
                <View style={styles.loadingContainer}>
                    <Text style={styles.loadingText}>Se actualizează știrile...</Text>
                </View>
            ) : (
                news.map((article) => (
                    <TouchableOpacity
                        key={article.id}
                        style={styles.newsCard}
                        onPress={() => handleNewsClick(article.url)}
                        activeOpacity={0.7}
                    >
                        <View style={styles.metaRow}>
                            <View style={[styles.tag, { borderColor: getImpactColor(article.impact) + '50', backgroundColor: getImpactColor(article.impact) + '15' }]}>
                                <Tag size={10} color={getImpactColor(article.impact)} />
                                <Text style={[styles.tagText, { color: getImpactColor(article.impact) }]}>
                                    {article.impact === 'positive' ? 'Pozitiv' : article.impact === 'negative' ? 'Negativ' : 'Neutru'}
                                </Text>
                            </View>
                            <Text style={styles.source}>{article.source} • {new Date(article.publishedAt).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })}</Text>
                        </View>

                        <Text style={styles.title} numberOfLines={3}>{article.title}</Text>
                        <Text style={styles.summary} numberOfLines={4}>{article.summary}</Text>

                        <View style={styles.insightBox}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                <TrendingUp size={14} color={colors.primary} />
                                <Text style={styles.insightLabel}>Impact Personal</Text>
                            </View>
                            <Text style={styles.insightText}>{article.personalizedInsight}</Text>
                        </View>

                        <View style={styles.footer}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                <Clock size={12} color={colors.muted} />
                                <Text style={styles.timeText}>{Math.max(1, Math.floor((new Date().getTime() - new Date(article.publishedAt).getTime()) / 60000))}m în urmă</Text>
                            </View>
                            <View style={styles.readMoreBtn}>
                                <Text style={styles.readMoreText}>Citește tot</Text>
                                <ExternalLink size={12} color={colors.primary} />
                            </View>
                        </View>
                    </TouchableOpacity>
                ))
            )}
            <View style={{ height: 100 }} />
        </ScrollView>
    );
};

const MarketCard = ({ label, value, change, trend, reverseColor, colors, styles }: any) => {
    const isUp = trend === 'up';
    const isDown = trend === 'down';
    const isNeutral = trend === 'neutral';

    let color = colors.muted;
    if (isUp) color = reverseColor ? colors.error : colors.success;
    if (isDown) color = reverseColor ? colors.success : colors.error;

    return (
        <View style={styles.marketCard}>
            <Text style={styles.marketLabel}>{label}</Text>
            <Text style={styles.marketValue}>{value}</Text>
            <Text style={[styles.marketChange, { color }]}>
                {isUp ? '▲' : isDown ? '▼' : '▬'} {Math.abs(change) > 0 ? Math.abs(change).toFixed(4) : ''}
            </Text>
        </View>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background, padding: 16 },
    marketStrip: { marginBottom: 24, flexDirection: 'row' },
    marketCard: {
        backgroundColor: colors.card,
        padding: 14,
        borderRadius: 16,
        marginRight: 12,
        minWidth: 110,
        borderWidth: 1,
        borderColor: colors.border
    },
    marketLabel: { fontSize: 11, color: colors.muted, marginBottom: 8, fontWeight: '700', textTransform: 'uppercase' },
    marketValue: { fontSize: 18, fontWeight: '900', color: colors.text },
    marketChange: { fontSize: 12, fontWeight: '700', marginTop: 4 },

    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    header: { fontSize: 24, fontWeight: '900', color: colors.text },
    liveBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.error + '15', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.error, marginRight: 6 },
    liveText: { fontSize: 10, fontWeight: '800', color: colors.error },

    loadingContainer: { padding: 40, alignItems: 'center' },
    loadingText: { color: colors.muted, fontSize: 14, fontWeight: '600' },

    newsCard: {
        backgroundColor: colors.card,
        borderRadius: 24,
        padding: 24,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: colors.border
    },
    metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    tag: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
    tagText: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
    source: { fontSize: 12, color: colors.muted, fontWeight: '600' },

    title: { fontSize: 18, fontWeight: '900', color: colors.text, marginBottom: 12, lineHeight: 26 },
    summary: { fontSize: 14, color: colors.muted, lineHeight: 22, marginBottom: 20, fontWeight: '500' },

    insightBox: { backgroundColor: colors.primary + '10', padding: 16, borderRadius: 16, marginBottom: 20, borderWidth: 1, borderColor: colors.primary + '20' },
    insightLabel: { fontSize: 14, fontWeight: '800', color: colors.primary },
    insightText: { fontSize: 14, color: colors.text, lineHeight: 22, fontWeight: '500' },

    footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 16 },
    timeText: { fontSize: 12, color: colors.muted, fontWeight: '600' },
    readMoreBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.background, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
    readMoreText: { fontSize: 12, color: colors.primary, fontWeight: '800' }
});
