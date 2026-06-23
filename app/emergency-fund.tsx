import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { CircleDollarSign } from 'lucide-react-native';
import ScheduleConsultation from '@/presentation/components/ScheduleConsultation';
import { LegalDisclaimer } from '@/presentation/components/LegalDisclaimer';
import { SimulatorDepozit, SimulatorPlanAcumulare } from '@/domain/FinancialSimulators';
import { CONFIG_SIGNAL_IDUNA } from '@/domain/PartnerConfigs';

export default function EmergencyFund() {
    const [expenses, setExpenses] = useState(''); // RON
    const [months, setMonths] = useState('');
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    const calculate = () => {
        const monthlyExp = parseFloat(expenses) || 0;
        const targetMonths = parseFloat(months) || 6;
        const totalTarget = monthlyExp * targetMonths;

        // Strategy: 50% Liquidity (Deposit 3%), 50% Investment (Optimizat)
        const liquidityPart = totalTarget * 0.5;
        const investmentPart = totalTarget * 0.5;

        // Calculăm câștigul pentru 1 an folosind simulatoarele
        const depozitLichiditate = new SimulatorDepozit({
            suma_initiala: liquidityPart,
            suma_lunara: 0,
            durata_economisirii: 12,
            dobanda_anuala: 0.03,
            impozit: 0,
            comision_admin_lunar: 0,
        });
        const gainLiquid = depozitLichiditate.get_sold_final() - liquidityPart;

        const planInvestitie = new SimulatorPlanAcumulare({
            depunere_unica: investmentPart,
            suma_economisire: 0,
            durata_contractului: 12,
            evolutie_anuala: 0.10,
            // Uses real partner fees
            ...CONFIG_SIGNAL_IDUNA,
            impozit: 0,
        });
        const gainInvest = planInvestitie.get_sold_final() - investmentPart;

        const totalGain = gainLiquid + gainInvest;

        return { totalTarget, liquidityPart, investmentPart, totalGain };
    };

    const res = calculate();

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
            <View style={styles.inputCard}>
                <Text style={styles.sectionTitle}>Calculator Fond Urgență</Text>
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Cheltuieli Lunare (RON)</Text>
                    <TextInput
                        style={styles.input}
                        value={expenses}
                        onChangeText={setExpenses}
                        keyboardType="numeric"
                        placeholder="e.g. 5000"
                        placeholderTextColor={colors.muted}
                    />
                </View>
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Luni de Acoperire (3-12)</Text>
                    <TextInput
                        style={styles.input}
                        value={months}
                        onChangeText={setMonths}
                        keyboardType="numeric"
                        placeholder="6"
                        placeholderTextColor={colors.muted}
                    />
                </View>
            </View>

            <Text style={styles.header}>Țintă Totală: {res.totalTarget.toLocaleString()} RON</Text>

            <View style={styles.strategyCard}>
                <Text style={styles.strategyTitle}>Strategie Mixtă Recomandată</Text>

                <View style={styles.splitRow}>
                    <View style={[styles.splitItem, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
                        <Text style={[styles.splitVal, { color: colors.text }]}>{res.liquidityPart.toLocaleString()} RON</Text>
                        <Text style={[styles.splitLabel, { color: colors.muted }]}>50% Lichiditate</Text>
                        <Text style={[styles.splitSub, { color: colors.muted }]}>Depozit Flexibil</Text>
                    </View>
                    <View style={[styles.splitItem, { backgroundColor: colors.primary + '15', borderColor: colors.primary, borderWidth: 1 }]}>
                        <Text style={[styles.splitVal, { color: colors.primary }]}>{res.investmentPart.toLocaleString()} RON</Text>
                        <Text style={[styles.splitLabel, { color: colors.primary }]}>50% Optimizat</Text>
                        <Text style={[styles.splitSub, { color: colors.primary }]}>randament superior</Text>
                    </View>
                </View>

                <View style={styles.gainBox}>
                    <CircleDollarSign color={colors.success} size={20} style={{ marginRight: 8 }} />
                    <Text style={styles.gainText}>
                        Randament anual estimat: +{res.totalGain.toFixed(0)} RON
                    </Text>
                </View>
            </View>

            <LegalDisclaimer />

            <Text style={[styles.disclaimer, { marginTop: 12, marginBottom: -10 }]}>
                Prin programarea unei consultanțe, datele introduse în simulator vor fi transmise consultantului pentru a-ți oferi o analiză personalizată.
            </Text>

            <ScheduleConsultation
                inputs={{ expenses, months }}
                calculatorData={{
                    totalTarget: res.totalTarget,
                    estimatedGain: res.totalGain.toFixed(0)
                }}
            />
        </ScrollView>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background, padding: 20 },
    inputCard: { backgroundColor: colors.card, padding: 24, borderRadius: 20, marginBottom: 24, borderWidth: 1, borderColor: colors.border },
    sectionTitle: { fontSize: 18, fontWeight: '800', marginBottom: 20, color: colors.text },
    inputGroup: { marginBottom: 16 },
    label: { fontSize: 13, color: colors.muted, marginBottom: 8, fontWeight: '700', textTransform: 'uppercase' },
    input: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, padding: 14, borderRadius: 12, fontSize: 16, color: colors.text },
    header: { fontSize: 22, fontWeight: '800', marginBottom: 24, color: colors.text, textAlign: 'center' },
    strategyCard: { backgroundColor: colors.card, padding: 24, borderRadius: 20, borderWidth: 1, borderColor: colors.border },
    strategyTitle: { fontSize: 16, fontWeight: '800', marginBottom: 20, color: colors.text },
    splitRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
    splitItem: { flex: 1, padding: 16, borderRadius: 16, alignItems: 'center' },
    splitVal: { fontSize: 17, fontWeight: '800', marginBottom: 4 },
    splitLabel: { fontSize: 12, fontWeight: '700', marginBottom: 2 },
    splitSub: { fontSize: 10, fontWeight: '500' },
    gainBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.success + '15', padding: 16, borderRadius: 12 },
    gainText: { color: colors.success, fontWeight: '800', fontSize: 14 },
    disclaimer: { fontSize: 11, color: colors.muted, textAlign: 'center', marginTop: 24, fontStyle: 'italic', lineHeight: 16 }
});
