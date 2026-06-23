import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { ShieldCheck } from 'lucide-react-native';
import ScheduleConsultation from '@/presentation/components/ScheduleConsultation';
import { SimulatorPlanAcumulare, FrecventaEconomisire } from '@/domain/FinancialSimulators';
import { CONFIG_SIGNAL_IDUNA } from '@/domain/PartnerConfigs';
import { LegalDisclaimer } from '@/presentation/components/LegalDisclaimer';

export default function EducationAnalysis() {
    const [childAge, setChildAge] = useState('');
    const [targetAmount, setTargetAmount] = useState(''); // RON for university
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    const calculate = () => {
        const years = 18 - (parseInt(childAge) || 5);
        const target = parseFloat(targetAmount) || 50000;

        if (years <= 0) return { monthlyStandard: 0, monthlyOptimized: 0, years: 0 };

        const n = years * 12;

        const rate1 = 0.02 / 12;
        const monthlyStandard = (target * rate1) / (Math.pow(1 + rate1, n) - 1);

        const rate2 = 0.10 / 12;
        const monthlyOptimized = (target * rate2) / (Math.pow(1 + rate2, n) - 1);

        return { monthlyStandard, monthlyOptimized, years };
    };

    const res = calculate();

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
            <View style={styles.inputCard}>
                <Text style={styles.sectionTitle}>Plan Educație</Text>
                <View style={styles.row}>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Vârstă Copil</Text>
                        <TextInput
                            style={styles.input}
                            value={childAge}
                            onChangeText={setChildAge}
                            keyboardType="numeric"
                            placeholder="5"
                            placeholderTextColor={colors.muted}
                        />
                    </View>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Obiectiv (RON)</Text>
                        <TextInput
                            style={styles.input}
                            value={targetAmount}
                            onChangeText={setTargetAmount}
                            keyboardType="numeric"
                            placeholder="100000"
                            placeholderTextColor={colors.muted}
                        />
                    </View>
                </View>
            </View>

            <Text style={styles.header}>Economisire pe {res.years} ani</Text>

            <View style={styles.comparisonContainer}>
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Depozit Clasic (2%)</Text>
                    <Text style={styles.amount}>{res.monthlyStandard.toFixed(0)} RON</Text>
                    <Text style={styles.perMonth}>/ lună</Text>
                </View>

                <View style={[styles.card, styles.highlight]}>
                    <Text style={[styles.cardTitle, { color: colors.primary }]}>Plan Reglementat Optimizat</Text>
                    <Text style={[styles.amount, { color: colors.primary }]}>{res.monthlyOptimized.toFixed(0)} RON</Text>
                    <Text style={[styles.perMonth, { color: colors.primary }]}>/ lună</Text>
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>Economie: {(res.monthlyStandard - res.monthlyOptimized).toFixed(0)} RON/lună</Text>
                    </View>
                </View>
            </View>

            <View style={styles.infoBox}>
                <ShieldCheck size={24} color={colors.success} />
                <Text style={styles.infoText}>
                    Planul optimizat oferă randament superior și protecție financiară pentru copil în cazul unor evenimente neprevăzute.
                </Text>
            </View>

            <Text style={[styles.disclaimer, { marginTop: 12, marginBottom: -10 }]}>
                Prin programarea unei consultanțe, datele introduse în simulator vor fi transmise consultantului pentru a-ți oferi o analiză personalizată.
            </Text>

            <LegalDisclaimer />

            <ScheduleConsultation inputs={{ childAge, targetAmount }} calculatorData={res} />
        </ScrollView>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background, padding: 20 },
    inputCard: { backgroundColor: colors.card, padding: 20, borderRadius: 20, marginBottom: 24, borderWidth: 1, borderColor: colors.border },
    sectionTitle: { fontSize: 18, fontWeight: '800', marginBottom: 16, color: colors.text },
    inputGroup: { marginBottom: 16 },
    label: { fontSize: 13, color: colors.muted, marginBottom: 8, fontWeight: '600' },
    input: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, padding: 14, borderRadius: 12, fontSize: 16, color: colors.text },
    row: { flexDirection: 'row', gap: 16 },
    header: { fontSize: 18, fontWeight: '700', marginBottom: 20, color: colors.text, textAlign: 'center' },
    comparisonContainer: { gap: 16 },
    card: { backgroundColor: colors.card, padding: 24, borderRadius: 20, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
    highlight: { borderColor: colors.primary, borderWidth: 2, backgroundColor: colors.primary + '10' },
    cardTitle: { fontSize: 14, color: colors.muted, marginBottom: 12, fontWeight: '600', textAlign: 'center' },
    amount: { fontSize: 32, fontWeight: '900', color: colors.text },
    perMonth: { fontSize: 14, color: colors.muted, marginTop: 4 },
    badge: { marginTop: 16, backgroundColor: colors.primary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
    badgeText: { color: 'white', fontSize: 12, fontWeight: '800' },
    infoBox: { marginTop: 32, flexDirection: 'row', gap: 16, backgroundColor: colors.success + '15', padding: 20, borderRadius: 20, alignItems: 'center' },
    infoText: { flex: 1, color: colors.success, fontSize: 14, fontWeight: '600', lineHeight: 20 },
    disclaimer: { fontSize: 11, color: colors.muted, textAlign: 'center', marginTop: 32, fontStyle: 'italic', lineHeight: 16 }
});
