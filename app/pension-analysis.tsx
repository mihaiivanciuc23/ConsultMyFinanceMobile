import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { useGamification } from '@/presentation/contexts/GamificationContext';
import ScheduleConsultation from '@/presentation/components/ScheduleConsultation';
import { SimulatorPlanAcumulare, FrecventaEconomisire } from '@/domain/FinancialSimulators';
import { CONFIG_SIGNAL_IDUNA } from '@/domain/PartnerConfigs';
import { LegalDisclaimer } from '@/presentation/components/LegalDisclaimer';

export default function PensionAnalysis() {
    const [currentAge, setCurrentAge] = useState('');
    const [contribution, setContribution] = useState(''); // RON
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);
    const { completeChallenge } = useGamification();
    const retirementAge = 65;

    React.useEffect(() => {
        if (currentAge && contribution) {
            completeChallenge(2, 15);
        }
    }, [currentAge, contribution]);

    const calculate = () => {
        const years = retirementAge - (parseInt(currentAge) || 30);
        const monthly = parseFloat(contribution) || 0;
        const n = Math.max(0, years);

        const labels = [];
        const data1 = [];
        const data2 = [];

        for (let i = 0; i <= n; i += Math.max(1, Math.floor(n / 5))) {
            labels.push(`${i}y`);

            const planConservativ = new SimulatorPlanAcumulare({
                suma_economisire: monthly,
                durata_contractului: i * 12,
                evolutie_anuala: 0.02,
                comision_alocare: 0,
                comision_administrare_procent: 0,
                impozit: 0,
                frecventa_economisire: FrecventaEconomisire.LUNAR,
            });
            const fv1 = planConservativ.get_sold_final();
            data1.push(fv1 / 1000);

            const planOptimizat = new SimulatorPlanAcumulare({
                suma_economisire: monthly,
                durata_contractului: i * 12,
                evolutie_anuala: 0.10,
                ...CONFIG_SIGNAL_IDUNA,
                frecventa_economisire: FrecventaEconomisire.LUNAR,
            });
            const fv2 = planOptimizat.get_sold_final();
            data2.push(fv2 / 1000);
        }

        const totalYears = n;
        const finalFV1 = data1[data1.length - 1] * 1000;
        const finalFV2 = data2[data2.length - 1] * 1000;
        const drawdownMonths = 20 * 12;

        const monthlyIncomeConservator = finalFV1 / drawdownMonths;
        const monthlyIncomeOptimizat = finalFV2 / drawdownMonths;

        return { labels, data1, data2, monthlyIncomeConservator, monthlyIncomeOptimizat, years: totalYears };
    };

    const res = calculate();

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
            <View style={styles.inputCard}>
                <Text style={styles.sectionTitle}>Planificare Pensie</Text>
                <View style={styles.row}>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Vârstă actuală</Text>
                        <TextInput
                            style={styles.input}
                            value={currentAge}
                            onChangeText={setCurrentAge}
                            keyboardType="numeric"
                            placeholder="30"
                            placeholderTextColor={colors.muted}
                        />
                    </View>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Contribuție Lunară (RON)</Text>
                        <TextInput
                            style={styles.input}
                            value={contribution}
                            onChangeText={setContribution}
                            keyboardType="numeric"
                            placeholder="500"
                            placeholderTextColor={colors.muted}
                        />
                    </View>
                </View>
            </View>

            <Text style={styles.header}>Proiecție în {res.years} ani (k RON)</Text>

            <View style={styles.chartWrapper}>
                <LineChart
                    data={{
                        labels: res.labels,
                        datasets: [
                            { data: res.data1, color: () => colors.muted, strokeWidth: 2 },
                            { data: res.data2, color: () => colors.primary, strokeWidth: 3 }
                        ],
                        legend: ["Conservator (2%)", "Optimizat"]
                    }}
                    width={Dimensions.get("window").width - 40}
                    height={220}
                    chartConfig={{
                        backgroundColor: colors.background,
                        backgroundGradientFrom: colors.card,
                        backgroundGradientTo: colors.card,
                        decimalPlaces: 0,
                        color: (opacity = 1) => isDarkMode ? `rgba(255, 255, 255, ${opacity})` : `rgba(0, 0, 0, ${opacity})`,
                        labelColor: (opacity = 1) => colors.muted,
                        style: { borderRadius: 16 },
                        propsForDots: { r: "4", strokeWidth: "2", stroke: colors.primary }
                    }}
                    bezier
                    style={{ marginVertical: 8, borderRadius: 16 }}
                />
            </View>

            <Text style={styles.header}>Venit Lunar (Timp de 20 ani)</Text>

            <View style={styles.comparisonContainer}>
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Conservator (Bancă)</Text>
                    <Text style={styles.amount}>{res.monthlyIncomeConservator.toFixed(0)} RON</Text>
                    <Text style={styles.perMonth}>/ lună</Text>
                </View>

                <View style={[styles.card, styles.highlight]}>
                    <Text style={[styles.cardTitle, { color: colors.primary }]}>Plan Optimizat</Text>
                    <Text style={[styles.amount, { color: colors.primary }]}>{res.monthlyIncomeOptimizat.toFixed(0)} RON</Text>
                    <Text style={[styles.perMonth, { color: colors.primary }]}>/ lună</Text>
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>+{((res.monthlyIncomeOptimizat / (res.monthlyIncomeConservator || 1) - 1) * 100).toFixed(0)}% Mai mult</Text>
                    </View>
                </View>
            </View>

            <View style={styles.resultCard}>
                <Text style={styles.resTitle}>Capital Total Acumulat (Optimizat)</Text>
                <Text style={styles.resValue}>{(res.data2[res.data2.length - 1] * 1000).toLocaleString()} RON</Text>
                <Text style={styles.resSub}>vs {(res.data1[res.data1.length - 1] * 1000).toLocaleString()} RON conservator</Text>
            </View>

            <Text style={[styles.disclaimer, { marginTop: 12, marginBottom: -10 }]}>
                Prin programarea unei consultanțe, datele introduse în simulator vor fi transmise consultantului pentru a-ți oferi o analiză personalizată.
            </Text>

            <LegalDisclaimer />

            <ScheduleConsultation
                inputs={{ currentAge, contribution }}
                calculatorData={{
                    finalAmount: (res.data2[res.data2.length - 1] * 1000).toFixed(0),
                    monthlyIncome: res.monthlyIncomeOptimizat.toFixed(0),
                    years: res.years
                }}
            />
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
    row: { flexDirection: 'row', gap: 16, alignItems: 'flex-end' },
    header: { fontSize: 18, fontWeight: '700', marginBottom: 16, color: colors.text, textAlign: 'center' },
    chartWrapper: { alignItems: 'center', marginBottom: 24 },
    comparisonContainer: { flexDirection: 'row', gap: 12, marginBottom: 24 },
    card: { flex: 1, backgroundColor: colors.card, padding: 16, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
    highlight: { borderColor: colors.primary, borderWidth: 2, backgroundColor: colors.primary + '10' },
    cardTitle: { fontSize: 12, color: colors.muted, marginBottom: 8, fontWeight: '700', textAlign: 'center' },
    amount: { fontSize: 22, fontWeight: '900', color: colors.text },
    perMonth: { fontSize: 12, color: colors.muted, marginTop: 2 },
    badge: { marginTop: 12, backgroundColor: colors.primary, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    badgeText: { color: 'white', fontSize: 11, fontWeight: '800' },
    resultCard: { backgroundColor: colors.card, padding: 24, borderRadius: 24, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
    resTitle: { color: colors.muted, fontSize: 14, fontWeight: '600', marginBottom: 8 },
    resValue: { color: colors.primary, fontSize: 32, fontWeight: '900', marginBottom: 8 },
    resSub: { color: colors.muted, textAlign: 'center', fontSize: 13, lineHeight: 18 },
    disclaimer: { fontSize: 11, color: colors.muted, textAlign: 'center', marginTop: 24, fontStyle: 'italic', lineHeight: 16 },
});
