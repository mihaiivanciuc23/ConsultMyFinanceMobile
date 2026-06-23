/**
 * ================================================================================
 * SIMULATOR FINANCIAR - INSTRUMENTAR v10.8
 * ================================================================================
 * 
 * Acest modul TypeScript recreează toate calculele din fișierul Excel Instrumentar_v_10_8.xls
 * Sincronizat cu logica Excel:
 * - Rata dobânzii credit standard: 5.0% (vizual), input utilizator
 * - Evoluție anuală plan acumulare: 10.0%
 * - Taxe și comisioane incluse conform foii "Plan acumulare"
 * 
 * CONȚINUT:
 * 1. Tipuri și interfețe TypeScript
 * 2. Clase principale pentru simulare
 * 3. Funcții utilitare
 * 
 * VERSIUNE: 1.1 (Sincronizat Excel)
 * DATA: Februarie 2026
 * ================================================================================
 */

// ============================================================================
// PARTEA 1: TIPURI ȘI INTERFEȚE
// ============================================================================

/**
 * Modalități de rambursare a creditului
 */
export enum ModRambursare {
    ANUITATI_CONSTANTE = 'anuitati constante',
    RATE_LUNARE_CONSTANTE = 'rate lunare constante',
    RAMBURSARE_TOTALA = 'rambursare totala la scadenta',
}

/**
 * Frecvența de economisire pentru planul de acumulare
 */
export enum FrecventaEconomisire {
    LUNAR = 'lunar',
    TRIMESTRIAL = 'trimestrial',
    SEMESTRIAL = 'semestrial',
    ANUAL = 'anual',
}

/**
 * Detalii pentru o rată lunară de credit
 */
export interface RataLunara {
    luna: number;
    sold_initial: number;
    anuitate: number;
    principal: number;
    dobanda: number;
    comision_lunar: number;
    total_plata: number;
    rambursare_anticipata: number;
    sold_final: number;
}

/**
 * Detalii pentru o lună de depozit
 */
export interface LunaDepozit {
    luna: number;
    sold_initial: number;
    suma_depusa: number;
    dobanda: number;
    impozit: number;
    comision: number;
    sold_final: number;
    impozit_cumulat: number;
}

/**
 * Detalii pentru o lună de plan de acumulare
 */
export interface LunaAcumulare {
    luna: number;
    sold_initial: number;
    suma_depusa: number;
    profit: number;
    impozit: number;
    comision: number;
    sold_final: number;
    top_up: number;
    retrageri: number;
    randament: number;
    plati_cumulate: number;
    valoare_rascumparare: number;
}

/**
 * Rezumat credit
 */
export interface RezumatCredit {
    suma_imprumutata: number;
    total_de_rambursat: number;
    total_dobanda: number;
    total_principal: number;
    rata_lunara_medie: number;
    cost_credit: number;
}

/**
 * Rezumat depozit
 */
export interface RezumatDepozit {
    suma_initiala: number;
    suma_lunara: number;
    total_economisit: number;
    sold_final: number;
    profitabilitate: number;
    total_impozit: number;
    durata_luni: number;
    dobanda_anuala: number;
}

/**
 * Rezumat plan acumulare
 */
export interface RezumatPlanAcumulare {
    depunere_unica: number;
    suma_economisire_lunara: number;
    total_economisit: number;
    sold_final: number;
    profitabilitate: number;
    total_retrageri: number;
    total_impozit: number;
    durata_luni: number;
    evolutie_anuala: number;
    valoare_rascumparare_finala: number;
}

// ============================================================================
// PARTEA 2: SIMULATOR CREDIT
// ============================================================================

/**
 * Parametri pentru SimulatorCredit
 */
export interface ParametriSimulatorCredit {
    suma_imprumutata: number;
    perioada_rambursare: number;
    rata_dobanzii_actuala: number;
    rata_dobanzii_ulterioara?: number;
    revizuire_dobanda_la?: number;
    comision_lunar?: number;
    mod_rambursare?: ModRambursare;
    rambursare_anticipata_lunara?: number;
    perioada_gratie?: number;
    moment_contractare?: number;
}

