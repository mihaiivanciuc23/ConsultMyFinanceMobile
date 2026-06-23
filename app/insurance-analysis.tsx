import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import ScheduleConsultation from '@/presentation/components/ScheduleConsultation';
import { z } from 'zod';
import { ShieldCheck, HeartPulse, Home, BrainCircuit } from 'lucide-react-native';
import { LegalDisclaimer } from '@/presentation/components/LegalDisclaimer';

// Schema for AI Output
const InsuranceSchema = z.object({
    currency: z.string(),
    lifeNeed: z.number(),
    healthNeed: z.number(),
    propertyNeed: z.number(),
    recommendedPackages: z.array(z.object({
        type: z.enum(['life', 'health', 'property']),
        level: z.enum(['basic', 'standard', 'complet']),
        coverage: z.number(),
        monthlyPremium: z.number(),
        benefits: z.array(z.string()).optional()
    })),
    monthlyPremiums: z.object({
        life: z.number(),
        health: z.number(),
        property: z.number()
    }),
    totalPremium: z.number(),
    offline: z.boolean(),
    rationale: z.string()
});

export default function InsuranceAnalysis() {
    const [formData, setFormData] = useState({
        monthlyIncome: '',
        monthlyExpenses: '',
        familySize: '',
        averageAge: '',
        propertyValue: '',
        hasVehicle: false
    });

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<z.infer<typeof InsuranceSchema> | null>(null);
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    const handleCalculate = async () => {
        setLoading(true);
        try {
            await new Promise(resolve => setTimeout(resolve, 1500));

            const inc = parseFloat(formData.monthlyIncome) || 0;
            const propValue = parseFloat(formData.propertyValue) || 0;

            setResult({
                currency: 'RON',
                lifeNeed: inc * 12 * 10,
                healthNeed: 50000,
                propertyNeed: propValue,
                recommendedPackages: [
                    { type: 'life', level: 'standard', coverage: inc * 120, monthlyPremium: Math.round(inc * 0.05), benefits: ['Deces', 'Invaliditate', 'Boli Grave'] },
                    { type: 'health', level: 'basic', coverage: 100000, monthlyPremium: 120, benefits: ['Spitalizare', 'Intervenții Chirurgicale'] },
                    { type: 'property', level: 'standard', coverage: propValue, monthlyPremium: Math.round(propValue * 0.001 / 12), benefits: ['Incendiu', 'Calamități', 'Furt'] }
                ],
                monthlyPremiums: {
                    life: Math.round(inc * 0.05),
                    health: 120,
                    property: Math.round(propValue * 0.001 / 12)
                },
                totalPremium: Math.round(inc * 0.05) + 120 + Math.round(propValue * 0.001 / 12),
                offline: true,
                rationale: `Analiza indică un necesar de protecție bazat pe venitul tău și pe valoarea activelor deținute.`
            });
        } catch (error) {
            console.error('AI Calculation failed', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
            {!result ? (
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Input Analiză Asigurări</Text>
                    <View style={styles.row}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Venit Lunar (RON)</Text>
                            <TextInput style={styles.input} value={formData.monthlyIncome} onChangeText={(t: string) => setFormData({ ...formData, monthlyIncome: t })} keyboardType="numeric" placeholder="5000" placeholderTextColor={colors.muted} />
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Cheltuieli (RON)</Text>
                            <TextInput style={styles.input} value={formData.monthlyExpenses} onChangeText={(t: string) => setFormData({ ...formData, monthlyExpenses: t })} keyboardType="numeric" placeholder="3000" placeholderTextColor={colors.muted} />
                        </View>
                    </View>
                    <View style={styles.row}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Membri Familie</Text>
                            <TextInput style={styles.input} value={formData.familySize} onChangeText={(t: string) => setFormData({ ...formData, familySize: t })} keyboardType="numeric" placeholder="3" placeholderTextColor={colors.muted} />
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Vârstă Medie</Text>
                            <TextInput style={styles.input} value={formData.averageAge} onChangeText={(t: string) => setFormData({ ...formData, averageAge: t })} keyboardType="numeric" placeholder="35" placeholderTextColor={colors.muted} />
                        </View>
                    </View>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Valoare Proprietate (RON)</Text>
                        <TextInput style={styles.input} value={formData.propertyValue} onChangeText={(t: string) => setFormData({ ...formData, propertyValue: t })} keyboardType="numeric" placeholder="500000" placeholderTextColor={colors.muted} />
                    </View>

                    <TouchableOpacity style={styles.btn} onPress={handleCalculate} disabled={loading}>
                        {loading ? <ActivityIndicator color="white" /> : (
                            <>
                                <BrainCircuit size={20} color="white" />
                                <Text style={styles.btnText}>Calculează Necesar Asigurări</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            ) : (
                <View>
                    <View style={styles.aiBadge}>
                        <BrainCircuit size={16} color="white" />
                        <Text style={styles.aiBadgeText}>Analiză Algoritmică • Offline Mode</Text>
                    </View>

                    <View style={styles.summaryCard}>
                        <Text style={styles.summaryTitle}>Recomandare Personalizată</Text>
                        <Text style={styles.rationale}>{result.rationale}</Text>
                        <View style={styles.totalRow}>
                            <Text style={styles.totalLabel}>Investiție Totală Estimată:</Text>
                            <Text style={styles.totalValue}>{result.totalPremium} RON / lună</Text>
                        </View>
                    </View>

                    <Text style={styles.subHeader}>Pachete Recomandate</Text>

                    {result.recommendedPackages.map((pkg: any, idx: number) => (
                        <View key={idx} style={styles.packageCard}>
                            <View style={styles.pkgHeader}>
                                {pkg.type === 'life' && <HeartPulse size={24} color={colors.error} />}
                                {pkg.type === 'health' && <ShieldCheck size={24} color={colors.success} />}
                                {pkg.type === 'property' && <Home size={24} color={colors.primary} />}
                                <View>
                                    <Text style={styles.pkgType}>
                                        {pkg.type === 'life' ? 'Asigurare Viață' : pkg.type === 'health' ? 'Sănătate' : 'Locuință'}
                                    </Text>
                                    <Text style={styles.pkgLevel}>{pkg.level.toUpperCase()}</Text>
                                </View>
                                <Text style={styles.pkgPremium}>{pkg.monthlyPremium} RON</Text>
                            </View>
                            <View style={styles.divider} />
                            <Text style={styles.coverage}>Acoperire: {pkg.coverage.toLocaleString()} RON</Text>
                            {pkg.benefits && pkg.benefits.length > 0 && (
                                <View style={{ marginTop: 12 }}>
                                    {pkg.benefits.map((b: string, i: number) => (
                                        <Text key={i} style={styles.benefit}>• {b}</Text>
                                    ))}
                                </View>
                            )}
                        </View>
                    ))}

                    <TouchableOpacity onPress={() => setResult(null)} style={{ padding: 24, alignItems: 'center' }}>
                        <Text style={{ color: colors.muted, fontWeight: '700' }}>Recalculează Analiza</Text>
                    </TouchableOpacity>
                </View>
            )}

            <Text style={[styles.disclaimer, { marginTop: 12, marginBottom: -10 }]}>
                Prin programarea unei consultanțe, datele introduse în simulator vor fi transmise consultantului pentru a-ți oferi o analiză personalizată.
            </Text>

            <LegalDisclaimer />

            {result && <ScheduleConsultation inputs={formData} calculatorData={result} />}
        </ScrollView>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background, padding: 16 },
    card: { backgroundColor: colors.card, padding: 24, borderRadius: 24, borderWidth: 1, borderColor: colors.border },
    sectionTitle: { fontSize: 20, fontWeight: '800', marginBottom: 20, color: colors.text },
    row: { flexDirection: 'row', gap: 16 },
    inputGroup: { flex: 1, marginBottom: 16 },
    label: { fontSize: 13, color: colors.muted, marginBottom: 8, fontWeight: '700' },
    input: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, padding: 14, borderRadius: 12, fontSize: 16, color: colors.text },
    btn: { backgroundColor: colors.primary, padding: 18, borderRadius: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 12 },
    btnText: { color: 'white', fontWeight: '800', fontSize: 16 },
    aiBadge: { flexDirection: 'row', alignSelf: 'center', backgroundColor: colors.secondary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, gap: 8, marginBottom: 16 },
    aiBadgeText: { color: 'white', fontWeight: '700', fontSize: 12 },
    summaryCard: { backgroundColor: colors.card, padding: 24, borderRadius: 24, marginBottom: 24, borderWidth: 1, borderColor: colors.border },
    summaryTitle: { fontSize: 20, fontWeight: '800', marginBottom: 12, color: colors.text },
    rationale: { color: colors.muted, lineHeight: 22, marginBottom: 20, fontSize: 15 },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 20, borderTopWidth: 1, borderTopColor: colors.border },
    totalLabel: { fontWeight: '700', color: colors.text },
    totalValue: { fontWeight: '900', fontSize: 20, color: colors.primary },
    subHeader: { fontSize: 18, fontWeight: '800', marginBottom: 16, marginLeft: 4, color: colors.text },
    packageCard: { backgroundColor: colors.card, padding: 20, borderRadius: 24, marginBottom: 16, borderWidth: 1, borderColor: colors.border },
    pkgHeader: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    pkgType: { fontWeight: '800', fontSize: 17, color: colors.text },
    pkgLevel: { fontSize: 11, color: colors.muted, fontWeight: '800', textTransform: 'uppercase' },
    pkgPremium: { marginLeft: 'auto', fontWeight: '900', fontSize: 20, color: colors.primary },
    divider: { height: 1, backgroundColor: colors.border, marginVertical: 16 },
    coverage: { fontSize: 15, fontWeight: '700', color: colors.text },
    benefit: { fontSize: 13, color: colors.muted, marginTop: 4, fontWeight: '500' },
    disclaimer: { fontSize: 11, color: colors.muted, textAlign: 'center', marginTop: 24, fontStyle: 'italic', lineHeight: 16, paddingHorizontal: 20 }
});
