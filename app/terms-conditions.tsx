import React from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { ChevronLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';

const BulletPoint = ({ children, colors }: { children: React.ReactNode; colors: any }) => (
    <View style={createStyles(colors).bulletRow}>
        <Text style={createStyles(colors).bullet}>•</Text>
        <Text style={createStyles(colors).bulletText}>{children}</Text>
    </View>
);

export default function TermsConditions() {
    const router = useRouter();
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Termeni și Condiții</Text>
            </View>
            <ScrollView style={styles.container} contentContainerStyle={styles.content}>
                <Text style={styles.title}>Termeni și Condiții de Utilizare</Text>
                <Text style={styles.date}>Ultima actualizare: 16 Februarie 2026</Text>
                <Text style={styles.date}>Versiune: 2.0</Text>

                <Text style={styles.intro}>
                    Vă rugăm să citiți cu atenție acești Termeni și Condiții înainte de a utiliza aplicația ConsultmyFinance.
                    Prin accesarea sau utilizarea serviciilor noastre, confirmați că ați citit, înțeles și acceptat
                    să fiți obligat de acești termeni.
                </Text>

                {/* 1. DEFINIȚII */}
                <Text style={styles.sectionTitle}>1. Definiții și Interpretare</Text>
                <Text style={styles.subtitle}>1.1 Definiții:</Text>
                <BulletPoint colors={colors}><Text style={styles.bold}>"Aplicația"</Text> sau <Text style={styles.bold}>"ConsultmyFinance"</Text> - aplicația mobilă ConsultmyFinance și toate serviciile asociate</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>"Operator"</Text> sau <Text style={styles.bold}>"Noi"</Text> - Ivanciuc Vasile-Mihai-Ioan, Consultant Financiar</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>"Utilizator"</Text> sau <Text style={styles.bold}>"Dumneavoastră"</Text> - orice persoană care accesează sau utilizează Aplicația</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>"Servicii"</Text> - toate funcționalitățile oferite prin Aplicație, inclusiv calculatoarele financiare, analizele și materialele educaționale</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>"Conținut"</Text> - texte, grafice, imagini, informații și alte materiale disponibile în Aplicație</BulletPoint>

                <Text style={styles.subtitle}>1.2 Interpretare:</Text>
                <Text style={styles.text}>
                    Cuvintele la singular includ pluralul și invers. Titlurile secțiunilor sunt doar pentru
                    referință și nu afectează interpretarea acestor Termeni.
                </Text>

                {/* 2. ACCEPTAREA TERMENILOR */}
                <Text style={styles.sectionTitle}>2. Acceptarea Termenilor</Text>
                <Text style={styles.text}>
                    2.1 Prin descărcarea, instalarea sau utilizarea Aplicației ConsultmyFinance, declarați că:
                </Text>
                <BulletPoint colors={colors}>Aveți cel puțin 18 ani sau vârsta legală majoratului în jurisdicția dumneavoastră</BulletPoint>
                <BulletPoint colors={colors}>Aveți capacitatea juridică deplină de a încheia un contract obligatoriu din punct de vedere legal</BulletPoint>
                <BulletPoint colors={colors}>Acceptați în totalitate acești Termeni și Condiții</BulletPoint>
                <BulletPoint colors={colors}>Acceptați Politica noastră de Confidențialitate</BulletPoint>

                <Text style={styles.text}>
                    2.2 Dacă nu sunteți de acord cu oricare dintre acești termeni, vă rugăm să nu utilizați Aplicația
                    și să o dezinstalați de pe dispozitivul dumneavoastră.
                </Text>

                {/* 3. DESCRIEREA SERVICIILOR */}
                <Text style={styles.sectionTitle}>3. Descrierea Serviciilor</Text>
                <Text style={styles.text}>
                    3.1 ConsultmyFinance oferă următoarele servicii:
                </Text>
                <BulletPoint colors={colors}><Text style={styles.bold}>Calculatoare financiare:</Text> instrumente de calcul pentru credite, pensii, fonduri de urgență, asigurări și educația copiilor</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Analize personalizate:</Text> evaluări bazate pe datele introduse de utilizator</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Materiale educaționale:</Text> informații despre concepte financiare</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Conectare cu consultanți:</Text> posibilitatea de a solicita consultanță profesională (opțional)</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Știri financiare:</Text> agregare de informații financiare din surse publice</BulletPoint>

                <Text style={[styles.text, styles.important]}>
                    3.2 IMPORTANT: Serviciile noastre sunt oferite EXCLUSIV în scop informativ și educațional.
                    ConsultmyFinance NU este o instituție financiară autorizată, bancă, societate de asigurări,
                    fond de pensii sau consilier de investiții autorizat ASF.
                </Text>

                {/* 4. ELIGIBILITATE */}
                <Text style={styles.sectionTitle}>4. Eligibilitate și Înregistrare Cont</Text>
                <Text style={styles.text}>
                    4.1 Pentru a utiliza Aplicația, trebuie să:
                </Text>
                <BulletPoint colors={colors}>Aveți cel puțin 18 ani</BulletPoint>
                <BulletPoint colors={colors}>Furnizați informații corecte și complete</BulletPoint>
                <BulletPoint colors={colors}>Mențineți confidențialitatea datelor de acces</BulletPoint>
                <BulletPoint colors={colors}>Nu utilizați Aplicația în scopuri ilegale</BulletPoint>

                <Text style={styles.text}>
                    4.2 Ne rezervăm dreptul de a refuza serviciile, de a suspenda sau închide conturile
                    care încalcă acești termeni.
                </Text>

                {/* 5. UTILIZAREA CORECTĂ */}
                <Text style={styles.sectionTitle}>5. Utilizarea Corectă a Serviciilor</Text>
                <Text style={styles.text}>
                    5.1 Vă angajați să NU:
                </Text>
                <BulletPoint colors={colors}>Utilizați Aplicația pentru activități ilegale sau frauduloase</BulletPoint>
                <BulletPoint colors={colors}>Încercați să obțineți acces neautorizat la sisteme sau date</BulletPoint>
                <BulletPoint colors={colors}>Transmiteți viruși, malware sau cod dăunător</BulletPoint>
                <BulletPoint colors={colors}>Copiați, modificați sau distribuiți Aplicația fără autorizare</BulletPoint>
                <BulletPoint colors={colors}>Utilizați Aplicația pentru spam sau hărțuire</BulletPoint>
                <BulletPoint colors={colors}>Faceți reverse engineering sau decompilați codul sursă</BulletPoint>
                <BulletPoint colors={colors}>Creați conturi false sau vă prezentați drept altă persoană</BulletPoint>
                <BulletPoint colors={colors}>Interferați cu funcționarea normală a Aplicației</BulletPoint>

                <Text style={styles.text}>
                    5.2 Încălcarea acestor reguli poate duce la suspendarea imediată a accesului și
                    la posibile acțiuni legale.
                </Text>

                {/* 6. PROPRIETATE INTELECTUALĂ */}
                <Text style={styles.sectionTitle}>6. Proprietate Intelectuală</Text>
                <Text style={styles.text}>
                    6.1 Toate drepturile de proprietate intelectuală asupra Aplicației, inclusiv dar nelimitat la:
                </Text>
                <BulletPoint colors={colors}>Cod sursă, algoritmi și software</BulletPoint>
                <BulletPoint colors={colors}>Design, grafică, iconuri și interfață utilizator</BulletPoint>
                <BulletPoint colors={colors}>Texte, conținut și materiale educaționale</BulletPoint>
                <BulletPoint colors={colors}>Mărci comerciale, logo-uri și denumiri</BulletPoint>
                <BulletPoint colors={colors}>Baze de date și structuri de date</BulletPoint>

                <Text style={styles.text}>
                    aparțin exclusiv lui Ivanciuc Vasile-Mihai-Ioan sau licențiatorilor săi și sunt protejate de legislația
                    română și internațională privind drepturile de autor și proprietatea intelectuală.
                </Text>

                <Text style={styles.text}>
                    6.2 Vă acordăm o licență limitată, neexclusivă, netransferabilă și revocabilă pentru
                    utilizarea personală a Aplicației, în conformitate cu acești Termeni.
                </Text>

                {/* 7. CONȚINUT UTILIZATOR */}
                <Text style={styles.sectionTitle}>7. Conținut Generat de Utilizatori</Text>
                <Text style={styles.text}>
                    7.1 Datele financiare pe care le introduceți în Aplicație rămân proprietatea dumneavoastră.
                    Ne acordați o licență limitată pentru a procesa aceste date exclusiv în scopul
                    furnizării Serviciilor.
                </Text>
                <Text style={styles.text}>
                    7.2 Sunteți responsabil pentru acuratețea și legalitatea datelor pe care le introduceți.
                </Text>

                <Text style={styles.subtitle}>7.3 Parametri de Simulare și Surse de Date</Text>
                <Text style={styles.text}>
                    Aplicația ConsultmyFinance utilizează în algoritmii de calcul parametri de cost (taxe, comisioane, randamente proiectate) extrași din ofertele publice ale furnizorilor de produse financiare menționați (ex: Allianz Țiriac, Signal Iduna).
                </Text>

                <View style={styles.important}>
                    <Text style={[styles.bold, { marginBottom: 8 }]}>Precizări Legale Importante:</Text>

                    <Text style={styles.text}>
                        1. <Text style={styles.bold}>Lipsa Afilierii:</Text> ConsultmyFinance este un instrument independent și NU este afiliat, sponsorizat, autorizat sau partener oficial al companiilor Allianz Țiriac Asigurări S.A. sau Signal Iduna Asigurare Reasigurare S.A.
                    </Text>

                    <Text style={styles.text}>
                        2. <Text style={styles.bold}>Actualizarea Datelor:</Text> Acești parametri sunt preluați din ofertele publice ale furnizorilor terți și pot suferi modificări de către aceștia fără preaviz. ConsultmyFinance depune eforturi pentru actualizarea lor, însă nu garantează acuratețea sau menținerea acestor cote în timp real.
                    </Text>

                    <Text style={styles.text}>
                        3. <Text style={styles.bold}>Prevalența Ofertei Oficiale:</Text> Rezultatele afișate sunt simulări cu titlu informativ. În cazul oricărei discrepanțe între calculele aplicației și oferta oficială/contractul furnizorului, documentația oficială a instituției financiare prevalează.
                    </Text>

                    <Text style={styles.text}>
                        4. <Text style={styles.bold}>Verificarea Surselor:</Text> Utilizatorul are obligația de a verifica termenii și condițiile finale direct pe site-urile oficiale ale furnizorilor înainte de a lua orice decizie financiară.
                    </Text>
                </View>

                <Text style={[styles.bold, { marginTop: 16, marginBottom: 8 }]}>Parametri de cost utilizați în simulări:</Text>

                <Text style={[styles.bold, { color: colors.primary }]}>A. SIGNAL IDUNA (101 Invest)</Text>
                <BulletPoint colors={colors}>Taxă alocare inițială: 5% (anul 1), 2.5% (anul 2), 0% ulterior</BulletPoint>
                <BulletPoint colors={colors}>Comision administrare anual fix: 3.7 EUR (echivalent RON)</BulletPoint>
                <BulletPoint colors={colors}>Taxă colectare: 0.2 EUR / plată</BulletPoint>
                <BulletPoint colors={colors}>Taxă ASF: 0.8% din prima brută</BulletPoint>
                <BulletPoint colors={colors}>Taxă recuperare costuri inițiale: 0.3% din valoarea contului</BulletPoint>
                <BulletPoint colors={colors}>Penalitate Răscumpărare (Surrender): 100% în primii 2 ani, descrescător ulterior</BulletPoint>

                <Text style={[styles.bold, { color: colors.primary, marginTop: 12 }]}>B. ALLIANZ TIRIAC (Dinamic Invest)</Text>
                <BulletPoint colors={colors}>Taxă alocare: 3% constant</BulletPoint>
                <BulletPoint colors={colors}>Taxă administrare activ: ~1.29% - 2.3% anual (în funcție de structura fondului)</BulletPoint>
                <BulletPoint colors={colors}>Taxă răscumpărare unități inițiale: 100% în primii ani, conform tabelului de rascumpărare</BulletPoint>

                <View style={styles.warningBox}>
                    <Text style={styles.warningText}>
                        * Randamentele afișate de 10% (optimizat) sunt PROIECȚII brute ale pieței.
                        Rezultatele nete simulate în aplicație includ deducerea tuturor taxelor de mai sus pentru transparență totală.
                    </Text>
                </View>

                {/* 8. DISCLAIMER FINANCIAR - FOARTE IMPORTANT */}
                <Text style={styles.sectionTitle}>8. Limitarea Răspunderii și Disclaimer Legal</Text>
                <View style={styles.warningBox}>
                    <Text style={styles.warningTitle}>⚠️ EXONERARE DE RĂSPUNDERE</Text>
                    <Text style={styles.warningText}>
                        Aplicația ConsultmyFinance oferă exclusiv simulări cu titlu informativ și nu constituie consultanță financiară, juridică sau fiscală. Utilizatorul își asumă întreaga responsabilitate pentru modul în care folosește aceste date. Dezvoltatorul nu poate fi tras la răspundere pentru nicio pierdere directă sau indirectă rezultată din utilizarea aplicației.
                    </Text>
                </View>

                <Text style={styles.text}>
                    8.1 NU suntem și NU acționăm ca:
                </Text>
                <BulletPoint colors={colors}>Consilier de investiții autorizat ASF</BulletPoint>
                <BulletPoint colors={colors}>Instituție de credit sau bancă</BulletPoint>
                <BulletPoint colors={colors}>Broker sau intermediar financiar</BulletPoint>
                <BulletPoint colors={colors}>Societate de asigurări</BulletPoint>
                <BulletPoint colors={colors}>Administrator de fonduri de pensii</BulletPoint>
                <BulletPoint colors={colors}>Consultant fiscal sau juridic</BulletPoint>

                <Text style={styles.text}>
                    8.2 Rezultatele calculatoarelor sunt ESTIMĂRI bazate pe datele introduse și pe
                    ipoteze generale. Acestea:
                </Text>
                <BulletPoint colors={colors}>NU constituie o ofertă sau recomandare de produse financiare</BulletPoint>
                <BulletPoint colors={colors}>NU garantează rezultate reale sau performanțe viitoare</BulletPoint>
                <BulletPoint colors={colors}>NU iau în considerare situația dumneavoastră financiară completă</BulletPoint>
                <BulletPoint colors={colors}>Pot diferi semnificativ de condițiile reale ale pieței</BulletPoint>

                <Text style={styles.text}>
                    8.3 Înainte de a lua orice decizie financiară importantă, vă recomandăm ÎNTOTDEAUNA
                    să consultați un profesionist autorizat (consilier financiar, avocat, contabil).
                </Text>

                <Text style={styles.text}>
                    8.4 Ivanciuc Vasile-Mihai-Ioan NU este responsabil pentru:
                </Text>
                <BulletPoint colors={colors}>Pierderi financiare rezultate din decizii bazate pe informațiile din Aplicație</BulletPoint>
                <BulletPoint colors={colors}>Inexactități în calcule datorate datelor introduse incorect</BulletPoint>
                <BulletPoint colors={colors}>Diferențe între estimări și condițiile reale ale produselor financiare</BulletPoint>
                <BulletPoint colors={colors}>Modificări legislative sau de piață care afectează calculele</BulletPoint>
                <BulletPoint colors={colors}>Întreruperi ale serviciului sau pierderi de date</BulletPoint>

                {/* 9. GARANȚII ȘI DECLINĂRI */}
                <Text style={styles.sectionTitle}>9. Garanții și Declinări ("AS IS")</Text>
                <Text style={styles.text}>
                    9.1 Aplicația este furnizată „în starea în care se află” ("AS IS") și "DUPĂ DISPONIBILITATE" ("AS AVAILABLE"),
                    fără nicio garanție expresă sau implicită. Nu garantăm că algoritmii de calcul vor fi mereu 100% preciși în raport cu schimbările legislative sau de piață instantanee.
                </Text>
                <Text style={styles.text}>
                    9.2 Nu garantăm că:
                </Text>
                <BulletPoint colors={colors}>Aplicația va funcționa neîntrerupt sau fără erori</BulletPoint>
                <BulletPoint colors={colors}>Informațiile sunt complete, exacte sau actualizate în timp real cu piața</BulletPoint>
                <BulletPoint colors={colors}>Aplicația este compatibilă cu toate dispozitivele</BulletPoint>
                <BulletPoint colors={colors}>Defectele vor fi corectate într-un anumit termen</BulletPoint>

                <Text style={styles.text}>
                    9.3 În măsura maximă permisă de lege, răspunderea noastră totală este limitată la
                    valoarea plătită de dumneavoastră pentru servicii în ultimele 12 luni sau 100 EUR,
                    oricare este mai mare.
                </Text>

                {/* 10. INDEMNIZARE */}
                <Text style={styles.sectionTitle}>10. Indemnizare</Text>
                <Text style={styles.text}>
                    Vă angajați să despăgubiți și să exonerați pe Ivanciuc Vasile-Mihai-Ioan, afiliații, directorii,
                    angajații și partenerii de orice reclamații, pierderi, daune sau cheltuieli
                    (inclusiv onorarii avocațiale) care rezultă din:
                </Text>
                <BulletPoint colors={colors}>Încălcarea acestor Termeni de către dumneavoastră</BulletPoint>
                <BulletPoint colors={colors}>Utilizarea necorespunzătoare a Aplicației</BulletPoint>
                <BulletPoint colors={colors}>Încălcarea drepturilor terților</BulletPoint>
                <BulletPoint colors={colors}>Informații inexacte furnizate de dumneavoastră</BulletPoint>

                {/* 11. ÎNCETAREA ACCESULUI */}
                <Text style={styles.sectionTitle}>11. Încetarea Accesului</Text>
                <Text style={styles.text}>
                    11.1 Puteți înceta utilizarea Aplicației în orice moment prin dezinstalare și
                    ștergerea contului din Setări.
                </Text>
                <Text style={styles.text}>
                    11.2 Ne rezervăm dreptul de a suspenda sau înceta accesul dumneavoastră,
                    cu sau fără notificare, pentru:
                </Text>
                <BulletPoint colors={colors}>Încălcarea acestor Termeni</BulletPoint>
                <BulletPoint colors={colors}>Activități suspecte sau frauduloase</BulletPoint>
                <BulletPoint colors={colors}>Solicitări ale autorităților competente</BulletPoint>
                <BulletPoint colors={colors}>Întreruperea serviciilor din motive tehnice sau comerciale</BulletPoint>

                {/* 12. MODIFICAREA TERMENILOR */}
                <Text style={styles.sectionTitle}>12. Modificarea Termenilor</Text>
                <Text style={styles.text}>
                    12.1 Ne rezervăm dreptul de a modifica acești Termeni în orice moment.
                    Modificările intră în vigoare la publicarea în Aplicație.
                </Text>
                <Text style={styles.text}>
                    12.2 Pentru modificări substanțiale, vă vom notifica prin intermediul Aplicației
                    sau prin email cu cel puțin 15 zile înainte de intrarea în vigoare.
                </Text>
                <Text style={styles.text}>
                    12.3 Continuarea utilizării Aplicației după modificări constituie acceptarea
                    noilor termeni.
                </Text>

                {/* 13. LEGEA APLICABILĂ */}
                <Text style={styles.sectionTitle}>13. Legea Aplicabilă și Jurisdicție</Text>
                <Text style={styles.text}>
                    13.1 Acești Termeni sunt guvernați de legislația din România, fără a ține cont
                    de principiile conflictului de legi.
                </Text>
                <Text style={styles.text}>
                    13.2 Orice litigiu va fi soluționat de instanțele competente din București, România.
                </Text>
                <Text style={styles.text}>
                    13.3 În calitate de consumator din UE, beneficiați de protecția oferită de
                    dispozițiile obligatorii ale legislației țării dumneavoastră de reședință.
                </Text>
                <Text style={styles.text}>
                    13.4 Platforma de Soluționare Online a Litigiilor (SOL) a Comisiei Europene
                    este disponibilă la: https://ec.europa.eu/consumers/odr
                </Text>

                {/* 14. DISPOZIȚII FINALE */}
                <Text style={styles.sectionTitle}>14. Dispoziții Finale</Text>
                <Text style={styles.text}>
                    14.1 <Text style={styles.bold}>Întregul acord:</Text> Acești Termeni, împreună cu Politica de
                    Confidențialitate, constituie întregul acord între dumneavoastră și Ivanciuc Vasile-Mihai-Ioan.
                </Text>
                <Text style={styles.text}>
                    14.2 <Text style={styles.bold}>Separabilitate:</Text> Dacă o prevedere este declarată nulă
                    sau inaplicabilă, restul prevederilor rămân în vigoare.
                </Text>
                <Text style={styles.text}>
                    14.3 <Text style={styles.bold}>Renunțare:</Text> Neexercitarea unui drept nu constituie
                    renunțare la acel drept.
                </Text>
                <Text style={styles.text}>
                    14.4 <Text style={styles.bold}>Cesiune:</Text> Nu puteți cesiona drepturile sau obligațiile
                    din acești Termeni fără acordul nostru scris.
                </Text>
                <Text style={styles.text}>
                    14.5 <Text style={styles.bold}>Forță majoră:</Text> Nu suntem responsabili pentru
                    neexecutare cauzată de împrejurări în afara controlului nostru rezonabil.
                </Text>

                {/* 15. CONTACT */}
                <Text style={styles.sectionTitle}>15. Contact</Text>
                <Text style={styles.text}>
                    Pentru întrebări, sugestii sau reclamații privind acești Termeni:
                </Text>
                <BulletPoint colors={colors}><Text style={styles.bold}>Email:</Text> office@consultmyfinance.com</BulletPoint>

                <Text style={[styles.text, { marginTop: 24, textAlign: 'center', fontStyle: 'italic' }]}>
                    Prin utilizarea aplicației ConsultmyFinance, confirmați că ați citit, înțeles și
                    acceptat acești Termeni și Condiții în totalitate.
                </Text>

                {/* 16. COD DE CONDUITĂ ȘI DUELURI */}
                <Text style={styles.sectionTitle}>16. Cod de Conduită și Dueluri</Text>
                <Text style={styles.text}>
                    16.1 Componenta socială a aplicației (Duelurile) are un scop pur recreativ și educațional. Utilizatorii se angajează să:
                </Text>
                <BulletPoint colors={colors}>Nu folosească nume de profil ofensatoare, obscene sau care imită branduri/entități cunoscute.</BulletPoint>
                <BulletPoint colors={colors}>Mențină un spirit de fair-play. Duelurile nu implică pariuri, transferuri de bani reali sau recompense cu valoare monetară.</BulletPoint>
                <BulletPoint colors={colors}>Nu utilizeze funcția de chat pentru spam, hărțuire sau promovarea de servicii externe neautorizate.</BulletPoint>

                {/* 17. SECURITATEA DATELOR ȘI CRIPTARE */}
                <Text style={styles.sectionTitle}>17. Securitatea Datelor și Criptare</Text>
                <Text style={styles.text}>
                    17.1 ConsultmyFinance pune preț pe securitatea datelor dumneavoastră. Toate datele financiare introduse în simulatoare sunt procesate local pe dispozitivul dumneavoastră sau transmise securizat (SSL/TLS) către infrastructura noastră cloud (Firebase/Supabase).
                </Text>
                <Text style={styles.text}>
                    17.2 În conformitate cu cerințele magazinelor de aplicații (Apple App Store / Google Play), utilizatorii au la dispoziție un buton clar de „Ștergere Cont” în secțiunea de Setări, care elimină definitiv toate datele asociate (GDPR).
                </Text>

                {/* 18. BARIERA DE VÂRSTĂ ȘI UTILIZAREA DE CĂTRE MINORI */}
                <Text style={styles.sectionTitle}>18. Bariera de Vârstă și Utilizarea de către Minori</Text>
                <Text style={styles.text}>
                    18.1 Utilizarea serviciilor ConsultmyFinance, în special a serviciilor de consultanță, este rezervată exclusiv persoanelor care au împlinit vârsta de 18 ani și au capacitate deplină de exercițiu.
                </Text>
                <Text style={styles.text}>
                    18.2 <Text style={styles.bold}>Invalidarea solicitărilor:</Text> Orice solicitare identificată ca provenind de la un minor va fi considerată nulă, iar datele asociate vor fi șterse imediat, fără notificare prealabilă, în conformitate cu politicile noastre de siguranță și GDPR.
                </Text>
                <Text style={styles.text}>
                    18.3 <Text style={styles.bold}>Diligența necesară și buna-credință:</Text> Prin intermediul barierelor de vârstă și a avertismentelor implementate, dezvoltatorul depune toate diligențele necesare pentru a preveni utilizarea serviciilor de către minori. Orice declarație falsă privind vârsta aparține exclusiv utilizatorului.
                </Text>
                <Text style={styles.text}>
                    18.4 <Text style={styles.bold}>Exonerare:</Text> Dezvoltatorul nu poate fi tras la răspundere pentru nicio decizie sau acțiune întreprinsă de un minor care a eludat barierele de vârstă prin furnizarea de informații false.
                </Text>

                <View style={{ height: 80 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    header: { flexDirection: 'row', alignItems: 'center', padding: 20, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border },
    backBtn: { padding: 8, marginLeft: -8, marginRight: 12 },
    headerTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
    container: { flex: 1 },
    content: { padding: 24 },
    title: { fontSize: 28, fontWeight: '900', color: colors.text, marginBottom: 8 },
    date: { color: colors.muted, marginBottom: 4, fontWeight: '600' },
    intro: { color: colors.muted, lineHeight: 24, fontWeight: '500', marginTop: 16, marginBottom: 8, fontStyle: 'italic' },
    sectionTitle: { fontSize: 18, fontWeight: '800', marginTop: 28, marginBottom: 12, color: colors.primary },
    subtitle: { fontSize: 15, fontWeight: '700', marginTop: 16, marginBottom: 10, color: colors.text },
    text: { color: colors.muted, lineHeight: 24, fontWeight: '500', marginBottom: 8 },
    bold: { fontWeight: '700', color: colors.text },
    important: { backgroundColor: colors.warning + '15', padding: 12, borderRadius: 8, borderLeftWidth: 3, borderLeftColor: colors.warning },
    bulletRow: { flexDirection: 'row', marginBottom: 10, paddingLeft: 8 },
    bullet: { marginRight: 12, color: colors.primary, fontSize: 18, fontWeight: 'bold' },
    bulletText: { flex: 1, color: colors.muted, lineHeight: 22, fontWeight: '500' },
    warningBox: { backgroundColor: colors.error + '15', padding: 16, borderRadius: 12, marginVertical: 16, borderWidth: 1, borderColor: colors.error + '30' },
    warningTitle: { fontSize: 16, fontWeight: '800', color: colors.error, marginBottom: 8, textAlign: 'center' },
    warningText: { color: colors.text, lineHeight: 22, fontWeight: '600', textAlign: 'center' }
});