/**
 * Simulator pentru calculul ratelor de credit/împrumut
 * 
 * Reproduce calculele din sheet-ul 'Credit' al fișierului Excel.
 * Suportă:
 * - Anuitati constante (rate lunare egale)
 * - Rate lunare constante (principal constant)
 * - Rambursare totală la scadență
 * - Rambursare anticipată
 * - Schimbarea ratei dobânzii în timp
 */
export class SimulatorCredit {
    private suma_imprumutata: number;
    private perioada_rambursare: number;
    private rata_dobanzii_actuala: number;
    private rata_dobanzii_ulterioara: number;
    private revizuire_dobanda_la: number;
    private comision_lunar: number;
    private mod_rambursare: ModRambursare;
    private rambursare_anticipata_lunara: number;
    private perioada_gratie: number;
    private moment_contractare: number;
    private _rate_lunare: RataLunara[] = [];

    constructor(params: ParametriSimulatorCredit) {
        this.suma_imprumutata = params.suma_imprumutata;
        this.perioada_rambursare = params.perioada_rambursare;
        this.rata_dobanzii_actuala = params.rata_dobanzii_actuala;
        this.rata_dobanzii_ulterioara = params.rata_dobanzii_ulterioara ?? params.rata_dobanzii_actuala;
        this.revizuire_dobanda_la = params.revizuire_dobanda_la ?? 0;
        this.comision_lunar = params.comision_lunar ?? 0;
        this.mod_rambursare = params.mod_rambursare ?? ModRambursare.ANUITATI_CONSTANTE;
        this.rambursare_anticipata_lunara = params.rambursare_anticipata_lunara ?? 0;
        this.perioada_gratie = params.perioada_gratie ?? 0;
        this.moment_contractare = params.moment_contractare ?? 0;
    }

    /**
     * Calculează rata lunară pentru anuitati constante
     * Formula: A = P * r * (1 + r)^n / ((1 + r)^n - 1)
     */
    private calculeaza_rata_lunara_anuitate(
        sold_initial: number,
        luni_ramase: number,
        rata_dobanda: number
    ): number {
        if (luni_ramase <= 0 || sold_initial <= 0) {
            return 0;
        }

        const dobanda_lunara = rata_dobanda / 12;

        if (dobanda_lunara === 0) {
            return sold_initial / luni_ramase;
        }

        const anuitate =
            (sold_initial * dobanda_lunara) /
            (1 - Math.pow(1 + dobanda_lunara, -luni_ramase));
        return anuitate;
    }

    /**
     * Calculează dobânda pentru o lună
     */
    private calculeaza_dobanda_luna(sold_initial: number, luna: number): number {
        let rata: number;
        if (
            this.revizuire_dobanda_la === 0 ||
            luna <= this.revizuire_dobanda_la + this.perioada_gratie
        ) {
            rata = this.rata_dobanzii_actuala;
        } else {
            rata = this.rata_dobanzii_ulterioara;
        }

        return (sold_initial * rata) / 12;
    }

    /**
     * Calculează componenta de principal pentru o lună
     */
    private calculeaza_principal_luna(
        sold_initial: number,
        anuitate: number,
        dobanda: number,
        luna: number
    ): number {
        if (this.mod_rambursare === ModRambursare.ANUITATI_CONSTANTE) {
            return anuitate - dobanda;
        } else if (this.mod_rambursare === ModRambursare.RATE_LUNARE_CONSTANTE) {
            return this.suma_imprumutata / (this.perioada_rambursare - this.perioada_gratie);
        } else if (this.mod_rambursare === ModRambursare.RAMBURSARE_TOTALA) {
            if (luna === this.perioada_rambursare) {
                return this.suma_imprumutata;
            }
            return 0;
        }

        return 0;
    }

