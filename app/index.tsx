import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '@/presentation/contexts/AppContext';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { ArrowRight } from 'lucide-react-native';

export default function WelcomeScreen() {
    const router = useRouter();
    const { userData, updateUserData } = useApp();
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    const [gdpr, setGdpr] = useState(false);
    const [terms, setTerms] = useState(false);
    const [marketing, setMarketing] = useState(false);

    useEffect(() => {
        // If already accepted, redirect to main
        if (userData.consimtamantGDPR.gdpr && userData.consimtamantGDPR.terms) {
            router.replace('/main');
        }
    }, [userData]);

    const handleContinue = () => {
        if (gdpr && terms) {
            updateUserData({
                consimtamantGDPR: { gdpr, terms, marketing }
            });
            router.replace('/main');
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <View style={styles.iconContainer}>
                    <Image
                        source={require('../assets/app-logo.png')}
                        style={styles.logo}
                        resizeMode="contain"
                    />
                </View>

                <Text style={styles.title}>Bine ai venit la ConsultmyFinance</Text>
                <Text style={styles.subtitle}>Consultantul tău financiar digital. Înainte de a începe, avem nevoie de acordul tău.</Text>

                <View style={styles.form}>
                    <View style={styles.row}>
                        <TouchableOpacity
                            style={styles.labelContainer}
                            onPress={() => router.push('/privacy-policy')}
                        >
                            <Text style={styles.label}>
                                Accept prelucrarea datelor conform <Text style={styles.linkText}>GDPR</Text> (Obligatoriu)
                            </Text>
                        </TouchableOpacity>
                        <Switch
                            value={gdpr}
                            onValueChange={setGdpr}
                            trackColor={{ false: '#334155', true: colors.primary }}
                            thumbColor={gdpr ? colors.primary : '#94a3b8'}
                        />
                    </View>

                    <View style={styles.row}>
                        <TouchableOpacity
                            style={styles.labelContainer}
                            onPress={() => router.push('/terms-conditions')}
                        >
                            <Text style={styles.label}>
                                Accept <Text style={styles.linkText}>Termenii și Condițiile</Text> (Obligatoriu)
                            </Text>
                        </TouchableOpacity>
                        <Switch
                            value={terms}
                            onValueChange={setTerms}
                            trackColor={{ false: '#334155', true: colors.primary }}
                            thumbColor={terms ? colors.primary : '#94a3b8'}
                        />
                    </View>

                    <View style={styles.row}>
                        <Text style={styles.label}>Accept comunicări de marketing (Opțional)</Text>
                        <Switch
                            value={marketing}
                            onValueChange={setMarketing}
                            trackColor={{ false: '#334155', true: colors.primary }}
                            thumbColor={marketing ? colors.primary : '#94a3b8'}
                        />
                    </View>
                </View>

                <TouchableOpacity
                    style={[styles.button, (!gdpr || !terms) && styles.buttonDisabled]}
                    onPress={handleContinue}
                    disabled={!gdpr || !terms}
                >
                    <Text style={styles.buttonText}>Continuă</Text>
                    <ArrowRight size={20} color="white" />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background, justifyContent: 'center' },
    content: { padding: 32 },
    iconContainer: {
        width: 120, height: 120,
        borderRadius: 28, alignItems: 'center', justifyContent: 'center',
        marginBottom: 32,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.border
    },
    title: { fontSize: 28, fontWeight: '800', color: colors.text, marginBottom: 12 },
    subtitle: { fontSize: 16, color: colors.muted, marginBottom: 40, lineHeight: 24 },
    form: { gap: 24, marginBottom: 40 },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
    labelContainer: { flex: 1 },
    label: { fontSize: 15, color: colors.text, lineHeight: 22 },
    linkText: { color: colors.primary, textDecorationLine: 'underline', fontWeight: 'bold' },
    button: {
        backgroundColor: colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 16,
        gap: 8,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8
    },
    buttonDisabled: { backgroundColor: colors.muted, opacity: 0.5 },
    buttonText: { color: 'white', fontSize: 18, fontWeight: '700' },
    logo: {
        width: '100%',
        height: '100%',
    },
});
