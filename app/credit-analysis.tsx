import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { TrendingUp, AlertCircle } from 'lucide-react-native';
import { useGamification } from '@/presentation/contexts/GamificationContext';
import ScheduleConsultation from '@/presentation/components/ScheduleConsultation';
import { SimulatorCredit, ModRambursare, SimulatorPlanAcumulare } from '@/domain/FinancialSimulators';
import { CONFIG_SIGNAL_IDUNA } from '@/domain/PartnerConfigs';
import { LegalDisclaimer } from '@/presentation/components/LegalDisclaimer';

export default function CreditAnalysis() {
    const [amount, setAmount] = useState(''); // Euro
    const [period, setPeriod] = useState(''); // Years
    const [interest, setInterest] = useState(''); // Standard Interest %
    const [monthlyExtra, setMonthlyExtra] = useState(''); // Extra monthly available (RON)
    const [netIncome, setNetIncome] = useState('');
    const [dependents, setDependents] = useState('0');
    const [seniority, setSeniority] = useState('');
    const [ageSim, setAgeSim] = useState('');
    const [isMarried, setIsMarried] = useState('Nu');
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);
    const { completeChallenge } = useGamification();

    React.useEffect(() => {
        if (amount && period && interest) {
            completeChallenge(4, 10);
        }
    }, [amount, period, interest]);

    const calculate = () => {
        const P = parseFloat(amount) || 0;
        const annualRate = (parseFloat(interest) || 0) / 100;
        const years = parseFloat(period) || 0;
        const n = years * 12;
        const extraRon = parseFloat(monthlyExtra) || 0;
        const extra = extraRon / 5; // Convert RON input to EUR for calculation

        if (P === 0 || n === 0) return {
            monthlyPayment: 0,
            totalPaid: 0,
            savedInterest: 0,
            investmentGain: 0,
            savedInterestHybrid: 0,
            investmentGainHybrid: 0,
            benefitDiff: 0,
            yearsFaster: 0,
            yearsFasterExtra: 0,
            yearsFasterHybrid: 0,
            foundPayoff: false
        };

        // Scenario 1: Credit normal (fără plată anticipată)
        const creditNormal = new SimulatorCredit({
            suma_imprumutata: P,
            perioada_rambursare: n,
            rata_dobanzii_actuala: annualRate,
            mod_rambursare: ModRambursare.ANUITATI_CONSTANTE,
        });
        const rezumatNormal = creditNormal.get_rezumat();
        const monthlyPayment = rezumatNormal.rata_lunara_medie;
        const totalInterestClassic = rezumatNormal.total_dobanda;

        // Scenario 2: Plată anticipată completă (toți banii extra)
        const creditExtra = new SimulatorCredit({
            suma_imprumutata: P,
            perioada_rambursare: n,
            rata_dobanzii_actuala: annualRate,
            mod_rambursare: ModRambursare.ANUITATI_CONSTANTE,
            rambursare_anticipata_lunara: extra,
        });
        const rateExtra = creditExtra.genereaza_grafic_amortizare();
        const payoffExtra = rateExtra.findIndex(r => r.sold_final === 0) + 1 || n;
        const totalPaidExtra = rateExtra.slice(0, payoffExtra).reduce((sum, r) => sum + r.total_plata + r.rambursare_anticipata, 0);
        const savedInterest = Math.max(0, totalInterestClassic - (totalPaidExtra - P));

        // Scenario 3: Investiție completă (toți banii extra)
        const planInvestitie = new SimulatorPlanAcumulare({
            suma_economisire: extra,
            durata_contractului: n,
            evolutie_anuala: 0.10,
            // Uses real partner fees
            ...CONFIG_SIGNAL_IDUNA,
            impozit: 0,
        });
        const rezumatInvestitie = planInvestitie.get_rezumat();
        const investmentGain = rezumatInvestitie.sold_final - rezumatInvestitie.total_economisit;

        // Scenario 4: Strategie mixtă (50% plată anticipată + 50% investiție)
        const creditHybrid = new SimulatorCredit({
            suma_imprumutata: P,
            perioada_rambursare: n,
            rata_dobanzii_actuala: annualRate,
            mod_rambursare: ModRambursare.ANUITATI_CONSTANTE,
            rambursare_anticipata_lunara: extra / 2,
        });
        const rateHybrid = creditHybrid.genereaza_grafic_amortizare();
        const payoffHybrid = rateHybrid.findIndex(r => r.sold_final === 0) + 1 || n;
        const totalPaidHybrid = rateHybrid.slice(0, payoffHybrid).reduce((sum, r) => sum + r.total_plata + r.rambursare_anticipata, 0);
        const savedInterestHybrid = Math.max(0, totalInterestClassic - (totalPaidHybrid - P));

        const planInvestitieHybrid = new SimulatorPlanAcumulare({
            suma_economisire: extra / 2,
            durata_contractului: n,
            evolutie_anuala: 0.10,
            // Uses real partner fees
            ...CONFIG_SIGNAL_IDUNA,
            impozit: 0,
        });
        const rezumatInvestitieHybrid = planInvestitieHybrid.get_rezumat();
        const investmentGainHybrid = rezumatInvestitieHybrid.sold_final - rezumatInvestitieHybrid.total_economisit;

        // Scenario 5: Investiție până la payoff
        const simulatorPayoff = new SimulatorPlanAcumulare({
            suma_economisire: extra,
            durata_contractului: n,
            evolutie_anuala: 0.10,
            ...CONFIG_SIGNAL_IDUNA
        });
        const investmentSchedule = simulatorPayoff.genereaza_grafic_acumulare();

        let loanBal = P;
        let payoffMonths = n;
        let foundPayoff = false;
        let investBal = 0;
        const r = annualRate / 12;

        // Loop through each month
        for (let m = 1; m <= n; m++) {
            const interestPart = loanBal * r;
            const principalPart = monthlyPayment - interestPart;
            loanBal -= principalPart;

            // Get investment value from simulator (Surrender Value, as we liquidate to pay)
            investBal = investmentSchedule[m - 1].valoare_rascumparare;

            if (!foundPayoff && investBal >= loanBal && loanBal > 0) {
                payoffMonths = m;
                foundPayoff = true;
                break; // Found it, stop looping for payoff check
            }
        }

        const yearsFaster = foundPayoff ? (n - payoffMonths) / 12 : 0;
        const yearsFasterExtra = (n - payoffExtra) / 12;
        const yearsFasterHybrid = (n - payoffHybrid) / 12;

        // --- Refined Hybrid "Freedom Date" Logic ---
        const investmentScheduleHybrid = planInvestitieHybrid.genereaza_grafic_acumulare();
        let hybridFreedomMonth = n;
        let hybridFoundFreedom = false;
        let hybridLoanBalAtFreedom = 0;
        let hybridInvestBalAtFreedom = 0;

        for (let m = 0; m < n; m++) {
            const loanBalAtIndex = m < rateHybrid.length ? rateHybrid[m].sold_final : 0;
            const investBalAtIndex = investmentScheduleHybrid[m] ? investmentScheduleHybrid[m].valoare_rascumparare : 0;

            if (!hybridFoundFreedom) {
                if (loanBalAtIndex === 0) {
                    hybridFreedomMonth = m + 1;
                    hybridFoundFreedom = true;
                    hybridLoanBalAtFreedom = 0;
                    hybridInvestBalAtFreedom = investBalAtIndex;
                } else if (investBalAtIndex >= loanBalAtIndex) {
                    hybridFreedomMonth = m + 1;
                    hybridFoundFreedom = true;
                    hybridLoanBalAtFreedom = loanBalAtIndex;
                    hybridInvestBalAtFreedom = investBalAtIndex;
                }
            }
        }

        return {
            monthlyPayment,
            totalPaid: rezumatNormal.total_de_rambursat,
            savedInterest,
            investmentGain,
            savedInterestHybrid,
            investmentGainHybrid,
            benefitDiff: investmentGain - savedInterest,
            yearsFaster,
            yearsFasterExtra,
            yearsFasterHybrid,

            // Scenario 5 Stats (Investment Payoff)
            foundPayoff,
            payoffMonths,
            payoffInvestmentBalance: foundPayoff ? investBal : 0,
            payoffLoanBalance: foundPayoff ? loanBal : 0,
            netSurplus: foundPayoff ? investBal - loanBal : 0,

            // Scenario 2 Stats (Early Payoff)
            payoffMonthsExtra: payoffExtra,

            // Scenario 4 Stats (Hybrid Freedom)
            hybridFoundFreedom,
            hybridFreedomMonth,
            hybridLoanBalAtFreedom,
            hybridInvestBalAtFreedom,
            hybridNetSurplus: Math.max(0, hybridInvestBalAtFreedom - hybridLoanBalAtFreedom)
        };
    };

    const results = calculate();
    const isFormComplete = !!(amount && period && interest && monthlyExtra && netIncome && seniority && ageSim);

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
            <View style={styles.inputCard}>
                <Text style={styles.sectionTitle}>Detalii Credit</Text>
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Valoare Credit (€)</Text>
                    <TextInput
                        style={styles.input}
                        value={amount}
                        onChangeText={setAmount}
                        keyboardType="numeric"
                        placeholder="100000"
                        placeholderTextColor={colors.muted}
                    />
                </View>
                <View style={styles.row}>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Perioadă (ani)</Text>
                        <TextInput
                            style={styles.input}
                            value={period}
                            onChangeText={setPeriod}
                            keyboardType="numeric"
                            placeholder="30"
                            placeholderTextColor={colors.muted}
                        />
                    </View>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Dobândă Bancă (%)</Text>
                        <TextInput
                            style={styles.input}
                            value={interest}
                            onChangeText={setInterest}
                            keyboardType="numeric"
                            placeholder="6.5"
                            placeholderTextColor={colors.muted}
                        />
                    </View>
                </View>
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Sumă disponibilă pt. economisire (RON)</Text>
                    <TextInput
                        style={[styles.input, { borderColor: colors.primary }]}
                        value={monthlyExtra}
                        onChangeText={setMonthlyExtra}
                        keyboardType="numeric"
                        placeholder="Ex: 500 RON"
                        placeholderTextColor={colors.muted}
                    />
                    <Text style={{ fontSize: 10, color: colors.muted, marginTop: 6 }}>*Calculat automat în EUR la cursul de 1 EUR = 5 RON</Text>
                </View>
            </View>

            {/* Refinancing Suggestion */}
            {parseFloat(interest) > 5.5 && (
                <View style={{ backgroundColor: colors.warning + '15', padding: 16, borderRadius: 16, marginBottom: 24, flexDirection: 'row', gap: 12, alignItems: 'center', borderWidth: 1, borderColor: colors.warning }}>
                    <AlertCircle size={24} color={colors.warning} />
                    <Text style={{ flex: 1, color: colors.text, fontSize: 13, fontWeight: '600', lineHeight: 20 }}>
                        Dobânda actuală este peste 5.5%. Obține o refinanțare la o dobândă mult mai avantajoasă, astfel scăzând creditul destul de semnificativ.
                    </Text>
                </View>
            )}

            <Text style={styles.header}>Ce faci cu banii extra?</Text>

            <View style={styles.comparisonContainer}>
                <View style={styles.scenarioCard}>
                    <Text style={styles.scenarioTitle}>Plată Anticipată</Text>
                    <Text style={styles.scenarioDesc}>Folosești toți banii pentru reducerea creditului (închizi creditul cu {results.yearsFasterExtra.toFixed(1)} ani mai repede).</Text>
                    <View style={styles.divider} />
                    <View style={styles.stat}>
                        <Text style={styles.statLabel}>Dobândă Salvată</Text>
                        <Text style={styles.statValue}>{results.savedInterest.toFixed(0)} €</Text>
                    </View>

                    {/* Freedom Block for Scenario 2 */}
                    <View style={{ marginTop: 16, backgroundColor: colors.background, padding: 12, borderRadius: 12 }}>
                        <Text style={{ fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 8 }}>
                            Momentul Libertății Financiare (Anul {((results.payoffMonthsExtra || 0) / 12).toFixed(1)}):
                        </Text>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                            <Text style={{ fontSize: 12, color: colors.muted }}>Sold Credit Rămas:</Text>
                            <Text style={{ fontSize: 12, fontWeight: '700', color: colors.text }}>0 €</Text>
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                            <Text style={{ fontSize: 12, color: colors.muted }}>Sold Investiție:</Text>
                            <Text style={{ fontSize: 12, fontWeight: '700', color: colors.text }}>0 €</Text>
                        </View>
                        <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 6 }} />
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                            <Text style={{ fontSize: 12, fontWeight: '800', color: colors.text }}>Rămâi cu (Surplus):</Text>
                            <Text style={{ fontSize: 13, fontWeight: '900', color: colors.primary }}>0 €</Text>
                        </View>
                        <Text style={{ fontSize: 10, color: colors.muted, marginTop: 8, fontStyle: 'italic' }}>
                            * Credit achitat integral. Nu există surplus din investiții.
                        </Text>
                    </View>
                </View>

                <View style={[styles.scenarioCard, { borderColor: colors.primary, borderWidth: 1 }]}>
                    <Text style={styles.scenarioTitle}>Strategie Mixtă</Text>
                    <Text style={styles.scenarioDesc}>50% Plată anticipată + 50% Investiție (închizi creditul cu {results.yearsFasterHybrid.toFixed(1)} ani mai repede).</Text>
                    <View style={styles.divider} />
                    <View style={styles.stat}>
                        <Text style={styles.statLabel}>Beneficiu Total</Text>
                        <Text style={[styles.statValue, { color: colors.primary }]}>
                            {((results.savedInterestHybrid + results.investmentGainHybrid).toFixed(0))} €
                        </Text>
                    </View>

                    {/* Freedom Block for Scenario 4 (Hybrid) */}
                    {results.hybridFoundFreedom && (
                        <View style={{ marginTop: 16, backgroundColor: colors.background, padding: 12, borderRadius: 12 }}>
                            <Text style={{ fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 8 }}>
                                Momentul Libertății Financiare (Anul {((results.hybridFreedomMonth || 0) / 12).toFixed(1)}):
                            </Text>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                                <Text style={{ fontSize: 12, color: colors.muted }}>Sold Credit Rămas:</Text>
                                <Text style={{ fontSize: 12, fontWeight: '700', color: colors.error }}>-{(results.hybridLoanBalAtFreedom || 0).toFixed(0)} €</Text>
                            </View>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                                <Text style={{ fontSize: 12, color: colors.muted }}>Sold Investiție:</Text>
                                <Text style={{ fontSize: 12, fontWeight: '700', color: colors.success }}>+{(results.hybridInvestBalAtFreedom || 0).toFixed(0)} €</Text>
                            </View>
                            <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 6 }} />
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                <Text style={{ fontSize: 12, fontWeight: '800', color: colors.text }}>Rămâi cu (Surplus):</Text>
                                <Text style={{ fontSize: 13, fontWeight: '900', color: colors.primary }}>+{(results.hybridNetSurplus || 0).toFixed(0)} €</Text>
                            </View>
                            <Text style={{ fontSize: 10, color: colors.muted, marginTop: 8, fontStyle: 'italic' }}>
                                * În acest moment poți achita integral creditul și rămâi cu surplusul de mai sus.
                            </Text>
                        </View>
                    )}
                </View>

                <View style={[styles.scenarioCard, results.benefitDiff > 0 ? styles.recommended : {}]}>
                    {results.benefitDiff > 0 && (
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>Optim</Text>
                        </View>
                    )}
                    <Text style={styles.scenarioTitle}>Plan Acumulare</Text>
                    <Text style={styles.ulNote}>Randament Superior</Text>
                    <Text style={styles.scenarioDesc}>Investești toată suma disponibilă (închizi creditul cu {results.yearsFaster.toFixed(1)} ani mai repede).</Text>
                    <View style={styles.divider} />

                    <View style={styles.stat}>
                        <Text style={styles.statLabel}>Câștig Investiție</Text>
                        <Text style={[styles.statValue, { color: colors.success }]}>+{results.investmentGain.toFixed(0)} €</Text>
                    </View>

                    {results.foundPayoff && (
                        <View style={{ marginTop: 16, backgroundColor: colors.background, padding: 12, borderRadius: 12 }}>
                            <Text style={{ fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 8 }}>
                                Momentul Libertății Financiare (Anul {((results.payoffMonths || 0) / 12).toFixed(1)}):
                            </Text>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                                <Text style={{ fontSize: 12, color: colors.muted }}>Sold Credit Rămas:</Text>
                                <Text style={{ fontSize: 12, fontWeight: '700', color: colors.error }}>-{(results.payoffLoanBalance || 0).toFixed(0)} €</Text>
                            </View>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                                <Text style={{ fontSize: 12, color: colors.muted }}>Sold Investiție:</Text>
                                <Text style={{ fontSize: 12, fontWeight: '700', color: colors.success }}>+{(results.payoffInvestmentBalance || 0).toFixed(0)} €</Text>
                            </View>
                            <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 6 }} />
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                <Text style={{ fontSize: 12, fontWeight: '800', color: colors.text }}>Rămâi cu (Surplus):</Text>
                                <Text style={{ fontSize: 13, fontWeight: '900', color: colors.primary }}>+{(results.netSurplus || 0).toFixed(0)} €</Text>
                            </View>
                            <Text style={{ fontSize: 10, color: colors.muted, marginTop: 8, fontStyle: 'italic' }}>
                                * În acest moment poți achita integral creditul și rămâi cu surplusul de mai sus.
                            </Text>
                        </View>
                    )}
                </View>
            </View>

            <View style={[styles.conclusion, { backgroundColor: results.benefitDiff > 0 ? colors.success + '15' : colors.primary + '15' }]}>
                <AlertCircle size={24} color={results.benefitDiff > 0 ? colors.success : colors.primary} />
                <Text style={[styles.conclusionText, { color: results.benefitDiff > 0 ? colors.success : colors.primary }]}>
                    {results.benefitDiff > 0
                        ? `Analiza arată că investind suma extra câștigi cu ${(results.benefitDiff).toFixed(0)}€ mai mult pe termen lung.`
                        : `În acest caz, plata anticipată este superioară din cauza dobânzii bancare ridicate.`
                    }
                </Text>
            </View>

            <View style={styles.inputCard}>
                <Text style={styles.sectionTitle}>Profil Financiar (Analiză Credit)</Text>
                
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Venit Net Lunar (RON)</Text>
                    <TextInput
                        style={styles.input}
                        value={netIncome}
                        onChangeText={setNetIncome}
                        keyboardType="numeric"
                        placeholder="Ex: 6000"
                        placeholderTextColor={colors.muted}
                    />
                </View>

                <View style={styles.row}>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>N-ăr Dependenți</Text>
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                            {['0', '1', '2', '3+'].map((opt) => (
                                <TouchableOpacity 
                                    key={opt}
                                    onPress={() => setDependents(opt)}
                                    style={[styles.miniChip, dependents === opt && styles.miniChipSelected]}
                                >
                                    <Text style={[styles.miniChipText, dependents === opt && styles.miniChipTextSelected]}>{opt}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Căsătorit(ă)?</Text>
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                            {['Da', 'Nu'].map((opt) => (
                                <TouchableOpacity 
                                    key={opt}
                                    onPress={() => setIsMarried(opt)}
                                    style={[styles.miniChip, isMarried === opt && styles.miniChipSelected]}
                                >
                                    <Text style={[styles.miniChipText, isMarried === opt && styles.miniChipTextSelected]}>{opt}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                </View>

                <View style={styles.row}>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Vârstă</Text>
                        <TextInput
                            style={styles.input}
                            value={ageSim}
                            onChangeText={setAgeSim}
                            keyboardType="numeric"
                            placeholder="Ex: 30"
                            placeholderTextColor={colors.muted}
                        />
                    </View>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Vechime job (luni)</Text>
                        <TextInput
                            style={styles.input}
                            value={seniority}
                            onChangeText={setSeniority}
                            keyboardType="numeric"
                            placeholder="Ex: 12"
                            placeholderTextColor={colors.muted}
                        />
                    </View>
                </View>
            </View>

            <LegalDisclaimer />

            {isFormComplete ? (
                <ScheduleConsultation 
                    inputs={{ 
                        amount, 
                        period, 
                        interest, 
                        monthlyExtra,
                        netIncome,
                        dependents,
                        seniority,
                        ageSim,
                        isMarried
                    }} 
                    calculatorData={results} 
                />
            ) : (
                <View style={{ marginTop: 24, padding: 16, backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, alignItems: 'center' }}>
                    <Text style={{ color: colors.muted, textAlign: 'center', fontSize: 13, fontWeight: '600' }}>
                        Completează toate câmpurile de mai sus (Detalii Credit și Profil Financiar) pentru a putea programa o consultanță gratuită.
                    </Text>
                </View>
            )}
        </ScrollView>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background, padding: 16 },
    inputCard: { backgroundColor: colors.card, padding: 20, borderRadius: 20, marginBottom: 24, borderWidth: 1, borderColor: colors.border },
    sectionTitle: { fontSize: 18, fontWeight: '800', marginBottom: 20, color: colors.text },
    inputGroup: { marginBottom: 16 },
    label: { fontSize: 13, color: colors.muted, marginBottom: 8, fontWeight: '700' },
    input: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, padding: 14, borderRadius: 12, fontSize: 16, color: colors.text },
    row: { flexDirection: 'row', gap: 16 },
    header: { fontSize: 20, fontWeight: '800', marginBottom: 20, color: colors.text, textAlign: 'center' },
    comparisonContainer: { flexDirection: 'column', gap: 16 },
    scenarioCard: { backgroundColor: colors.card, padding: 20, borderRadius: 20, borderWidth: 1, borderColor: colors.border },
    recommended: { borderColor: colors.success, borderWidth: 2 },
    scenarioTitle: { fontWeight: '800', fontSize: 18, marginBottom: 4, color: colors.text },
    scenarioDesc: { fontSize: 13, color: colors.muted, marginBottom: 12 },
    divider: { height: 1, backgroundColor: colors.border, marginVertical: 12 },
    stat: { marginBottom: 4 },
    statLabel: { fontSize: 12, color: colors.muted, fontWeight: '600' },
    statValue: { fontSize: 24, fontWeight: '900', color: colors.text },
    ulNote: { fontSize: 11, color: colors.success, fontWeight: '800', marginBottom: 6, textTransform: 'uppercase' },
    badge: { position: 'absolute', top: 12, right: 20, backgroundColor: colors.success, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    badgeText: { color: 'white', fontSize: 10, fontWeight: '800' },
    conclusion: { marginTop: 24, padding: 20, borderRadius: 20, flexDirection: 'row', gap: 16, alignItems: 'center', borderWidth: 1, borderColor: 'transparent' },
    conclusionText: { flex: 1, fontSize: 14, fontWeight: '700', lineHeight: 20 },
    disclaimer: { fontSize: 11, color: colors.muted, textAlign: 'center', marginTop: 32, fontStyle: 'italic', lineHeight: 16 },
    miniChip: { flex: 1, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
    miniChipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
    miniChipText: { fontSize: 13, color: colors.muted, fontWeight: '700' },
    miniChipTextSelected: { color: 'white' }
});