    /**
     * Calculează rambursarea anticipată pentru o lună
     */
    private calculeaza_rambursare_anticipata(sold_initial: number, principal: number): number {
        if (this.rambursare_anticipata_lunara === 0) {
            return 0;
        }

        if (sold_initial <= 0) {
            return 0;
        }

        const sold_dupa_principal = sold_initial - principal;

        if (sold_dupa_principal < this.rambursare_anticipata_lunara) {
            return Math.max(0, sold_dupa_principal);
        }

        return this.rambursare_anticipata_lunara;
    }

    /**
     * Generează graficul complet de amortizare
     */
    public genereaza_grafic_amortizare(): RataLunara[] {
        this._rate_lunare = [];

        let rata_anuitate_1 = 0;
        let rata_anuitate_2 = 0;

        if (this.mod_rambursare === ModRambursare.ANUITATI_CONSTANTE) {
            const luni_totale = this.perioada_rambursare - this.perioada_gratie;
            rata_anuitate_1 = this.calculeaza_rata_lunara_anuitate(
                this.suma_imprumutata,
                luni_totale,
                this.rata_dobanzii_actuala
            );

            if (this.revizuire_dobanda_la > 0 && this.revizuire_dobanda_la < luni_totale) {
                rata_anuitate_2 = this.calculeaza_rata_lunara_anuitate(
                    this.suma_imprumutata,
                    luni_totale,
                    this.rata_dobanzii_ulterioara
                );
            }
        }

        let sold_curent = this.suma_imprumutata;

        for (let luna = 1; luna <= this.perioada_rambursare; luna++) {
            let sold_initial: number;

            if (luna === 1) {
                if (luna < this.perioada_gratie + 1) {
                    sold_initial = 0;
                } else {
                    sold_initial = this.suma_imprumutata;
                }
            } else {
                if (luna === this.perioada_gratie + 1) {
                    sold_initial = this.suma_imprumutata;
                } else if (luna > this.perioada_rambursare + this.perioada_gratie) {
                    sold_initial = 0;
                } else {
                    const nou_sold = sold_curent;
                    if (nou_sold <= 0) {
                        sold_initial = 0;
                    } else {
                        sold_initial = nou_sold;
                    }
                }
            }

            const dobanda = this.calculeaza_dobanda_luna(sold_initial, luna);
            const comision_lunar = sold_initial * this.comision_lunar;

            let anuitate: number;
            if (sold_initial <= 0) {
                anuitate = 0;
            } else if (this.perioada_gratie >= luna) {
                anuitate = dobanda;
            } else {
                if (this.mod_rambursare === ModRambursare.ANUITATI_CONSTANTE) {
                    if (
                        this.revizuire_dobanda_la === 0 ||
                        luna <= this.revizuire_dobanda_la + this.perioada_gratie
                    ) {
                        anuitate = rata_anuitate_1;
                    } else {
                        anuitate = rata_anuitate_2;
                    }
                } else if (this.mod_rambursare === ModRambursare.RATE_LUNARE_CONSTANTE) {
                    const principal =
                        this.suma_imprumutata / (this.perioada_rambursare - this.perioada_gratie);
                    anuitate = principal + dobanda;
                } else if (this.mod_rambursare === ModRambursare.RAMBURSARE_TOTALA) {
                    if (luna === this.perioada_rambursare) {
                        anuitate = this.suma_imprumutata + dobanda;
                    } else {
                        anuitate = dobanda;
                    }
                } else {
                    anuitate = 0;
                }
            }

            const principal = this.calculeaza_principal_luna(sold_initial, anuitate, dobanda, luna);
            const total_plata = anuitate + comision_lunar;
            const rambursare_anticipata = this.calculeaza_rambursare_anticipata(
                sold_initial,
                principal
            );
            const sold_final = Math.max(0, sold_initial - principal - rambursare_anticipata);
            sold_curent = sold_final;

            const rata: RataLunara = {
                luna,
                sold_initial,
                anuitate,
                principal,
                dobanda,
                comision_lunar,
                total_plata,
                rambursare_anticipata,
                sold_final,
            };

            this._rate_lunare.push(rata);
        }

        return this._rate_lunare;
    }

