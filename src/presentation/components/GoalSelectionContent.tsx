import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { getColors } from '../styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { CreditCard, Umbrella, GraduationCap, ShieldAlert, HeartHandshake, ChevronRight } from 'lucide-react-native';
import { useNewsUpdates } from '@/presentation/useNewsUpdates';

// Short preview of news
const NewsPreview = ({ colors, styles }: any) => {
    const { news } = useNewsUpdates();
    const router = useRouter();

    const latestNews = news.slice(0, 2);

    return (
        <View style={styles.newsPreviewContainer}>
            <View style={styles.newsHeader}>
                <Text style={styles.sectionTitle}>Știri Financiare</Text>
                <TouchableOpacity onPress={() => router.push('/financial-news')}>
                    <Text style={styles.seeAll}>Vezi toate</Text>
                </TouchableOpacity>
            </View>
            {latestNews.map((item, idx: number) => (
                <TouchableOpacity key={idx} style={styles.newsItem} onPress={() => router.push('/financial-news')}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.newsTitle} numberOfLines={1}>{item.title}</Text>
                        <Text style={styles.newsTime}>Acum 2 ore</Text>
                    </View>
                    <ChevronRight size={16} color={colors.muted} />
                </TouchableOpacity>
            ))}
        </View>
    );
};

export const GoalSelectionContent: React.FC = () => {
    const router = useRouter();
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    const goals = [
        {
            id: 'credit',
            title: 'Analiză Credit',
            subtitle: 'Optimizare rate și rambursare',
            icon: CreditCard,
            color: colors.primary,
            route: '/credit-analysis'
        },
        {
            id: 'pension',
            title: 'Analiză Pensie',
            subtitle: 'Planificare pentru viitor',
            icon: Umbrella,
            color: colors.secondary,
            route: '/pension-analysis'
        },
        {
            id: 'education',
            title: 'Educație Copii',
            subtitle: 'Fonduri pentru studii',
            icon: GraduationCap,
            color: colors.accent,
            route: '/education-analysis'
        },
        {
            id: 'emergency',
            title: 'Fond Urgență',
            subtitle: 'Protecție pentru neprevăzut',
            icon: ShieldAlert,
            color: colors.error,
            route: '/emergency-fund'
        },
        {
            id: 'insurance',
            title: 'Analiză Asigurare',
            subtitle: 'Garanții de siguranță',
            icon: HeartHandshake,
            color: isDarkMode ? '#a78bfa' : '#7c3aed', // Purple variant (Violet 400 for Dark, Violet 600 for Light)
            route: '/insurance-analysis'
        }
    ];

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <Text style={styles.headerTitle}>Bună ziua!</Text>
            <Text style={styles.headerSubtitle}>Ce obiectiv financiar urmărim astăzi?</Text>

            {/* Temporar ascuns pentru lansare
            <NewsPreview colors={colors} styles={styles} />
            */}

            <View style={styles.grid}>
                {goals.map((goal) => (
                    <TouchableOpacity
                        key={goal.id}
                        style={styles.card}
                        onPress={() => router.push(goal.route as any)}
                    >
                        <View style={[styles.iconContainer, { backgroundColor: goal.color + '15' }]}>
                            <goal.icon size={28} color={goal.color} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.cardTitle}>{goal.title}</Text>
                            <Text style={styles.cardSubtitle}>{goal.subtitle}</Text>
                        </View>
                        <ChevronRight size={20} color={colors.border} />
                    </TouchableOpacity>
                ))}
            </View>
            <View style={{ height: 100 }} />
        </ScrollView>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background, padding: 20 },
    headerTitle: { fontSize: 28, fontWeight: '900', color: colors.text, marginBottom: 8 },
    headerSubtitle: { fontSize: 16, color: colors.muted, marginBottom: 32, fontWeight: '500' },
    newsPreviewContainer: { marginBottom: 32 },
    newsHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16, alignItems: 'center' },
    sectionTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
    seeAll: { color: colors.primary, fontSize: 14, fontWeight: '700' },
    newsItem: {
        backgroundColor: colors.card,
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border
    },
    newsTitle: { fontWeight: '700', fontSize: 14, color: colors.text, marginBottom: 4 },
    newsTime: { fontSize: 11, color: colors.muted, fontWeight: '600' },
    grid: { gap: 16 },
    card: {
        backgroundColor: colors.card,
        padding: 20,
        borderRadius: 24,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        borderWidth: 1,
        borderColor: colors.border
    },
    iconContainer: {
        padding: 14,
        borderRadius: 16
    },
    cardTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
    cardSubtitle: { fontSize: 13, color: colors.muted, marginTop: 4, fontWeight: '500' }
});
