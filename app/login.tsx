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
import { Mail, Lock, LogIn, Apple, Chrome, ArrowRight } from 'lucide-react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/data/firebaseConfig';
import { useAuth } from '@/presentation/contexts/AuthContext';

export default function LoginScreen() {
    const router = useRouter();
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Eroare', 'Te rugăm să introduci email și parolă.');
            return;
        }

        try {
            setLoading(true);
            await signInWithEmailAndPassword(auth, email, password);
            router.replace('/main');
        } catch (error: any) {
            Alert.alert('Eroare la autentificare', error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSocialLogin = (provider: 'google' | 'apple') => {
        // Placeholder until developer accounts are configured
        Alert.alert(
            'Coming Soon',
            `Autentificarea cu ${provider === 'google' ? 'Google' : 'Apple'} va fi disponibilă în curând.`
        );
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <View style={styles.content}>
                <View style={styles.logoContainer}>
                    <Image
                        source={require('../assets/app-logo.png')}
                        style={styles.logo}
                        resizeMode="contain"
                    />
                </View>

                <View style={styles.header}>
                    <Text style={styles.title}>Bine ai venit!</Text>
                    <Text style={styles.subtitle}>Conectează-te pentru a continua.</Text>
                </View>

                <View style={styles.form}>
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

                    <TouchableOpacity
                        style={styles.forgotBtn}
                        onPress={() => router.push('/forgot-password')}
                    >
                        <Text style={styles.forgotText}>Ai uitat parola?</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.loginBtn}
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <>
                                <Text style={styles.loginText}>Autentificare</Text>
                                <ArrowRight size={20} color="white" />
                            </>
                        )}
                    </TouchableOpacity>
                </View>

                <View style={styles.divider}>
                    <View style={styles.line} />
                    <Text style={styles.orText}>sau continuă cu</Text>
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
                    <Text style={styles.footerText}>Nu ai cont?</Text>
                    <TouchableOpacity onPress={() => router.push('/register')}>
                        <Text style={styles.signupText}>Înregistrează-te</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { flex: 1, padding: 24, justifyContent: 'center' },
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
    forgotBtn: { alignSelf: 'flex-end' },
    forgotText: { color: colors.primary, fontWeight: '600' },
    loginBtn: {
        backgroundColor: colors.primary,
        height: 56,
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginTop: 8,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8
    },
    loginText: { color: 'white', fontSize: 18, fontWeight: '700' },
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
    signupText: { color: colors.primary, fontWeight: '700', fontSize: 15 }
});