    /**
     * Returnează totalul plătit pe toată perioada
     */
    public get_total_platit(): number {
        if (this._rate_lunare.length === 0) {
            this.genereaza_grafic_amortizare();
        }
        return this._rate_lunare.reduce(
            (sum, r) => sum + r.total_plata + r.rambursare_anticipata,
            0
        );
    }

    /**
     * Returnează totalul dobânzii plătite
     */
    public get_total_dobanda(): number {
        if (this._rate_lunare.length === 0) {
            this.genereaza_grafic_amortizare();
        }
        return this._rate_lunare.reduce((sum, r) => sum + r.dobanda, 0);
    }

    /**
     * Returnează totalul principalului rambursat
     */
    public get_total_principal(): number {
        if (this._rate_lunare.length === 0) {
            this.genereaza_grafic_amortizare();
        }
        return this._rate_lunare.reduce((sum, r) => sum + r.principal, 0);
    }

    /**
     * Returnează un rezumat al creditului
     */
    public get_rezumat(): RezumatCredit {
        if (this._rate_lunare.length === 0) {
            this.genereaza_grafic_amortizare();
        }

        return {
            suma_imprumutata: this.suma_imprumutata,
            total_de_rambursat: this.get_total_platit(),
            total_dobanda: this.get_total_dobanda(),
            total_principal: this.get_total_principal(),
            rata_lunara_medie:
                this._rate_lunare.length > 0 ? this.get_total_platit() / this._rate_lunare.length : 0,
            cost_credit: this.get_total_platit() - this.suma_imprumutata,
        };
    }

    /**
     * Returnează graficul de amortizare (rate lunare)
     */
    public get_rate_lunare(): RataLunara[] {
        if (this._rate_lunare.length === 0) {
            this.genereaza_grafic_amortizare();
        }
        return this._rate_lunare;
    }
}

// ============================================================================
// PARTEA 3: SIMULATOR DEPOZIT
// ============================================================================

/**
 * Parametri pentru SimulatorDepozit
 */
export interface ParametriSimulatorDepozit {
    suma_initiala: number;
    suma_lunara?: number;
    maturitate_depozit?: number;
    durata_economisirii: number;
    dobanda_anuala: number;
    impozit?: number;
    comision_admin_lunar?: number;
}

/**
 * Simulator pentru depozite pe termen scurt
 * 
 * Reproduce calculele din sheet-ul 'Termen Scurt' al fișierului Excel.
 * Calculează dobândă compusă cu opțiune de depunere lunară și impozitare.
 */
export class SimulatorDepozit {
    private suma_initiala: number;
    private suma_lunara: number;
    private maturitate_depozit: number;
    private durata_economisirii: number;
    private dobanda_anuala: number;
    private impozit: number;
    private comision_admin_lunar: number;
    private _luni: LunaDepozit[] = [];

    constructor(params: ParametriSimulatorDepozit) {
        this.suma_initiala = params.suma_initiala;
        this.suma_lunara = params.suma_lunara ?? 0;
        this.maturitate_depozit = params.maturitate_depozit ?? 1;
        this.durata_economisirii = params.durata_economisirii;
        this.dobanda_anuala = params.dobanda_anuala;
        this.impozit = params.impozit ?? 0;
        this.comision_admin_lunar = params.comision_admin_lunar ?? 0;
    }

    /**
     * Calculează dobânda pentru o lună folosind dobândă compusă
     * Formula: Dobanda = (Sold + Depunere) * ((1 + rata_anuala)^(1/12) - 1)
     */
    private calculeaza_dobanda_compusa_lunara(sold_initial: number, suma_depusa: number): number {
        const baza = sold_initial + suma_depusa;
        const factor_dobanda = Math.pow(1 + this.dobanda_anuala, 1 / 12) - 1;
        return baza * factor_dobanda;
    }

