import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { Mail, Phone, User, Send, CheckCircle, MapPin } from 'lucide-react-native';

export default function ContactScreen() {
    const [form, setForm] = useState({ name: '', email: '', phone: '', city: '' });
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    const handleSubmit = async () => {
        if (!form.name || !form.email || !form.phone || !form.city) {
            Alert.alert('Eroare', 'Vă rugăm completați toate câmpurile.');
            return;
        }

        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            setSent(true);
        }, 1500);
    };

    if (sent) {
        return (
            <View style={styles.successContainer}>
                <CheckCircle size={80} color={colors.success} />
                <Text style={styles.successTitle}>Mesaj Trimis!</Text>
                <Text style={styles.successText}>Un consultant ConsultmyFinance te va contacta în cel mai scurt timp.</Text>
                <TouchableOpacity style={styles.backBtn} onPress={() => setSent(false)}>
                    <Text style={styles.backBtnText}>Trimite alt mesaj</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
            <View style={styles.header}>
                <Text style={styles.title}>Contactează un Expert</Text>
                <Text style={styles.subtitle}>Suntem aici să te ajutăm cu orice întrebare legată de planificarea ta financiară.</Text>
            </View>

            <View style={styles.form}>
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Nume Complet</Text>
                    <View style={styles.inputContainer}>
                        <User size={20} color={colors.muted} />
                        <TextInput
                            style={styles.input}
                            placeholder="Ion Popescu"
                            placeholderTextColor={colors.muted}
                            value={form.name}
                            onChangeText={t => setForm({ ...form, name: t })}
                        />
                    </View>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Email</Text>
                    <View style={styles.inputContainer}>
                        <Mail size={20} color={colors.muted} />
                        <TextInput
                            style={styles.input}
                            placeholder="ion@email.com"
                            placeholderTextColor={colors.muted}
                            keyboardType="email-address"
                            value={form.email}
                            onChangeText={t => setForm({ ...form, email: t })}
                        />
                    </View>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Telefon</Text>
                    <View style={styles.inputContainer}>
                        <Phone size={20} color={colors.muted} />
                        <TextInput
                            style={styles.input}
                            placeholder="07xx xxx xxx"
                            placeholderTextColor={colors.muted}
                            keyboardType="phone-pad"
                            value={form.phone}
                            onChangeText={t => setForm({ ...form, phone: t })}
                        />
                    </View>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Oraș</Text>
                    <View style={styles.inputContainer}>
                        <MapPin size={20} color={colors.muted} />
                        <TextInput
                            style={styles.input}
                            placeholder="ex: Cluj-Napoca"
                            placeholderTextColor={colors.muted}
                            value={form.city}
                            onChangeText={t => setForm({ ...form, city: t })}
                        />
                    </View>
                </View>

                <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
                    {loading ? (
                        <Text style={styles.submitText}>Se trimite...</Text>
                    ) : (
                        <>
                            <Text style={styles.submitText}>Trimite Cererea</Text>
                            <Send size={20} color="white" />
                        </>
                    )}
                </TouchableOpacity>
            </View>

            <View style={styles.contactCard}>
                <Text style={styles.cardTitle}>Contact Direct</Text>
                <Text style={styles.cardText}>Consultant principal: Mihai Ivanciuc</Text>
                <Text style={styles.cardInfo}>0040 743 626 054</Text>
                <Text style={styles.cardInfo}>mihaiivanciuc23@gmail.com</Text>
            </View>
        </ScrollView>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background, padding: 20 },
    header: { marginBottom: 40, marginTop: 20 },
    title: { fontSize: 32, fontWeight: '900', color: colors.text, marginBottom: 12 },
    subtitle: { fontSize: 16, color: colors.muted, lineHeight: 24, fontWeight: '500' },
    form: { gap: 24 },
    inputGroup: { gap: 10 },
    label: { fontSize: 14, fontWeight: '700', color: colors.text, marginLeft: 4 },
    inputContainer: {
        flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card,
        borderWidth: 1, borderColor: colors.border, borderRadius: 16, paddingHorizontal: 16
    },
    input: { flex: 1, paddingVertical: 16, fontSize: 16, color: colors.text, fontWeight: '600' },
    submitBtn: {
        backgroundColor: colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        padding: 18, borderRadius: 16, gap: 10, marginTop: 12, shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6
    },
    submitText: { color: 'white', fontWeight: '800', fontSize: 18 },
    successContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, backgroundColor: colors.background },
    successTitle: { fontSize: 28, fontWeight: '900', color: colors.text, marginTop: 32, marginBottom: 12 },
    successText: { textAlign: 'center', color: colors.muted, fontSize: 16, lineHeight: 24, fontWeight: '500' },
    backBtn: { marginTop: 40, padding: 16 },
    backBtnText: { color: colors.primary, fontWeight: '700', fontSize: 16 },
    contactCard: { marginTop: 48, padding: 24, backgroundColor: colors.card, borderRadius: 24, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
    cardTitle: { fontWeight: '800', fontSize: 18, marginBottom: 16, color: colors.text },
    cardText: { fontSize: 15, color: colors.muted, marginBottom: 8, fontWeight: '600' },
    cardInfo: { fontSize: 16, color: colors.text, fontWeight: '700', marginTop: 4 }
});
