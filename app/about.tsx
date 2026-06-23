import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Image } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { ChevronLeft, Info, Shield, FileText, ExternalLink } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function AboutScreen() {
    const router = useRouter();
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Despre ConsultmyFinance</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.logoSection}>
                    <View style={styles.logoContainer}>
                        <Image
                            source={require('../assets/app-logo.png')}
                            style={styles.logo}
                            resizeMode="contain"
                        />
                    </View>
                    <Text style={styles.appName}>ConsultmyFinance</Text>
                    <Text style={styles.version}>Versiune 1.1.0 (PRO)</Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Misiunea Noastră</Text>
                    <Text style={styles.description}>
                        ConsultmyFinance a fost creat pentru a democratiza accesul la educație financiară de calitate.
                        Viziunea noastră este să oferim fiecărui utilizator instrumentele necesare pentru a-și
                        planifica viitorul, a-și proteja familia și a-și atinge independența financiară.
                    </Text>
                </View>

                <View style={styles.disclaimerBox}>
                    <View style={styles.disclaimerHeader}>
                        <Info size={18} color={colors.warning} />
                        <Text style={styles.disclaimerTitle}>DISCLAIMER LEGAL</Text>
                    </View>
                    <Text style={styles.disclaimerText}>
                        ConsultmyFinance este o platformă educațională și de monitorizare financiară. Nu oferim
                        consultanță financiară, de investiții sau legală reglementată. Toate calculele
                        și analizele sunt estimative și au scop pur informativ.
                    </Text>
                    <Text style={styles.disclaimerText}>
                        Înainte de a lua orice decizie financiară majoră, vă recomandăm consultarea unui
                        profesionist autorizat.
                    </Text>
                </View>

                <View style={styles.linksSection}>
                    <TouchableOpacity
                        style={styles.linkItem}
                        onPress={() => router.push('/terms-conditions')}
                    >
                        <View style={styles.linkLeft}>
                            <FileText size={20} color={colors.primary} />
                            <Text style={styles.linkText}>Termeni și Condiții</Text>
                        </View>
                        <ExternalLink size={16} color={colors.muted} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.linkItem}
                        onPress={() => router.push('/privacy-policy')}
                    >
                        <View style={styles.linkLeft}>
                            <Shield size={20} color={colors.primary} />
                            <Text style={styles.linkText}>Politica de Confidențialitate</Text>
                        </View>
                        <ExternalLink size={16} color={colors.muted} />
                    </TouchableOpacity>
                </View>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>Creat cu ❤️ pentru viitorul tău financiar.</Text>
                    <Text style={styles.copyright}>© 2026 ConsultmyFinance. Toate drepturile rezervate.</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        backgroundColor: colors.card,
        borderBottomWidth: 1,
        borderBottomColor: colors.border
    },
    backBtn: { padding: 8, marginLeft: -8, marginRight: 12 },
    headerTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
    scrollContent: { padding: 24, paddingBottom: 60 },
    logoSection: {
        alignItems: 'center',
        marginBottom: 32,
    },
    logoContainer: {
        width: 100,
        height: 100,
        backgroundColor: colors.card,
        borderRadius: 24,
        marginBottom: 16,
        padding: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
        borderWidth: 1,
        borderColor: colors.border,
    },
    logo: { width: '100%', height: '100%' },
    appName: { fontSize: 24, fontWeight: '900', color: colors.text, marginBottom: 4 },
    version: { fontSize: 13, color: colors.muted, fontWeight: '600' },
    section: { marginBottom: 32 },
    sectionTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 12 },
    description: { fontSize: 15, color: colors.muted, lineHeight: 24, fontWeight: '500' },
    disclaimerBox: {
        backgroundColor: colors.warning + '10',
        padding: 20,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.warning + '30',
        marginBottom: 32,
    },
    disclaimerHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
    disclaimerTitle: { fontSize: 12, fontWeight: '900', color: colors.warning, letterSpacing: 1 },
    disclaimerText: { fontSize: 13, color: colors.text, lineHeight: 20, fontWeight: '600', marginBottom: 8 },
    linksSection: { gap: 12, marginBottom: 40 },
    linkItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: colors.card,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: colors.border,
    },
    linkLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    linkText: { fontSize: 16, fontWeight: '700', color: colors.text },
    footer: { alignItems: 'center' },
    footerText: { fontSize: 14, color: colors.muted, marginBottom: 4, fontWeight: '500' },
    copyright: { fontSize: 12, color: colors.muted, opacity: 0.7 }
});