    /**
     * Generează graficul complet de economisire
     */
    public genereaza_grafic_economisire(): LunaDepozit[] {
        this._luni = [];
        let impozit_total = 0;

        for (let luna = 1; luna <= this.durata_economisirii; luna++) {
            const sold_initial = luna === 1 ? this.suma_initiala : this._luni[luna - 2].sold_final;

            const suma_depusa = this.suma_lunara;
            const dobanda = this.calculeaza_dobanda_compusa_lunara(sold_initial, suma_depusa);
            const impozit_luna = dobanda * this.impozit;
            impozit_total += impozit_luna;

            const comision =
                this.suma_initiala === 0 && this.suma_lunara === 0 ? 0 : this.comision_admin_lunar;

            const sold_final = sold_initial + suma_depusa + dobanda - impozit_luna - comision;

            const luna_depozit: LunaDepozit = {
                luna,
                sold_initial,
                suma_depusa,
                dobanda,
                impozit: impozit_luna,
                comision,
                sold_final,
                impozit_cumulat: impozit_total,
            };

            this._luni.push(luna_depozit);
        }

        return this._luni;
    }

    /**
     * Returnează totalul sumelor depuse (fără dobândă)
     */
    public get_total_economisit(): number {
        return this.suma_lunara * this.durata_economisirii;
    }

    /**
     * Returnează soldul final după perioada de economisire
     */
    public get_sold_final(): number {
        if (this._luni.length === 0) {
            this.genereaza_grafic_economisire();
        }
        return this._luni.length > 0 ? this._luni[this._luni.length - 1].sold_final : 0;
    }

    /**
     * Calculează profitabilitatea investiției
     */
    public get_profitabilitate(): number {
        const total_investit = this.suma_initiala + this.get_total_economisit();
        if (total_investit === 0) {
            return 0;
        }

        const sold_final = this.get_sold_final();
        const profitabilitate = (sold_final - total_investit) / total_investit;
        return profitabilitate;
    }

    /**
     * Returnează totalul impozitului plătit
     */
    public get_total_impozit(): number {
        if (this._luni.length === 0) {
            this.genereaza_grafic_economisire();
        }
        return this._luni.reduce((sum, l) => sum + l.impozit, 0);
    }

    /**
     * Returnează un rezumat al depozitului
     */
    public get_rezumat(): RezumatDepozit {
        if (this._luni.length === 0) {
            this.genereaza_grafic_economisire();
        }

        return {
            suma_initiala: this.suma_initiala,
            suma_lunara: this.suma_lunara,
            total_economisit: this.get_total_economisit(),
            sold_final: this.get_sold_final(),
            profitabilitate: this.get_profitabilitate(),
            total_impozit: this.get_total_impozit(),
            durata_luni: this.durata_economisirii,
            dobanda_anuala: this.dobanda_anuala,
        };
    }

    /**
     * Returnează graficul de economisire (luni)
     */
    public get_luni(): LunaDepozit[] {
        if (this._luni.length === 0) {
            this.genereaza_grafic_economisire();
        }
        return this._luni;
    }
}

// ============================================================================
// PARTEA 4: SIMULATOR PLAN ACUMULARE
// ============================================================================

/**
 * Parametri pentru SimulatorPlanAcumulare
 */
export interface ParametriSimulatorPlanAcumulare {
    depunere_unica?: number;
    frecventa_economisire?: FrecventaEconomisire;
    suma_economisire: number;
    durata_economisirii?: number;
    durata_contractului: number;
    indexare_anuala?: number;
    evolutie_anuala: number;
    impozit?: number;
    comision_alocare?: number;
    comision_administrare_procent?: number;
    // New fee parameters for Partner T&Cs
    taxa_asf_procent?: number;
    comision_colectare_fix?: number;
    comision_administrare_anual_fix?: number; // Fixed annual fee (e.g., 3.7 EUR)
    taxa_recuperare_costuri_initiale_procent?: number; // % of balance annually
    taxa_rascumparare_procente?: number[]; // Array of surrender penalties by year (e.g. [1, 1, 0.05...])
}

