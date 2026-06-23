import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { Info } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export const LegalDisclaimer: React.FC = () => {
    const router = useRouter();
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Info size={14} color={colors.muted} />
                <Text style={styles.title}>NOTĂ IMPORTANTĂ</Text>
            </View>

            <Text style={styles.content}>
                Rezultatele afișate sunt simulări informative și nu constituie consultanță financiară. Nu ne asumăm răspunderea pentru eventuale pierderi.
            </Text>

            <View style={styles.snapshot}>
                <Text style={styles.snapshotText}>
                    Simulare efectuată la data de {new Date().toLocaleDateString('ro-RO')} conform algoritmului v1.1.
                </Text>
                <Text style={styles.snapshotText}>
                    Date bazate pe indicii furnizați de BNR/INS la data de 16.02.2026.
                </Text>
            </View>

            <TouchableOpacity onPress={() => router.push('/terms-conditions')}>
                <Text style={styles.link}>Vezi Termeni și Condiții Complete</Text>
            </TouchableOpacity>
        </View>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    container: {
        padding: 16,
        backgroundColor: colors.card,
        borderRadius: 12,
        marginTop: 24,
        borderWidth: 1,
        borderColor: colors.border,
        borderStyle: 'dashed',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8,
    },
    title: {
        fontSize: 10,
        fontWeight: '800',
        color: colors.muted,
        letterSpacing: 1,
    },
    content: {
        fontSize: 12,
        lineHeight: 18,
        color: colors.muted,
        fontWeight: '500',
    },
    link: {
        fontSize: 11,
        color: colors.primary,
        fontWeight: '700',
        marginTop: 10,
        textDecorationLine: 'underline',
    },
    snapshot: {
        marginTop: 12,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        opacity: 0.8,
    },
    snapshotText: {
        fontSize: 9,
        color: colors.muted,
        fontStyle: 'italic',
        lineHeight: 14,
    }
});
