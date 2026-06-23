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

const SubBullet = ({ children, colors }: { children: React.ReactNode; colors: any }) => (
    <View style={[createStyles(colors).bulletRow, { marginLeft: 20 }]}>
        <Text style={createStyles(colors).bullet}>○</Text>
        <Text style={createStyles(colors).bulletText}>{children}</Text>
    </View>
);

export default function PrivacyPolicy() {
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
                <Text style={styles.headerTitle}>Confidențialitate</Text>
            </View>
            <ScrollView style={styles.container} contentContainerStyle={styles.content}>
                <Text style={styles.title}>Politica de Confidențialitate</Text>
                <Text style={styles.date}>Ultima actualizare: 16 Februarie 2026</Text>
                <Text style={styles.date}>Versiune: 2.0</Text>

                {/* 1. OPERATOR DE DATE */}
                <Text style={styles.sectionTitle}>1. Operatorul de Date și Contact</Text>
                <Text style={styles.text}>
                    Operatorul de date cu caracter personal este <Text style={styles.bold}>Ivanciuc Vasile-Mihai-Ioan</Text>,
                    Consultant Financiar (în calitate de partener OVB).
                </Text>
                <Text style={styles.text}>
                    <Text style={styles.bold}>Contact pentru Protecția Datelor:</Text>
                    {'\n'}Email: office@consultmyfinance.com
                </Text>

                {/* 2. DATE COLECTATE */}
                <Text style={styles.sectionTitle}>2. Categorii de Date Colectate</Text>
                <Text style={styles.subtitle}>2.1 Date furnizate direct de dumneavoastră:</Text>
                <BulletPoint colors={colors}>Date de identificare: nume, prenume (opțional, doar la solicitarea de consultanță)</BulletPoint>
                <BulletPoint colors={colors}>Date de contact: adresă de email, număr de telefon</BulletPoint>
                <BulletPoint colors={colors}>Date financiare introduse în calculatoare: venituri, cheltuieli, economii, obiective financiare</BulletPoint>
                <BulletPoint colors={colors}>Preferințe de utilizare și setări ale aplicației</BulletPoint>

                <Text style={styles.subtitle}>2.2 Date colectate automat:</Text>
                <BulletPoint colors={colors}>Identificatori de dispozitiv (doar pentru funcționalitatea aplicației)</BulletPoint>
                <BulletPoint colors={colors}>Date tehnice: tip dispozitiv, versiune sistem de operare</BulletPoint>
                <BulletPoint colors={colors}>Date de utilizare anonimizate pentru îmbunătățirea serviciilor</BulletPoint>

                <Text style={styles.subtitle}>2.3 Date pe care NU le colectăm:</Text>
                <BulletPoint colors={colors}>Nu colectăm date bancare, numere de carduri sau credențiale de acces la conturi bancare</BulletPoint>
                <BulletPoint colors={colors}>Nu colectăm date biometrice</BulletPoint>
                <BulletPoint colors={colors}>Nu colectăm date de localizare precisă</BulletPoint>

                {/* 3. BAZA LEGALĂ */}
                <Text style={styles.sectionTitle}>3. Baza Legală pentru Prelucrare</Text>
                <Text style={styles.text}>
                    Prelucrăm datele dumneavoastră în conformitate cu Regulamentul (UE) 2016/679 (GDPR)
                    și Legea nr. 190/2018, pe baza următoarelor temeiuri juridice:
                </Text>
                <BulletPoint colors={colors}><Text style={styles.bold}>Consimțământ (Art. 6(1)(a) GDPR):</Text> pentru comunicări de marketing și procesarea formularului de contact</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Executarea contractului (Art. 6(1)(b) GDPR):</Text> pentru furnizarea serviciilor aplicației</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Obligații legale (Art. 6(1)(c) GDPR):</Text> pentru conformarea cu cerințele legale aplicabile</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Interese legitime (Art. 6(1)(f) GDPR):</Text> pentru îmbunătățirea serviciilor și securitatea aplicației</BulletPoint>

                {/* 4. SCOPURILE PRELUCRĂRII */}
                <Text style={styles.sectionTitle}>4. Scopurile Prelucrării Datelor</Text>
                <BulletPoint colors={colors}>Furnizarea serviciilor de calcul și analiză financiară personalizată</BulletPoint>
                <BulletPoint colors={colors}>Comunicarea cu dumneavoastră în legătură cu solicitările de consultanță</BulletPoint>
                <BulletPoint colors={colors}>Îmbunătățirea continuă a aplicației și a experienței utilizatorului</BulletPoint>
                <BulletPoint colors={colors}>Asigurarea securității și prevenirea fraudelor</BulletPoint>
                <BulletPoint colors={colors}>Respectarea obligațiilor legale și de reglementare</BulletPoint>
                <BulletPoint colors={colors}>Generarea de statistici anonimizate privind utilizarea aplicației</BulletPoint>

                {/* 5. STOCAREA DATELOR */}
                <Text style={styles.sectionTitle}>5. Stocarea și Securitatea Datelor</Text>
                <Text style={styles.subtitle}>5.1 Locația stocării:</Text>
                <BulletPoint colors={colors}><Text style={styles.bold}>Date locale:</Text> Majoritatea datelor financiare sunt stocate exclusiv pe dispozitivul dumneavoastră, criptat folosind standarde industriale (AES-256)</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Date în cloud:</Text> Datele transmise prin formularul de contact sunt stocate pe servere securizate în Uniunea Europeană</BulletPoint>

                <Text style={styles.subtitle}>5.2 Măsuri de securitate:</Text>
                <BulletPoint colors={colors}>Criptare end-to-end pentru datele transmise</BulletPoint>
                <BulletPoint colors={colors}>Autentificare securizată și control al accesului</BulletPoint>
                <BulletPoint colors={colors}>Monitorizare continuă a securității</BulletPoint>
                <BulletPoint colors={colors}>Backup-uri regulate și proceduri de recuperare în caz de dezastru</BulletPoint>
                <BulletPoint colors={colors}>Audituri periodice de securitate</BulletPoint>

                {/* 6. TRANSFERURI INTERNAȚIONALE */}
                <Text style={styles.sectionTitle}>6. Transferuri Internaționale de Date</Text>
                <Text style={styles.text}>
                    În principiu, datele dumneavoastră sunt procesate exclusiv în cadrul Spațiului Economic European (SEE).
                    În cazul în care transferul de date în afara SEE devine necesar, ne asigurăm că există garanții
                    adecvate, cum ar fi:
                </Text>
                <BulletPoint colors={colors}>Decizii de adecvare ale Comisiei Europene</BulletPoint>
                <BulletPoint colors={colors}>Clauze contractuale standard aprobate de Comisia Europeană</BulletPoint>
                <BulletPoint colors={colors}>Reguli corporative obligatorii</BulletPoint>

                {/* 7. DREPTURILE DUMNEAVOASTRĂ */}
                <Text style={styles.sectionTitle}>7. Drepturile Dumneavoastră conform GDPR</Text>
                <Text style={styles.text}>
                    În calitate de persoană vizată, aveți următoarele drepturi garantate de GDPR:
                </Text>
                <BulletPoint colors={colors}><Text style={styles.bold}>Dreptul de acces (Art. 15):</Text> Puteți solicita confirmarea prelucrării și o copie a datelor dumneavoastră</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Dreptul la rectificare (Art. 16):</Text> Puteți solicita corectarea datelor inexacte</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Dreptul la ștergere (Art. 17):</Text> Puteți solicita ștergerea datelor ("dreptul de a fi uitat") - disponibil direct din Setări</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Dreptul la restricționarea prelucrării (Art. 18):</Text> Puteți solicita limitarea prelucrării în anumite condiții</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Dreptul la portabilitatea datelor (Art. 20):</Text> Puteți solicita primirea datelor într-un format structurat</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Dreptul la opoziție (Art. 21):</Text> Vă puteți opune prelucrării în scopuri de marketing direct</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Dreptul de a nu fi supus unei decizii automate (Art. 22):</Text> Aveți dreptul de a nu fi supus unei decizii bazate exclusiv pe prelucrarea automată</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Dreptul de a retrage consimțământul:</Text> În orice moment, fără a afecta legalitatea prelucrării anterioare</BulletPoint>

                <Text style={[styles.text, { marginTop: 12 }]}>
                    Pentru exercitarea acestor drepturi, contactați-ne la: office@consultmyfinance.com
                </Text>

                {/* 8. COOKIES */}
                <Text style={styles.sectionTitle}>8. Cookie-uri și Tehnologii Similare</Text>
                <Text style={styles.text}>
                    Aplicația ConsultmyFinance este o aplicație mobilă nativă și nu utilizează cookie-uri în modul
                    tradițional. Cu toate acestea, utilizăm tehnologii similare pentru:
                </Text>
                <BulletPoint colors={colors}>Stocarea preferințelor de utilizare (ex: tema selectată)</BulletPoint>
                <BulletPoint colors={colors}>Menținerea sesiunii de utilizare</BulletPoint>
                <BulletPoint colors={colors}>Analiza anonimă a utilizării pentru îmbunătățirea aplicației</BulletPoint>

                {/* 9. PARTAJAREA CU TERȚI */}
                <Text style={styles.sectionTitle}>9. Partajarea Datelor cu Terți</Text>
                <Text style={styles.text}>
                    Nu vindem și nu închiriem datele dumneavoastră personale. Putem partaja date cu:
                </Text>
                <BulletPoint colors={colors}><Text style={styles.bold}>Furnizori de servicii:</Text> care ne ajută să operăm aplicația (găzduire, email), obligați contractual să protejeze datele</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Consultanți financiari parteneri:</Text> doar cu consimțământul dumneavoastră explicit, pentru a vă pune în legătură cu profesioniști</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Autorități:</Text> când legea ne obligă sau pentru protejarea drepturilor noastre legale</BulletPoint>

                <Text style={styles.subtitle}>Servicii terțe utilizate:</Text>
                <BulletPoint colors={colors}>Firebase (Google) - autentificare și funcționalități cloud</BulletPoint>
                <BulletPoint colors={colors}>Expo - infrastructură de dezvoltare aplicații mobile</BulletPoint>
                <BulletPoint colors={colors}>EmailJS/Resend - pentru procesarea formularelor de contact</BulletPoint>

                {/* 10. RETENȚIA DATELOR */}
                <Text style={styles.sectionTitle}>10. Perioada de Retenție a Datelor</Text>
                <BulletPoint colors={colors}><Text style={styles.bold}>Date locale:</Text> Păstrate pe dispozitiv până la ștergerea aplicației sau utilizarea funcției "Ștergere Cont"</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Date de contact:</Text> Maximum 3 ani de la ultima interacțiune</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Date pentru obligații legale:</Text> Conform termenelor legale aplicabile (ex: 10 ani pentru documente fiscale)</BulletPoint>
                <BulletPoint colors={colors}><Text style={styles.bold}>Date anonimizate:</Text> Pot fi păstrate pe termen nelimitat în scopuri statistice</BulletPoint>

                {/* 11. MODIFICĂRI */}
                <Text style={styles.sectionTitle}>11. Modificări ale Politicii</Text>
                <Text style={styles.text}>
                    Ne rezervăm dreptul de a actualiza această politică. Vă vom notifica despre modificări
                    semnificative prin intermediul aplicației sau prin email (dacă l-ați furnizat).
                    Vă recomandăm să consultați periodic această pagină.
                </Text>

                {/* 12. CONTACT ȘI RECLAMAȚII */}
                <Text style={styles.sectionTitle}>12. Contact și Reclamații</Text>
                <Text style={styles.text}>
                    Pentru orice întrebări, solicitări sau reclamații privind protecția datelor:
                </Text>
                <BulletPoint colors={colors}><Text style={styles.bold}>Email:</Text> office@consultmyfinance.com</BulletPoint>

                <Text style={[styles.text, { marginTop: 16 }]}>
                    <Text style={styles.bold}>Autoritatea de Supraveghere:</Text>
                    {'\n'}Dacă considerați că drepturile dumneavoastră au fost încălcate, aveți dreptul să depuneți
                    o plângere la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal (ANSPDCP):
                </Text>
                <BulletPoint colors={colors}>Website: www.dataprotection.ro</BulletPoint>
                <BulletPoint colors={colors}>Adresă: B-dul G-ral. Gheorghe Magheru nr. 28-30, sector 1, București</BulletPoint>
                <BulletPoint colors={colors}>Email: anspdcp@dataprotection.ro</BulletPoint>
                <BulletPoint colors={colors}>Telefon: +40 318 059 211</BulletPoint>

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
    sectionTitle: { fontSize: 18, fontWeight: '800', marginTop: 28, marginBottom: 12, color: colors.primary },
    subtitle: { fontSize: 15, fontWeight: '700', marginTop: 16, marginBottom: 10, color: colors.text },
    text: { color: colors.muted, lineHeight: 24, fontWeight: '500', marginBottom: 8 },
    bold: { fontWeight: '700', color: colors.text },
    bulletRow: { flexDirection: 'row', marginBottom: 10, paddingLeft: 8 },
    bullet: { marginRight: 12, color: colors.primary, fontSize: 18, fontWeight: 'bold' },
    bulletText: { flex: 1, color: colors.muted, lineHeight: 22, fontWeight: '500' }
});