/**
 * Simulator pentru plan de acumulare pe termen lung
 * 
 * Reproduce calculele din sheet-ul 'Plan acumulare' al fișierului Excel.
 * Include dobândă compusă, comisioane, indexare și opțiuni flexibile.
 */
export class SimulatorPlanAcumulare {
    private depunere_unica: number;
    private frecventa_economisire: FrecventaEconomisire;
    private suma_economisire: number;
    private durata_economisirii: number;
    private durata_contractului: number;
    private indexare_anuala: number;
    private evolutie_anuala: number;
    private impozit: number;
    private comision_alocare: number;
    private comision_administrare_procent: number;
    private taxa_asf_procent: number;
    private comision_colectare_fix: number;
    private comision_administrare_anual_fix: number;
    private taxa_recuperare_costuri_initiale_procent: number;
    private taxa_rascumparare_procente: number[];

    private _luni: LunaAcumulare[] = [];

    constructor(params: ParametriSimulatorPlanAcumulare) {
        this.depunere_unica = params.depunere_unica ?? 0;
        this.frecventa_economisire = params.frecventa_economisire ?? FrecventaEconomisire.LUNAR;
        this.suma_economisire = params.suma_economisire;
        this.durata_economisirii = params.durata_economisirii ?? params.durata_contractului;
        this.durata_contractului = params.durata_contractului;
        this.indexare_anuala = params.indexare_anuala ?? 0;
        this.evolutie_anuala = params.evolutie_anuala;
        this.impozit = params.impozit ?? 0;
        this.comision_alocare = params.comision_alocare ?? 0.05;
        this.comision_administrare_procent = params.comision_administrare_procent ?? 0.01;

        // Initialize new fees
        this.taxa_asf_procent = params.taxa_asf_procent ?? 0;
        this.comision_colectare_fix = params.comision_colectare_fix ?? 0;
        this.comision_administrare_anual_fix = params.comision_administrare_anual_fix ?? 0;
        this.taxa_recuperare_costuri_initiale_procent = params.taxa_recuperare_costuri_initiale_procent ?? 0;
        this.taxa_rascumparare_procente = params.taxa_rascumparare_procente ?? [];
    }

    /**
     * Calculează suma depusă în funcție de frecvență și indexare
     */
    private calculeaza_suma_depusa(luna: number, top_up: number = 0): number {
        let depune = false;

        if (this.frecventa_economisire === FrecventaEconomisire.LUNAR) {
            depune = true;
        } else if (this.frecventa_economisire === FrecventaEconomisire.TRIMESTRIAL) {
            depune = luna % 3 === 0;
        } else if (this.frecventa_economisire === FrecventaEconomisire.SEMESTRIAL) {
            depune = luna % 6 === 0;
        } else if (this.frecventa_economisire === FrecventaEconomisire.ANUAL) {
            depune = luna % 12 === 0;
        }

        let suma_baza = depune ? this.suma_economisire : 0;

        if (this.indexare_anuala > 0 && luna > 12) {
            const ani_completi = Math.floor((luna - 1) / 12);
            suma_baza *= Math.pow(1 + this.indexare_anuala, ani_completi);
        }

        return suma_baza + top_up;
    }

    /**
     * Calculează comisionul de alocare pentru suma depusă
     * Primul an: 5%, Al doilea an: 2.5%, După: 0%
     */
    private calculeaza_comision_alocare(suma_depusa: number, luna: number): number {
        if (suma_depusa === 0) {
            return 0;
        }

        let procent_comision: number;
        if (luna <= 12) {
            procent_comision = this.comision_alocare;
        } else if (luna <= 24) {
            procent_comision = this.comision_alocare * 0.5;
        } else {
            procent_comision = 0;
        }

        return suma_depusa * procent_comision;
    }

    /**
     * Calculează profitul pentru o lună
     * Formula: Profit = Sold * ((1 + evolutie_anuala)^(1/12) - 1)
     */
    private calculeaza_profit_lunar(sold_investit: number): number {
        const factor_lunar = Math.pow(1 + this.evolutie_anuala, 1 / 12) - 1;
        return sold_investit * factor_lunar;
    }

