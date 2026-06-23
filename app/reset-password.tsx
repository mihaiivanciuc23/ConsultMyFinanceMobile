import React, { useState, useEffect } from 'react';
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
import { useRouter, useLocalSearchParams } from 'expo-router';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { Lock, ArrowLeft, CheckCircle } from 'lucide-react-native';
import { confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth';
import { auth } from '@/data/firebaseConfig';

export default function ResetPasswordScreen() {
    const router = useRouter();
    const { oobCode } = useLocalSearchParams<{ oobCode: string }>();
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [isCodeValid, setIsCodeValid] = useState<boolean | null>(null);

    useEffect(() => {
        if (oobCode) {
            verifyCode();
        } else {
            Alert.alert('Eroare', 'Codul de resetare lipsește.');
            router.replace('/login');
        }
    }, [oobCode]);

    const verifyCode = async () => {
        try {
            const userEmail = await verifyPasswordResetCode(auth, oobCode!);
            setEmail(userEmail);
            setIsCodeValid(true);
        } catch (error: any) {
            console.error('Verify code error:', error);
            setIsCodeValid(false);
            Alert.alert('Link Expirat', 'Acest link de resetare nu mai este valid sau a expirat.', [
                { text: 'Înapoi la Login', onPress: () => router.replace('/login') }
            ]);
        }
    };

    const handleSavePassword = async () => {
        if (!newPassword || newPassword.length < 6) {
            Alert.alert('Eroare', 'Parola trebuie să aibă cel puțin 6 caractere.');
            return;
        }

        if (newPassword !== confirmPassword) {
            Alert.alert('Eroare', 'Parolele nu se potrivesc.');
            return;
        }

        try {
            setLoading(true);
            await confirmPasswordReset(auth, oobCode!, newPassword);
            Alert.alert(
                'Succes',
                'Parola ta a fost actualizată cu succes!',
                [{ text: 'Autentificare', onPress: () => router.replace('/login') }]
            );
        } catch (error: any) {
            Alert.alert('Eroare', 'Nu am putut actualiza parola. ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    if (isCodeValid === null) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={{ color: colors.text, marginTop: 16 }}>Se verifică cererea...</Text>
            </View>
        );
    }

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
                    <Text style={styles.title}>Parolă Nouă</Text>
                    <Text style={styles.subtitle}>
                        Setează o parolă nouă pentru contul asociat cu: {"\n"}
                        <Text style={{ color: colors.primary, fontWeight: '700' }}>{email}</Text>
                    </Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <Lock size={20} color={colors.muted} />
                        <TextInput
                            style={styles.input}
                            placeholder="Parola Nouă"
                            placeholderTextColor={colors.muted}
                            value={newPassword}
                            onChangeText={setNewPassword}
                            secureTextEntry
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Lock size={20} color={colors.muted} />
                        <TextInput
                            style={styles.input}
                            placeholder="Confirmă Parola"
                            placeholderTextColor={colors.muted}
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                        />
                    </View>

                    <TouchableOpacity
                        style={styles.saveBtn}
                        onPress={handleSavePassword}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <>
                                <Text style={styles.saveText}>Salvează Parola</Text>
                                <CheckCircle size={20} color="white" />
                            </>
                        )}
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
        width: 100,
        height: 100,
        alignSelf: 'center',
        marginBottom: 24,
        backgroundColor: colors.card,
        borderRadius: 20,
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
    subtitle: { fontSize: 16, color: colors.muted, lineHeight: 24 },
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
    saveBtn: {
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
    saveText: { color: 'white', fontSize: 18, fontWeight: '700' }
});
