import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Linking, Platform } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { useRouter } from 'expo-router';
import {
    ChevronLeft,
    Briefcase,
    Star,
    TrendingUp,
    Users,
    Target,
    MapPin,
    ArrowRight
} from 'lucide-react-native';

export default function CareersScreen() {
    const router = useRouter();
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);

    const handleApply = () => {
        const subject = encodeURIComponent('Aplicare Consultant ConsultmyFinance - Cluj-Napoca');
        const body = encodeURIComponent('Bună ziua,\n\nDoresc să aflu mai multe detalii despre oportunitatea de a deveni consultant financiar ConsultmyFinance în Cluj-Napoca.\n\nNumele meu:\nTelefon:\nOraș: Cluj-Napoca');

        const mailUrl = `mailto:mihaiivanciuc23@gmail.com?subject=${subject}&body=${body}`;

        Linking.canOpenURL(mailUrl).then(supported => {
            if (supported) {
                Linking.openURL(mailUrl);
            } else {
                // Fallback to WhatsApp or Alert
                alert('Nu s-a putut deschide aplicația de email. Te rugăm să ne contactezi la mihaiivanciuc23@gmail.com');
            }
        });
    };

    const styles = createStyles(colors);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Cariere</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Hero Section */}
                <View style={styles.heroSection}>
                    <View style={styles.iconContainer}>
                        <Briefcase size={32} color={colors.primary} />
                    </View>
                    <Text style={styles.heroTitle}>Devino Consultant {"\n"}Financiar ConsultmyFinance</Text>
                    <Text style={styles.heroSubtitle}>
                        Ajută oamenii să-și atingă obiectivele financiare în timp ce îți construiești propria carieră de succes.
                    </Text>
                </View>

                {/* Cluj-Napoca Filter/Label */}
                <View style={styles.locationBadge}>
                    <MapPin size={18} color={colors.primary} />
                    <Text style={styles.locationText}>Recrutare activă: <Text style={styles.boldText}>Cluj-Napoca</Text></Text>
                </View>

                {/* Why Join Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>De ce să te alături?</Text>
                    <View style={styles.grid}>
                        <FeatureCard
                            colors={colors}
                            icon={TrendingUp}
                            title="Venituri Motivant"
                            desc="Sistem de comisionare transparent și bazat pe performanță."
                        />
                        <FeatureCard
                            colors={colors}
                            icon={Star}
                            title="Training Gratuit"
                            desc="Cursuri de educație financiară și tehnici de vânzare."
                        />
                        <FeatureCard
                            colors={colors}
                            icon={Users}
                            title="Flexibilitate"
                            desc="Lucrezi după propriul program, hibrid sau de la birou."
                        />
                        <FeatureCard
                            colors={colors}
                            icon={Target}
                            title="Impact Real"
                            desc="Schimbă viața clienților prin planificare financiară inteligentă."
                        />
                    </View>
                </View>

                {/* Candidate Profile */}
                <View style={styles.profileSection}>
                    <Text style={styles.sectionLabel}>Profilul Ideal</Text>
                    <View style={styles.profileCard}>
                        <Text style={styles.profileItem}>• Locuiești în <Text style={styles.boldText}>Cluj-Napoca</Text> (obligatoriu for now)</Text>
                        <Text style={styles.profileItem}>• Abilități excelente de comunicare</Text>
                        <Text style={styles.profileItem}>• Interes real pentru domeniul financiar</Text>
                        <Text style={styles.profileItem}>• Atitudine proactivă și orientare spre rezultate</Text>
                        <Text style={styles.profileItem}>• Nu necesită experiență anterioară (asigurăm training)</Text>
                    </View>
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity style={styles.applyBtn} onPress={handleApply}>
                    <Text style={styles.applyBtnText}>Aplică pentru Cluj-Napoca</Text>
                    <ArrowRight size={20} color="white" />
                </TouchableOpacity>
                <Text style={styles.footerNote}>
                    Locurile sunt limitate pentru echipa din Cluj.
                </Text>
            </View>
        </SafeAreaView>
    );
}

const FeatureCard = ({ colors, icon: Icon, title, desc }: any) => {
    const styles = createStyles(colors);
    return (
        <View style={styles.featureCard}>
            <View style={styles.featureIconBox}>
                <Icon size={20} color={colors.primary} />
            </View>
            <Text style={styles.featureTitle}>{title}</Text>
            <Text style={styles.featureDesc}>{desc}</Text>
        </View>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        backgroundColor: colors.card,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        paddingTop: Platform.OS === 'android' ? 40 : 20
    },
    backBtn: { padding: 8, marginLeft: -8, marginRight: 12 },
    headerTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
    scrollContent: { padding: 20 },

    heroSection: { alignItems: 'center', marginBottom: 32, marginTop: 10 },
    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: 20,
        backgroundColor: colors.primary + '15',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20
    },
    heroTitle: { fontSize: 28, fontWeight: '900', color: colors.text, textAlign: 'center', lineHeight: 34 },
    heroSubtitle: { fontSize: 16, color: colors.muted, textAlign: 'center', marginTop: 12, lineHeight: 24, paddingHorizontal: 10 },

    locationBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: colors.primary + '10',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 100,
        alignSelf: 'center',
        marginBottom: 40,
        borderWidth: 1,
        borderColor: colors.primary + '20'
    },
    locationText: { fontSize: 15, color: colors.text, fontWeight: '600' },
    boldText: { color: colors.primary, fontWeight: '800' },

    section: { marginBottom: 32 },
    sectionLabel: { fontSize: 14, fontWeight: '800', color: colors.muted, textTransform: 'uppercase', marginBottom: 16, marginLeft: 4, letterSpacing: 1 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
    featureCard: {
        width: '47%',
        backgroundColor: colors.card,
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.border,
        gap: 10
    },
    featureIconBox: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.primary + '10', alignItems: 'center', justifyContent: 'center' },
    featureTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
    featureDesc: { fontSize: 12, color: colors.muted, lineHeight: 18 },

    profileSection: { marginBottom: 40 },
    profileCard: { backgroundColor: colors.card, padding: 20, borderRadius: 24, borderWidth: 1, borderColor: colors.border, gap: 12 },
    profileItem: { fontSize: 15, color: colors.text, fontWeight: '500', lineHeight: 22 },

    footer: { padding: 20, backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border, gap: 12 },
    applyBtn: {
        backgroundColor: colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
        borderRadius: 16,
        gap: 12,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 6
    },
    applyBtnText: { color: 'white', fontWeight: '800', fontSize: 17 },
    footerNote: { fontSize: 12, color: colors.muted, textAlign: 'center', fontWeight: '500' }
});