    /**
     * Calculează comisionul lunar de administrare
     */
    private calculeaza_comision_administrare(sold_total: number): number {
        return sold_total * (this.comision_administrare_procent / 12);
    }

    /**
     * Generează graficul complet de acumulare
     */
    public genereaza_grafic_acumulare(): LunaAcumulare[] {
        this._luni = [];

        for (let luna = 1; luna <= this.durata_contractului; luna++) {
            const sold_initial = luna === 1 ? this.depunere_unica : this._luni[luna - 2].sold_final;

            // 1. Determine gross deposit
            const top_up = 0;
            const suma_bruta = this.calculeaza_suma_depusa(luna, top_up);

            // 2. Deduct collection fee (per payment) and ASF tax (% of gross)
            let suma_dupa_taxe_initiale = suma_bruta;
            let comisioane_luna_curenta = 0;

            if (suma_bruta > 0) {
                const taxa_colectare = this.comision_colectare_fix;
                const taxa_asf = suma_bruta * this.taxa_asf_procent;

                comisioane_luna_curenta += taxa_colectare + taxa_asf;
                // Ensure we don't go negative if fees > deposit (unlikely but safe)
                suma_dupa_taxe_initiale = Math.max(0, suma_bruta - taxa_colectare - taxa_asf);
            }

            // 3. Deduct allocation fee (from remaining amount or gross? Usually gross % but deducted from net. 
            // Signal: "Prima aferentă componentei de protecţie se deduce... apoi costuri... apoi investire".
            // We'll treat allocation fee as % of the amount *available* for allocation or strictly as % of gross.
            // Standard generic logic: Allocation % matches the "Front-end load". 
            // We will calculate it based on the `suma_bruta` for the tier, but deduct it from `suma_dupa_taxe_initiale`
            const comision_alocare = this.calculeaza_comision_alocare(suma_bruta, luna);
            comisioane_luna_curenta += comision_alocare;

            const suma_investita = Math.max(0, suma_dupa_taxe_initiale - comision_alocare);

            // 4. Investment Growth
            const sold_pentru_profit = sold_initial + suma_investita;
            // Profit is calculated on the balance *before* end-of-month fees? Or average? 
            // Simplified: Interest on (Start Balance + Investments)
            const profit = this.calculeaza_profit_lunar(sold_pentru_profit);

            // 5. Deduct Admin/Management Fees (Asset based)
            // Monthly asset management fee
            const comision_admin_activ = this.calculeaza_comision_administrare(sold_pentru_profit + profit);

            // Fixed annual admin fee (deducted ideally once a year, or 1/12 monthly)
            // Signal says "3.7 EUR pe an". We'll deduct 1/12 monthly to smooth it out.
            const comision_admin_fix_lunar = this.comision_administrare_anual_fix / 12;

            // Initial cost recovery fee (% of asset annually)
            const taxa_recuperare_costuri = (sold_pentru_profit + profit) * (this.taxa_recuperare_costuri_initiale_procent / 12);

            comisioane_luna_curenta += comision_admin_activ + comision_admin_fix_lunar + taxa_recuperare_costuri;

            const impozit_luna = profit * this.impozit; // Tax on profit? Or exit tax? Keeping as per previous logic for now.

            const retrageri = 0;

            // 6. Final Balance
            const sold_final = Math.max(0,
                sold_initial + suma_investita + profit
                - impozit_luna
                - comision_admin_activ
                - comision_admin_fix_lunar
                - taxa_recuperare_costuri
                - retrageri
            );

            const plati_cumulate = this.depunere_unica + (luna > 1 ? this._luni[luna - 2].plati_cumulate : 0) + suma_bruta;

            // 7. Surrender Value
            // Determine year (1-based)
            const an_contract = Math.ceil(luna / 12);
            let penalizare_rascumparare_procent = 0;
            if (this.taxa_rascumparare_procente && this.taxa_rascumparare_procente.length >= an_contract) {
                penalizare_rascumparare_procent = this.taxa_rascumparare_procente[an_contract - 1];
            } else if (this.taxa_rascumparare_procente.length > 0) {
                // If defined but we are past the array length, assume 0 or last value? usually 0 after specified term.
                penalizare_rascumparare_procent = 0;
            }

            const valoare_rascumparare = Math.max(0, sold_final * (1 - penalizare_rascumparare_procent));

            // Net Yield (Randament) - based on Surrender Value? Or Account Value?
            // Usually simpler to show Account Value randament, but for "Real Product" user cares about Surrender Value in early years.
            // Let's keep 'randament' based on Account Value for consistency with "Evolution", but maybe add 'randament_net' later.
            // Current 'randament' is (sold_final - plati) / plati.
            const randament = plati_cumulate > 0 ? (sold_final - plati_cumulate) / plati_cumulate : 0;

            const luna_acumulare: LunaAcumulare = {
                luna,
                sold_initial,
                suma_depusa: suma_bruta, // Report gross deposit
                profit,
                impozit: impozit_luna,
                comision: comisioane_luna_curenta,
                sold_final,
                top_up,
                retrageri,
                randament,
                plati_cumulate,
                valoare_rascumparare
            };

            this._luni.push(luna_acumulare);
        }

        return this._luni;
    }

