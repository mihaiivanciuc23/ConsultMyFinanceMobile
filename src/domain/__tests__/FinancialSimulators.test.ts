/**
 * Teste pentru validarea simulatoarelor financiare
 * Compară rezultatele cu valorile așteptate din Python
 */

import {
    SimulatorCredit,
    SimulatorDepozit,
    SimulatorPlanAcumulare,
    ModRambursare,
    FrecventaEconomisire,
} from '../FinancialSimulators';

describe('FinancialSimulators', () => {
    describe('SimulatorCredit', () => {
        it('should calculate monthly payment correctly for 300k loan at 5% for 30 years', () => {
            const simulator = new SimulatorCredit({
                suma_imprumutata: 300000,
                perioada_rambursare: 360,
                rata_dobanzii_actuala: 0.05,
                mod_rambursare: ModRambursare.ANUITATI_CONSTANTE,
            });

            const rezumat = simulator.get_rezumat();

            // Valoare așteptată din Python: 1,610.46
            expect(rezumat.rata_lunara_medie).toBeCloseTo(1610.46, 1);
            expect(rezumat.suma_imprumutata).toBe(300000);
            expect(rezumat.total_principal).toBeCloseTo(300000, 0);
        });

        it('should handle early repayment correctly', () => {
            const simulator = new SimulatorCredit({
                suma_imprumutata: 300000,
                perioada_rambursare: 360,
                rata_dobanzii_actuala: 0.05,
                mod_rambursare: ModRambursare.ANUITATI_CONSTANTE,
                rambursare_anticipata_lunara: 500,
            });

            const rate = simulator.genereaza_grafic_amortizare();
            const ultimaRata = rate[rate.length - 1];

            // Cu plată anticipată, creditul ar trebui să se termine mai devreme
            const payoffMonth = rate.findIndex(r => r.sold_final === 0);
            expect(payoffMonth).toBeGreaterThan(0);
            expect(payoffMonth).toBeLessThan(360);
        });

        it('should calculate interest correctly', () => {
            const simulator = new SimulatorCredit({
                suma_imprumutata: 100000,
                perioada_rambursare: 120,
                rata_dobanzii_actuala: 0.06,
                mod_rambursare: ModRambursare.ANUITATI_CONSTANTE,
            });

            const rezumat = simulator.get_rezumat();

            expect(rezumat.total_dobanda).toBeGreaterThan(0);
            expect(rezumat.cost_credit).toBe(rezumat.total_dobanda);
            expect(rezumat.total_de_rambursat).toBe(rezumat.suma_imprumutata + rezumat.total_dobanda);
        });
    });

    describe('SimulatorDepozit', () => {
        it('should calculate compound interest correctly for 100k at 10% for 24 months', () => {
            const simulator = new SimulatorDepozit({
                suma_initiala: 100000,
                suma_lunara: 0,
                durata_economisirii: 24,
                dobanda_anuala: 0.10,
            });

            const sold_final = simulator.get_sold_final();

            // Valoare așteptată din Python: ~121,000
            expect(sold_final).toBeCloseTo(121000, -2); // Toleranță de ±100
        });

        it('should calculate monthly contributions correctly', () => {
            const simulator = new SimulatorDepozit({
                suma_initiala: 10000,
                suma_lunara: 1000,
                durata_economisirii: 12,
                dobanda_anuala: 0.05,
            });

            const rezumat = simulator.get_rezumat();

            expect(rezumat.total_economisit).toBe(12000); // 1000 * 12
            expect(rezumat.sold_final).toBeGreaterThan(22000); // 10000 + 12000 + dobândă
        });

        it('should apply tax correctly', () => {
            const simulator = new SimulatorDepozit({
                suma_initiala: 10000,
                suma_lunara: 0,
                durata_economisirii: 12,
                dobanda_anuala: 0.05,
                impozit: 0.10, // 10% tax
            });

            const total_impozit = simulator.get_total_impozit();

            expect(total_impozit).toBeGreaterThan(0);
        });
    });

    describe('SimulatorPlanAcumulare', () => {
        it('should calculate accumulation correctly for 1000/month at 10% for 30 years', () => {
            const simulator = new SimulatorPlanAcumulare({
                suma_economisire: 1000,
                durata_contractului: 360,
                evolutie_anuala: 0.10,
                comision_alocare: 0.05,
                comision_administrare_procent: 0.01,
            });

            const rezumat = simulator.get_rezumat();

            expect(rezumat.sold_final).toBeGreaterThan(rezumat.total_economisit);
            expect(rezumat.profitabilitate).toBeGreaterThan(0);
        });

        it('should apply allocation fees correctly', () => {
            const simulator = new SimulatorPlanAcumulare({
                suma_economisire: 1000,
                durata_contractului: 36,
                evolutie_anuala: 0.10,
                comision_alocare: 0.05,
                comision_administrare_procent: 0,
                impozit: 0,
            });

            const luni = simulator.get_luni();

            // Primul an: 5% comision
            expect(luni[0].comision).toBeCloseTo(50, 1); // 5% din 1000

            // Al doilea an: 2.5% comision
            expect(luni[12].comision).toBeCloseTo(25, 1); // 2.5% din 1000

            // După 24 luni: 0% comision alocare
            expect(luni[24].comision).toBeLessThan(10); // Doar comision administrare
        });

        it('should handle different frequencies correctly', () => {
            const simulatorLunar = new SimulatorPlanAcumulare({
                suma_economisire: 1000,
                durata_contractului: 12,
                evolutie_anuala: 0.10,
                frecventa_economisire: FrecventaEconomisire.LUNAR,
                comision_alocare: 0,
                comision_administrare_procent: 0,
                impozit: 0,
            });

            const simulatorTrimestrial = new SimulatorPlanAcumulare({
                suma_economisire: 3000,
                durata_contractului: 12,
                evolutie_anuala: 0.10,
                frecventa_economisire: FrecventaEconomisire.TRIMESTRIAL,
                comision_alocare: 0,
                comision_administrare_procent: 0,
                impozit: 0,
            });

            const luniLunar = simulatorLunar.get_luni();
            const luniTrimestrial = simulatorTrimestrial.get_luni();

            // Lunar: 12 depuneri de 1000
            const depuneriLunar = luniLunar.filter(l => l.suma_depusa > 0).length;
            expect(depuneriLunar).toBe(12);

            // Trimestrial: 4 depuneri de 3000
            const depuneriTrimestrial = luniTrimestrial.filter(l => l.suma_depusa > 0).length;
            expect(depuneriTrimestrial).toBe(4);
        });

        it('should apply annual indexation correctly', () => {
            const simulator = new SimulatorPlanAcumulare({
                suma_economisire: 1000,
                durata_contractului: 36,
                evolutie_anuala: 0.10,
                indexare_anuala: 0.03, // 3% indexare anuală
                comision_alocare: 0,
                comision_administrare_procent: 0,
                impozit: 0,
            });

            const luni = simulator.get_luni();

            // Luna 1: 1000
            expect(luni[0].suma_depusa).toBe(1000);

            // Luna 13 (an 2): 1000 * 1.03 = 1030
            expect(luni[12].suma_depusa).toBeCloseTo(1030, 0);

            // Luna 25 (an 3): 1000 * 1.03^2 = 1060.9
            expect(luni[24].suma_depusa).toBeCloseTo(1060.9, 0);
        });
    });

    describe('Integration Tests', () => {
        it('should match credit vs investment scenario from credit-analysis', () => {
            const P = 300000;
            const n = 360;
            const annualRate = 0.05;
            const extra = 100; // 100 EUR extra per month

            // Credit normal
            const creditNormal = new SimulatorCredit({
                suma_imprumutata: P,
                perioada_rambursare: n,
                rata_dobanzii_actuala: annualRate,
                mod_rambursare: ModRambursare.ANUITATI_CONSTANTE,
            });
            const rezumatNormal = creditNormal.get_rezumat();

            // Investiție
            const planInvestitie = new SimulatorPlanAcumulare({
                suma_economisire: extra,
                durata_contractului: n,
                evolutie_anuala: 0.095,
                comision_alocare: 0,
                comision_administrare_procent: 0,
                impozit: 0,
            });
            const rezumatInvestitie = planInvestitie.get_rezumat();

            const investmentGain = rezumatInvestitie.sold_final - rezumatInvestitie.total_economisit;

            expect(investmentGain).toBeGreaterThan(0);
            expect(rezumatInvestitie.sold_final).toBeGreaterThan(extra * n);
        });
    });
});
