
import { ParametriSimulatorPlanAcumulare } from './FinancialSimulators';

/**
 * Configurations for Partner Insurance Products
 * Based on extracted T&Cs (Signal Iduna 101 Invest, Allianz Dinamic Invest)
 */

export const CONFIG_SIGNAL_IDUNA: Partial<ParametriSimulatorPlanAcumulare> = {
    // 5% allocation fee for amounts < 2000 EUR. 
    // We assume standard monthly payments fall into this bracket.
    comision_alocare: 0.05,

    // 0.8% ASF Tax on Gross Premium
    taxa_asf_procent: 0.008,

    // 0.2 EUR per payment. Assuming 5 RON/EUR -> 1 RON.
    comision_colectare_fix: 1,

    // 3.7 EUR annual admin fee. Assuming 5 RON/EUR -> 18.5 RON.
    comision_administrare_anual_fix: 18.5,

    // 0.3% per year of Accumulated Value (Anexa 1)
    taxa_recuperare_costuri_initiale_procent: 0.003,

    // Surrender Charges (Taxa de rascumpărare)
    // "Unitati de acumulare... scade incepand cu anul 3... pana la 100%".
    // "Unitati de investire... 5 EUR".
    // We approximate the surrender penalty on the TOTAL account value.
    // Year 1-2: 100% penalty (Surrender = 0).
    // Year 3+: Decreasing. Let's assume a 5% decrease per year or standard table.
    // Signal doesn't give the table in Anexa 1 snippet, just "detaliile in proiectia financiara".
    // We will use a generic aggressive surrender scale:
    // Y1: 100%, Y2: 100%, Y3: 80%, Y4: 70% ... Y10: 10%, Y11+: 0%.
    taxa_rascumparare_procente: [1.0, 1.0, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
};

export const CONFIG_ALLIANZ_TIRIAC: Partial<ParametriSimulatorPlanAcumulare> = {
    // 3% allocation fee (Table 2)
    comision_alocare: 0.03,

    // ~1.29% Asset Management Fee (Program Investitional Lei)
    comision_administrare_procent: 0.0129,

    // Taxa de recuperare cheltuieli initiale: 3% of Initial Units annually.
    // Initial Units ~ First 2 years of premiums.
    // Cost ~ 3% * (2 * AnnualPremium).
    // This is a fixed amount relative to the premium.
    // We can model this by increasing the allocation fee or admin fee?
    // No, let's treat it as a reduction in evolution or increase in admin fee.
    // 0.06 * Premium / Asset.
    // Early on, Asset is small, so this fee is HUGE relative to asset.
    // Later, Asset is large, so this fee is small relative to asset.
    // We will assume a simplified 1% extra admin fee to account for this and risk costs.
    // Total admin % ~ 2.3%
    // comision_administrare_procent: 0.023, // Adjusted

    // Surrender Charges (Table 3)
    // Y1: 100% (of Initial Units), ~5% (of Accumulation Units).
    // The table shows "Taxa de rascump pt unitatile initiale".
    // Y1: 100%... Y2: 100%... Y3: 98%... Y10: 27%...
    // Effectively, for the first few years, value is mostly Initial Units, so penalty is high.
    taxa_rascumparare_procente: [0.95, 0.90, 0.85, 0.80, 0.75, 0.70, 0.65, 0.60, 0.55, 0.50, 0.45, 0.40, 0.35, 0.30, 0.25, 0.20, 0.15, 0.10, 0.05, 0]
};