    /**
     * Returnează totalul sumelor depuse
     */
    public get_total_economisit(): number {
        if (this._luni.length === 0) {
            this.genereaza_grafic_acumulare();
        }
        return this._luni.reduce((sum, l) => sum + l.suma_depusa, 0) + this.depunere_unica;
    }

    /**
     * Returnează soldul final
     */
    public get_sold_final(): number {
        if (this._luni.length === 0) {
            this.genereaza_grafic_acumulare();
        }
        return this._luni.length > 0 ? this._luni[this._luni.length - 1].sold_final : 0;
    }

    /**
     * Returnează totalul retragerilor
     */
    public get_total_retrageri(): number {
        if (this._luni.length === 0) {
            this.genereaza_grafic_acumulare();
        }
        return this._luni.reduce((sum, l) => sum + l.retrageri, 0);
    }

    /**
     * Returnează totalul impozitului
     */
    public get_total_impozit(): number {
        if (this._luni.length === 0) {
            this.genereaza_grafic_acumulare();
        }
        return this._luni.reduce((sum, l) => sum + l.impozit, 0);
    }

    /**
     * Calculează profitabilitatea totală
     */
    public get_profitabilitate(): number {
        const total_economisit = this.get_total_economisit();
        if (total_economisit === 0) {
            return 0;
        }

        const sold_final = this.get_sold_final();
        const total_retrageri = this.get_total_retrageri();

        const profitabilitate = (sold_final + total_retrageri - total_economisit) / total_economisit;
        return profitabilitate;
    }

    /**
     * Returnează un rezumat al planului de acumulare
     */
    public get_rezumat(): RezumatPlanAcumulare {
        if (this._luni.length === 0) {
            this.genereaza_grafic_acumulare();
        }

        return {
            depunere_unica: this.depunere_unica,
            suma_economisire_lunara: this.suma_economisire,
            total_economisit: this.get_total_economisit(),
            sold_final: this.get_sold_final(),
            profitabilitate: this.get_profitabilitate(),
            total_retrageri: this.get_total_retrageri(),
            total_impozit: this.get_total_impozit(),
            durata_luni: this.durata_contractului,
            evolutie_anuala: this.evolutie_anuala,
            valoare_rascumparare_finala: this._luni.length > 0 ? this._luni[this._luni.length - 1].valoare_rascumparare : 0,
        };
    }

    /**
     * Returnează graficul de acumulare (luni)
     */
    public get_luni(): LunaAcumulare[] {
        if (this._luni.length === 0) {
            this.genereaza_grafic_acumulare();
        }
        return this._luni;
    }
}
