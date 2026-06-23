import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Modal, Alert, ScrollView, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { supabase } from '@/data/supabaseClient';
import {
    RESEND_API_KEY,
    FROM_EMAIL,
    RECIPIENT_EMAIL,
} from '@/presentation/styles/emailConfig';

type Props = {
    calculatorData: any;
    inputs: any;
};

const CALENDLY_URL = 'https://calendly.com/mihaiivanciuc11/vasile-ivanciuc-consultanta-financiara-45-de-minute';

export default function ScheduleConsultation({ calculatorData, inputs }: Props) {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [age, setAge] = useState('');
    // Zilele și intervalele au fost înlocuite cu integrarea Calendly
    const [isLoading, setIsLoading] = useState(false);
    const [consentChecked, setConsentChecked] = useState(false);
    const [ageConfirmed, setAgeConfirmed] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    // Pre-completare vârstă din simulator
    React.useEffect(() => {
        if (inputs?.ageSim && !age) {
            setAge(inputs.ageSim);
        }
    }, [inputs?.ageSim]);



    const formatDataAsHtmlList = (data: any, titleStr: string) => {
        try {
            if (!data) return '';
            if (typeof data === 'string') return `<p><strong>${titleStr}:</strong> ${data}</p>`;
            
            let listItems = '';
            Object.entries(data).forEach(([key, value]) => {
                // Ascundem datele raw mari, cum ar fi array-urile folosite la grafice, pentru a pastra emailul curat
                if (key === 'data1' || key === 'data2' || Array.isArray(value)) return; 
                
                // Formateaza "camelCase" in "Camel Case" pentru a fi lizibil pe email pentru admin
                let cleanKey = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                
                // Mapare etichete in Romana pentru email-ul de lead
                const romanianLabels: Record<string, string> = {
                    'amount': 'Sold Credit',
                    'period': 'Perioadă (ani)',
                    'interest': 'Dobândă (%)',
                    'monthlyExtra': 'Suma Extra (RON)',
                    'netIncome': 'Venit Net (RON)',
                    'dependents': 'Dependenți',
                    'seniority': 'Vechime job (luni)',
                    'ageSim': 'Vârstă (simulator)',
                    'isMarried': 'Căsătorit(ă)',
                    'monthlyPayment': 'Rată lunară',
                    'totalPaid': 'Total de plată',
                    'savedInterest': 'Dobândă salvată'
                };

                if (romanianLabels[key]) {
                    cleanKey = romanianLabels[key];
                }
                
                let displayValue = value;
                if (typeof value === 'number') {
                    displayValue = Number.isInteger(value) ? value : value.toFixed(2);
                } else if (typeof value === 'object' && value !== null) {
                    displayValue = JSON.stringify(value);
                }
                
                listItems += `<li style="margin-bottom: 8px; border-bottom: 1px dashed #cbd5e1; padding-bottom: 4px;">
                                <strong style="color:#475569;">${cleanKey}:</strong> 
                                <span style="color:#0f172a; font-weight: 600; float: right;">${displayValue}</span>
                              </li>`;
            });

            return `
            <div style="background: #f8fafc; padding: 20px; border-radius: 12px; margin-bottom: 16px; border: 1px solid #e2e8f0;">
                <h4 style="margin-top: 0; color: #2563eb; margin-bottom: 16px; font-size: 16px;">${titleStr}</h4>
                <ul style="list-style-type: none; padding-left: 0; margin: 0; font-size: 14px;">
                    ${listItems}
                </ul>
            </div>`;
        } catch (e) {
            return '';
        }
    };

    const sendLead = async () => {
        console.log('[LeadGen] Start proces trimitere...');

        const showAlert = (title: string, msg: string) => {
            if (typeof window !== 'undefined' && window.alert) {
                window.alert(`${title}\n\n${msg}`);
            } else {
                Alert.alert(title, msg);
            }
        };

        if (!name || !phone || !email || !age) {
            showAlert('Eroare', 'Te rugăm să completezi Nume, Telefon, Email și Vârstă.');
            return;
        }

        const numericAge = parseInt(age);
        if (isNaN(numericAge) || numericAge < 18) {
            showAlert('Eroare', 'Trebuie să ai minim 18 ani pentru a solicita consultanță.');
            return;
        }



        if (!consentChecked) {
            showAlert('Eroare', 'Te rugăm să accepți prelucrarea datelor pentru a putea fi contactat.');
            return;
        }

        if (!ageConfirmed) {
            showAlert('Eroare', 'Serviciul este disponibil exclusiv persoanelor cu vârsta peste 18 ani.');
            return;
        }

        setIsLoading(true);

        try {
            // 1. Salvare în Supabase (Cerință Master Prompt)
            const { error: supabaseError } = await supabase
                .from('consultancy_leads')
                .insert([
                    {
                        name,
                        phone,
                        email,
                        age: parseInt(age),
                        preferred_time: 'Programare via Calendly',
                        simulation_data: { inputs, results: calculatorData },
                        consent_given: true,
                        status: 'pending'
                    }
                ]);

            if (supabaseError) {
                console.warn('[Supabase] Eroare la salvare lead:', supabaseError);
                // Continuăm oricum cu email-ul pentru siguranță
            }

            // 2. Trimitere Email Backup (Resend)
            const inputsHtml = formatDataAsHtmlList(inputs, "1. Date Introduse (Ce a cerut)");
            const resultsHtml = formatDataAsHtmlList(calculatorData, "2. Rezultate Obținute (Ce a rezultat)");

            const emailBody = {
                from: FROM_EMAIL,
                to: [RECIPIENT_EMAIL],
                subject: `Prospect ConsultmyFinance: ${name}`,
                html: `
                    <div style="font-family: sans-serif; padding: 20px; color: #334155; max-width: 600px; margin: 0 auto; background: #ffffff;">
                        <h2 style="color: #2563eb; margin-bottom: 24px; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px;">Solicitare Nouă de Consultanță</h2>
                        <p style="margin: 4px 0;"><strong>Nume:</strong> ${name}</p>
                        <p style="margin: 4px 0;"><strong>Telefon:</strong> ${phone}</p>
                        <p style="margin: 4px 0;"><strong>Email:</strong> ${email}</p>
                        <p style="margin: 4px 0;"><strong>Vârstă:</strong> ${age}</p>
                        <p style="margin: 4px 0;"><strong>Status Programare:</strong> Redirecționat către Calendly pentru a alege ora.</p>
                        
                        <h3 style="border-top: 1px solid #e2e8f0; padding-top: 20px; margin-top: 24px; color: #0f172a; font-size: 18px;">Detalii Simulare</h3>
                        ${inputsHtml}
                        ${resultsHtml}
                    </div>
                `
            };

            const sendEmailRequest = async (body: any) => {
                const endpoint = Platform.OS === 'web' ? '/api/send-email' : 'https://api.resend.com/emails';
                
                const headers: Record<string, string> = {
                    'Content-Type': 'application/json'
                };
                
                // Dacă suntem pe mobil, trimitem direct la Resend cu cheia
                if (Platform.OS !== 'web') {
                    headers['Authorization'] = `Bearer ${RESEND_API_KEY}`;
                }
                
                return fetch(endpoint, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify(body)
                });
            };

            const response = await sendEmailRequest(emailBody);

            // 3. Trimitere Email Confirmare client (User)
            const userEmailBody = {
                from: FROM_EMAIL,
                to: [email],
                subject: `Confirmare solicitare ConsultmyFinance`,
                html: `
                    <div style="font-family: sans-serif; padding: 20px; color: #334155;">
                        <h2 style="color: #2563eb;">Salut ${name},</h2>
                        <p>Îți mulțumim pentru interesul acordat! Am primit solicitarea ta pentru o sesiune de consultanță.</p>
                        <p>Un consultant ConsultmyFinance te va contacta în scurt timp la numărul <strong>${phone}</strong> pentru a confirma detaliile.</p>
                        <p>Ai solicitat contactarea de către un specialist. Te informăm că acesta este un partener extern, iar ConsultmyFinance nu răspunde pentru sfaturile sau serviciile oferite de acesta.</p>
                        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;">
                        <p style="font-size: 14px; color: #64748b;">
                            Dacă ai întrebări urgente, ne poți răspunde la acest email.<br>
                            Echipa ConsultmyFinance
                        </p>
                    </div>
                `
            };

            await sendEmailRequest(userEmailBody);

            if (!response.ok) {
                 console.warn("Mail principal netrimis. Status:", response.status);
            }

            // showAlert('Succes!', 'Solicitarea a fost trimisă. Un consultant te va contacta în decursul zilei de azi sau în zile lucrătoare.');
            // setOpen(false);
            setIsSuccess(true);
            
            // Nu mai redirectionam automat aici (e blocat de browser), ci prin butonul de succes
            // setName(''); setPhone(''); setEmail('');
        } catch (error: any) {
            console.error('[LeadGen] Eroare:', error);
            showAlert('Eroare', 'Nu s-a putut trimite cererea. Te rugăm să verifici conexiunea.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <TouchableOpacity onPress={() => setOpen(true)} style={styles.button}>
                <Text style={styles.buttonText}>Programează consultanță gratuită</Text>
            </TouchableOpacity>

            <Modal visible={open} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                            contentContainerStyle={{ paddingBottom: 40 }}
                        >
                            {isSuccess ? (
                                <View style={{ alignItems: 'center', paddingVertical: 20 }}>
                                    <View style={{ backgroundColor: colors.success + '15', width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 24, borderWidth: 1, borderColor: colors.success + '30' }}>
                                        <Text style={{ fontSize: 40 }}>✅</Text>
                                    </View>
                                    
                                    <Text style={[styles.title, { color: colors.success }]}>Solicitare Înregistrată!</Text>
                                    <Text style={[styles.subtitle, { marginBottom: 32 }]}>
                                        Îți mulțumim, <Text style={{ fontWeight: 'bold' }}>{name}</Text>! Datele tale au fost trimise cu succes către echipa noastră.
                                    </Text>
                                    
                                    <View style={{ backgroundColor: colors.card, padding: 20, borderRadius: 20, width: '100%', borderWidth: 1, borderColor: colors.border, marginBottom: 40 }}>
                                        <Text style={{ color: colors.text, fontSize: 15, textAlign: 'center', lineHeight: 22, fontWeight: '600' }}>
                                            Pasul Final: Programează-ți acum data și ora exactă la care dorești să fii contactat pentru a evita perioadele aglomerate.
                                        </Text>
                                    </View>

                                    <TouchableOpacity
                                        onPress={() => {
                                            const finalCalendlyUrl = `${CALENDLY_URL}?name=${encodeURIComponent(name)}&email=${encodeURIComponent(email)}`;
                                            if (Platform.OS === 'web') {
                                                window.open(finalCalendlyUrl, '_blank');
                                            } else {
                                                import('react-native').then(({ Linking }) => {
                                                    Linking.openURL(finalCalendlyUrl);
                                                });
                                            }
                                        }}
                                        style={[styles.smallButton, { width: '100%', marginBottom: 16 }]}
                                    >
                                        <Text style={styles.smallButtonText}>Alege ora în Calendly 🗓️</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={() => {
                                            setOpen(false);
                                            setIsSuccess(false);
                                            setName(''); setPhone(''); setEmail(''); setAge('');
                                        }}
                                        style={{ marginTop: 8 }}
                                    >
                                        <Text style={{ color: colors.muted, fontWeight: '600' }}>Închide fereastra</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : (
                                <>
                                    <Text style={styles.title}>Planifică o sesiune</Text>
                                    <Text style={styles.subtitle}>Completează detaliile de mai jos și te vom contacta în cel mai scurt timp.</Text>

                                    <Text style={styles.label}>Nume Complet</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={name}
                                        onChangeText={setName}
                                        placeholder="Numele tău"
                                        placeholderTextColor={colors.muted}
                                    />

                                    <Text style={styles.label}>Număr de Telefon</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={phone}
                                        onChangeText={setPhone}
                                        keyboardType="phone-pad"
                                        placeholder="07xx xxx xxx"
                                        placeholderTextColor={colors.muted}
                                    />

                                    <Text style={styles.label}>Adresă Email</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={email}
                                        onChangeText={setEmail}
                                        keyboardType="email-address"
                                        placeholder="email@exemplu.com"
                                        placeholderTextColor={colors.muted}
                                    />

                                    <Text style={styles.label}>Vârstă</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={age}
                                        onChangeText={setAge}
                                        keyboardType="numeric"
                                        placeholder="Ex: 25"
                                        placeholderTextColor={colors.muted}
                                        maxLength={3}
                                    />

                                    <View style={{ backgroundColor: colors.primary + '15', padding: 16, borderRadius: 12, marginTop: 16, borderWidth: 1, borderColor: colors.primary + '30' }}>
                                        <Text style={{ color: colors.text, fontSize: 13, lineHeight: 20, textAlign: 'center' }}>
                                            După apăsarea butonului de <Text style={{ fontWeight: 'bold' }}>Solicită Apel</Text>, vei fi redirecționat automat către <Text style={{ fontWeight: 'bold', color: colors.primary }}>Calendly</Text> pentru a-ți alege exact data și ora care te avantajează.
                                        </Text>
                                    </View>

                                    <TouchableOpacity
                                        style={styles.consentContainer}
                                        onPress={() => setConsentChecked(!consentChecked)}
                                    >
                                        <View style={[styles.checkbox, consentChecked && styles.checkboxChecked]}>
                                            {consentChecked && <Text style={styles.checkmark}>✓</Text>}
                                        </View>
                                        <Text style={styles.consentText}>
                                            Sunt de acord cu procesarea datelor mele conform{" "}
                                            <Text style={styles.link}>Politicii de Confidențialitate</Text>
                                            {" "}în scopul de a fi contactat pentru consultanță. ConsultmyFinance doar facilitează legătura cu acești specialiști și nu răspunde pentru sfaturile sau serviciile oferite de aceștia.
                                        </Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={styles.consentContainer}
                                        onPress={() => setAgeConfirmed(!ageConfirmed)}
                                    >
                                        <View style={[styles.checkbox, ageConfirmed && styles.checkboxChecked]}>
                                            {ageConfirmed && <Text style={styles.checkmark}>✓</Text>}
                                        </View>
                                        <Text style={styles.consentText}>
                                            Confirm că am vârsta minimă de 18 ani și înțeleg că această cerere nu este valabilă pentru minori.
                                        </Text>
                                    </TouchableOpacity>

                                    {!ageConfirmed && (
                                        <View style={styles.safetyNet}>
                                            <Text style={styles.safetyNetText}>
                                                ConsultmyFinance încurajează educația financiară la orice vârstă! Totuși, pentru a discuta cu un consultant, te rugăm să ceri ajutorul unui părinte sau tutore legal.
                                            </Text>
                                        </View>
                                    )}

                                    <View style={styles.legalNotice}>
                                        <Text style={styles.legalNoticeText}>
                                            Atenție: Acest serviciu de consultanță este rezervat exclusiv persoanelor cu vârsta de peste 18 ani. Prin trimiterea acestei cereri, confirmi că ai capacitate deplină de exercițiu. Orice solicitare identificată ca provenind de la un minor va fi considerată nulă, iar datele asociate vor fi șterse imediat, fără notificare prealabilă, în conformitate cu politicile noastre de siguranță și GDPR.
                                        </Text>
                                    </View>

                                    <View style={styles.row}>
                                        <TouchableOpacity
                                            onPress={() => setOpen(false)}
                                            style={[styles.smallButton, { backgroundColor: colors.card }]}
                                            disabled={isLoading}
                                        >
                                            <Text style={[styles.smallButtonText, { color: colors.muted }]}>Anulează</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            onPress={sendLead}
                                            style={[styles.smallButton, (isLoading || !consentChecked || !ageConfirmed || !age || parseInt(age) < 18) && { opacity: 0.5 }]}
                                            disabled={isLoading || !consentChecked || !ageConfirmed || !age || parseInt(age) < 18}
                                        >
                                            {isLoading ? (
                                                <ActivityIndicator color="white" size="small" />
                                            ) : (
                                                <Text style={styles.smallButtonText}>Solicită Apel</Text>
                                            )}
                                        </TouchableOpacity>
                                    </View>
                                </>
                            )}
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: { marginTop: 20 },
    button: { backgroundColor: colors.primary, padding: 16, borderRadius: 14, alignItems: 'center', shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
    buttonText: { color: 'white', fontWeight: '800', fontSize: 16 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
    modalCard: { width: '92%', maxHeight: '85%', backgroundColor: colors.background, padding: 24, borderRadius: 24, borderWidth: 1, borderColor: colors.border, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.25, shadowRadius: 20, elevation: 10 },
    title: { fontSize: 24, fontWeight: '800', marginBottom: 8, color: colors.text, textAlign: 'center' },
    subtitle: { fontSize: 14, color: colors.muted, textAlign: 'center', marginBottom: 20 },
    label: { fontSize: 13, fontWeight: '700', color: colors.text, marginTop: 16, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
    input: { borderWidth: 1, borderColor: colors.border, padding: 14, borderRadius: 12, fontSize: 16, color: colors.text, backgroundColor: colors.card },
    chipContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
    intervalChip: { width: '100%' },
    chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
    chipText: { fontSize: 14, color: colors.muted, fontWeight: '600' },
    chipTextSelected: { color: 'white', fontWeight: '700' },
    row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 32, gap: 12 },
    smallButton: { flex: 1, backgroundColor: colors.primary, padding: 18, borderRadius: 16, alignItems: 'center', minHeight: 56, justifyContent: 'center' },
    smallButtonText: { color: 'white', fontWeight: '800', fontSize: 16 },
    consentContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 24,
        gap: 12,
        paddingHorizontal: 4
    },
    checkbox: {
        width: 22,
        height: 22,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.card
    },
    checkboxChecked: {
        backgroundColor: colors.primary,
        borderColor: colors.primary
    },
    checkmark: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold'
    },
    consentText: {
        flex: 1,
        fontSize: 12,
        color: colors.muted,
        lineHeight: 18
    },
    link: {
        color: colors.primary,
        fontWeight: '700'
    },
    legalNotice: {
        backgroundColor: colors.card,
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.border,
        marginTop: 20,
    },
    legalNoticeText: {
        fontSize: 11,
        color: colors.muted,
        lineHeight: 16,
        textAlign: 'center',
        fontStyle: 'italic',
    },
    safetyNet: {
        backgroundColor: colors.primary + '10',
        padding: 12,
        borderRadius: 12,
        marginTop: 12,
        borderWidth: 1,
        borderColor: colors.primary + '30',
    },
    safetyNetText: {
        fontSize: 12,
        color: colors.primary,
        fontWeight: '600',
        textAlign: 'center',
        lineHeight: 18,
    }
});
