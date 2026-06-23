import { View, Text, StyleSheet, TouchableOpacity, Share } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { Gift, Share2 } from 'lucide-react-native';
import { useApp } from '@/presentation/contexts/AppContext';
import { useGamification } from '@/presentation/contexts/GamificationContext';

export const ReferralSystem: React.FC = () => {
    const { userData } = useApp();
    const { stats } = useGamification();
    const referralLink = `https://goalflow.ro/invite?ref=${encodeURIComponent(userData.nume || 'User')}`;
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    const onShare = async () => {
        try {
            await Share.share({
                message: `Salut! Încearcă GoalFlow: ${referralLink}`,
            });
        } catch (error: any) {
            console.log(error.message);
        }
    };

    return (
        <View style={styles.card}>
            <View style={styles.iconCircle}>
                <Gift size={24} color="white" />
            </View>

            <Text style={styles.title}>Recomandă & Câștigă</Text>
            <Text style={styles.subtitle}>Primești 40 XP pentru fiecare prieten invitat care își creează cont folosind codul tău!</Text>

            <View style={styles.statsRow}>
                <View style={styles.stat}>
                    <Text style={styles.statValue}>{userData.referralCount || 0}</Text>
                    <Text style={styles.statLabel}>Invitați</Text>
                </View>
                <View style={styles.stat}>
                    <Text style={styles.statValue}>{(userData.referralCount || 0) * 40}</Text>
                    <Text style={styles.statLabel}>XP Câștigate</Text>
                </View>
            </View>

            <TouchableOpacity style={styles.shareBtn} onPress={onShare}>
                <Share2 size={18} color="white" style={{ marginRight: 8 }} />
                <Text style={styles.shareBtnText}>Partajează Link-ul</Text>
            </TouchableOpacity>
        </View>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    card: {
        backgroundColor: colors.card,
        borderRadius: 24,
        padding: 32,
        alignItems: 'center',
        marginVertical: 10,
        borderWidth: 1,
        borderColor: colors.border
    },
    iconCircle: {
        width: 60,
        height: 60,
        backgroundColor: colors.primary,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 6
    },
    title: {
        fontSize: 20,
        fontWeight: '900',
        color: colors.text,
        marginBottom: 8
    },
    subtitle: {
        fontSize: 14,
        color: colors.muted,
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 20,
        fontWeight: '500'
    },
    statsRow: {
        flexDirection: 'row',
        gap: 48,
        marginBottom: 32
    },
    stat: {
        alignItems: 'center'
    },
    statValue: {
        fontSize: 24,
        fontWeight: '900',
        color: colors.text
    },
    statLabel: {
        fontSize: 12,
        color: colors.muted,
        fontWeight: '700',
        textTransform: 'uppercase',
        marginTop: 4
    },
    shareBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.primary,
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 16,
        width: '100%',
        justifyContent: 'center',
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 6
    },
    shareBtnText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '800'
    }
});
