import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    Image,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { useApp } from '@/presentation/contexts/AppContext';
import { Mail, Lock, User, Chrome, Apple, ArrowLeft } from 'lucide-react-native';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth, db } from '@/data/firebaseConfig';
import { doc, setDoc, collection, query, where, getDocs, updateDoc, increment } from 'firebase/firestore';
import { XP_REWARDS } from '@/domain/XpSystem';
import { Ticket } from 'lucide-react-native';

import { RESEND_API_KEY, FROM_EMAIL } from '@/presentation/styles/emailConfig';

export default function RegisterScreen() {
    const router = useRouter();
    const { isDarkMode } = useTheme();
    const { updateUserData } = useApp();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [referralCode, setReferralCode] = useState('');
    const [age, setAge] = useState('');
    const [loading, setLoading] = useState(false);
    const [consentChecked, setConsentChecked] = useState(false);
    const [ageChecked, setAgeChecked] = useState(false);

    const handleRegister = async () => {
        if (!name || !email || !password || !age) {
            Alert.alert('Eroare', 'Te rugăm să completezi toate câmpurile, inclusiv vârsta.');
            return;
        }

        const numericAge = parseInt(age);
        if (isNaN(numericAge) || numericAge < 18) {
            Alert.alert('Eroare', 'Trebuie să ai minim 18 ani pentru a te înregistra.');
            return;
        }

        try {
            setLoading(true);
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Update Display Name
            await updateProfile(user, { displayName: name });

            // Create User Document in Firestore
            await setDoc(doc(db, 'users', user.uid), {
                uid: user.uid,
                nume: name,
                email: email,
                age: parseInt(age),
                createdAt: new Date().toISOString(),
                lastXpEarned: new Date().toDateString(),
                points: 0,
                completedChallenges: [],
                streak: 0,
                lastCheckIn: null,
                badges: [],
                level: 'Începător',
                referralCount: 0,
            });

            // Handle Referral
            if (referralCode) {
                try {
                    const usersRef = collection(db, 'users');
                    const q = query(usersRef, where('nume', '==', referralCode.trim()));
                    const querySnapshot = await getDocs(q);

                    if (!querySnapshot.empty) {
                        const inviterDoc = querySnapshot.docs[0];
                        const inviterRef = doc(db, 'users', inviterDoc.id);

                        await updateDoc(inviterRef, {
                            points: increment(XP_REWARDS.REFERRAL_SIGNUP),
                            referralCount: increment(1)
                        });

                        console.log(`Referral points and count awarded to ${referralCode}`);
                    }
                } catch (refError) {
                    console.error('Failed to process referral:', refError);
                }
            }

            // Update local AppContext immediately
            updateUserData({ nume: name, email: email, lastXpEarned: new Date().toDateString() });

            // TRIMITE WELCOME EMAIL
            try {
                const emailBody = {
                    from: `ConsultmyFinance <${FROM_EMAIL}>`,
                    to: [email],
                    subject: 'Bine ai venit în ConsultmyFinance! 🚀',
                    html: `
                        <div style="font-family: sans-serif; padding: 20px; color: #334155;">
                            <h2 style="color: #2563eb;">Bine ai venit, ${name}!</h2>
                            <p>Suntem încântați să te avem alături în călătoria ta spre independență financiară.</p>
                            
                            <h3 style="margin-top: 20px;">Ce poți face acum?</h3>
                            <ul>
                                <li>📊 <strong>Setează-ți obiective:</strong> Definește clar pentru ce economisești.</li>
                                <li>🗞️ <strong>Citește știrile:</strong> Rămâi la curent cu piața financiară.</li>
                                <li>💬 <strong>Socializează:</strong> Conectează-te cu prietenii și provocați-vă la dueluri de economisire.</li>
                            </ul>

                            <p style="margin-top: 30px;">Dacă ai nevoie de ajutor, secțiunea noastră de <strong>Consultanță</strong> este la un click distanță.</p>
                            
                            <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;">
                            <p style="font-size: 14px; color: #64748b;">Echipa ConsultmyFinance</p>
                        </div>
                    `
                };

                await fetch('https://api.resend.com/emails', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${RESEND_API_KEY}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(emailBody)
                });
            } catch (emailError: any) {
                console.warn('Failed to send welcome email:', emailError);
                // Alert.alert('Eroare Email', 'Cont creat, dar email-ul nu s-a trimis: ' + emailError.message);
                // Nu blocăm înregistrarea dacă email-ul eșuează, dar e bine să știm
            }

            Alert.alert(
                'Sincronizează Contactele 📱',
                'Vrei să vezi cine dintre prietenii tăi folosește deja ConsultmyFinance?',
                [
                    {
                        text: 'Mai târziu',
                        onPress: () => router.replace('/main'),
                        style: 'cancel'
                    },
                    {
                        text: 'Da, sincronizează',
                        onPress: () => router.replace('/social')
                    }
                ]
            );
        } catch (error: any) {
            Alert.alert('Eroare la înregistrare', error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSocialLogin = (provider: 'google' | 'apple') => {
        Alert.alert(
            'Coming Soon',
            `Înregistrarea cu ${provider === 'google' ? 'Google' : 'Apple'} va fi disponibilă în curând.`
        );
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <View style={styles.content}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={24} color={colors.text} />
                </TouchableOpacity>

                <View style={styles.logoContainer}>
                    <Image
                        source={require('../assets/app-logo.png')}
                        style={styles.logo}
                        resizeMode="contain"
                    />
                </View>

                <View style={styles.header}>
                    <Text style={styles.title}>Creează cont</Text>
                    <Text style={styles.subtitle}>Începe călătoria ta financiară cu ConsultmyFinance.</Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <User size={20} color={colors.muted} />
                        <TextInput
                            style={styles.input}
                            placeholder="Nume Complet"
                            placeholderTextColor={colors.muted}
                            value={name}
                            onChangeText={setName}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Mail size={20} color={colors.muted} />
                        <TextInput
                            style={styles.input}
                            placeholder="Email"
                            placeholderTextColor={colors.muted}
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Lock size={20} color={colors.muted} />
                        <TextInput
                            style={styles.input}
                            placeholder="Parolă"
                            placeholderTextColor={colors.muted}
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Ticket size={20} color={colors.muted} />
                        <TextInput
                            style={styles.input}
                            placeholder="Cod Invitație (Opțional)"
                            placeholderTextColor={colors.muted}
                            value={referralCode}
                            onChangeText={setReferralCode}
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <User size={20} color={colors.muted} />
                        <TextInput
                            style={styles.input}
                            placeholder="Vârstă (Minim 18 ani)"
                            placeholderTextColor={colors.muted}
                            value={age}
                            onChangeText={setAge}
                            keyboardType="numeric"
                            maxLength={3}
                        />
                    </View>

                    <TouchableOpacity
                        style={styles.consentContainer}
                        onPress={() => setConsentChecked(!consentChecked)}
                        activeOpacity={0.7}
                    >
                        <View style={[styles.checkbox, consentChecked && styles.checkboxChecked]}>
                            {consentChecked && <Text style={styles.checkmark}>✓</Text>}
                        </View>
                        <Text style={styles.consentText}>
                            Sunt de acord cu{" "}
                            <Text style={styles.link} onPress={() => router.push('/terms-conditions')}>Termenii și Condițiile</Text>
                            {" "}și{" "}
                            <Text style={styles.link} onPress={() => router.push('/privacy-policy')}>Politica de Confidențialitate</Text>
                            {". "}
                            <Text style={{ fontWeight: '700', color: colors.text }}>
                                Confirm că înțeleg că toate calculele sunt simulări și dezvoltatorul nu răspunde pentru eventuale pierderi.
                            </Text>
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.consentContainer}
                        onPress={() => setAgeChecked(!ageChecked)}
                        activeOpacity={0.7}
                    >
                        <View style={[styles.checkbox, ageChecked && styles.checkboxChecked]}>
                            {ageChecked && <Text style={styles.checkmark}>✓</Text>}
                        </View>
                        <Text style={styles.consentText}>
                            Declar pe propria răspundere că am împlinit vârsta de 18 ani.
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.registerBtn, (!consentChecked || !ageChecked || !age || parseInt(age) < 18 || loading) && styles.disabledBtn]}
                        onPress={handleRegister}
                        disabled={loading || !consentChecked || !ageChecked || !age || parseInt(age) < 18}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text style={styles.registerText}>Înregistrează-te</Text>
                        )}
                    </TouchableOpacity>
                </View>

                <View style={styles.divider}>
                    <View style={styles.line} />
                    <Text style={styles.orText}>sau înregistrează-te cu</Text>
                    <View style={styles.line} />
                </View>

                <View style={styles.socialContainer}>
                    <TouchableOpacity
                        style={styles.socialBtn}
                        onPress={() => handleSocialLogin('google')}
                    >
                        <Chrome size={24} color={colors.text} />
                        <Text style={styles.socialText}>Google</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.socialBtn}
                        onPress={() => handleSocialLogin('apple')}
                    >
                        <Apple size={24} color={colors.text} />
                        <Text style={styles.socialText}>Apple</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>Ai deja cont?</Text>
                    <TouchableOpacity onPress={() => router.push('/login')}>
                        <Text style={styles.loginText}>Autentificare</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { flex: 1, padding: 24, justifyContent: 'center' },
    backBtn: { position: 'absolute', top: 60, left: 24, zIndex: 10 },
    logoContainer: {
        width: 120,
        height: 120,
        alignSelf: 'center',
        marginBottom: 24,
        borderRadius: 28,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.border,
    },
    logo: {
        width: '100%',
        height: '100%',
    },
    header: { marginBottom: 32 },
    title: { fontSize: 32, fontWeight: '800', color: colors.text, marginBottom: 8 },
    subtitle: { fontSize: 16, color: colors.muted },
    form: { gap: 16 },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 16,
        paddingHorizontal: 16,
        height: 56,
        gap: 12
    },
    input: { flex: 1, fontSize: 16, color: colors.text },
    registerBtn: {
        backgroundColor: colors.primary,
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8
    },
    registerText: { color: 'white', fontSize: 18, fontWeight: '700' },
    divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 32, gap: 16 },
    line: { flex: 1, height: 1, backgroundColor: colors.border },
    orText: { color: colors.muted, fontSize: 14 },
    socialContainer: { flexDirection: 'row', gap: 16 },
    socialBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        height: 56,
        borderRadius: 16,
        gap: 8
    },
    socialText: { fontSize: 16, fontWeight: '600', color: colors.text },
    footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 32, gap: 6 },
    footerText: { color: colors.muted, fontSize: 15 },
    loginText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
    consentContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 16,
        paddingHorizontal: 4,
        gap: 12
    },
    checkbox: {
        width: 24,
        height: 24,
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
        fontSize: 14,
        fontWeight: 'bold'
    },
    consentText: {
        flex: 1,
        fontSize: 13,
        color: colors.muted,
        lineHeight: 18
    },
    link: {
        color: colors.primary,
        fontWeight: '600'
    },
    disabledBtn: {
        opacity: 0.5,
        backgroundColor: colors.muted
    }
});
