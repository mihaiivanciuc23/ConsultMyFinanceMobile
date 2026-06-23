import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    SafeAreaView,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { useApp } from '@/presentation/contexts/AppContext';
import { ChevronLeft, User, Phone, MapPin, Calendar, Save } from 'lucide-react-native';
import { db, auth } from '@/data/firebaseConfig';
import { doc, setDoc } from 'firebase/firestore';

export default function ProfileScreen() {
    const router = useRouter();
    const { isDarkMode } = useTheme();
    const { userData, updateUserData } = useApp();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    const [form, setForm] = useState({
        name: userData.nume || '',
        phone: userData.phoneNumber || '',
        city: userData.oras || '',
        age: userData.varsta?.toString() || ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setForm({
            name: userData.nume || '',
            phone: userData.phoneNumber || '',
            city: userData.oras || '',
            age: userData.varsta?.toString() || ''
        });
    }, [userData]);

    const handleSave = async () => {
        if (!form.name.trim()) {
            Alert.alert('Eroare', 'Numele nu poate fi gol.');
            return;
        }

        setLoading(true);
        try {
            const user = auth.currentUser;
            if (user) {
                const userRef = doc(db, 'users', user.uid);
                const updates = {
                    nume: form.name,
                    phoneNumber: form.phone,
                    oras: form.city,
                    varsta: parseInt(form.age) || 30
                };

                await setDoc(userRef, updates, { merge: true });
                updateUserData(updates);

                Alert.alert('Succes', 'Profilul a fost actualizat cu succes!');
                router.back();
            }
        } catch (error: any) {
            console.error('Error updating profile:', error);
            Alert.alert('Eroare', 'Nu s-a putut actualiza profilul. Încearcă din nou.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                        <ChevronLeft size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Editare Profil</Text>
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.infoCard}>
                        <Text style={styles.infoLabel}>Email (nu poate fi schimbat aici)</Text>
                        <Text style={styles.infoValue}>{userData.email || auth.currentUser?.email}</Text>
                    </View>

                    <View style={styles.form}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Nume Complet</Text>
                            <View style={styles.inputContainer}>
                                <User size={20} color={colors.primary} />
                                <TextInput
                                    style={styles.input}
                                    value={form.name}
                                    onChangeText={t => setForm({ ...form, name: t })}
                                    placeholder="Numele tău"
                                    placeholderTextColor={colors.muted}
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Număr Telefon</Text>
                            <View style={styles.inputContainer}>
                                <Phone size={20} color={colors.primary} />
                                <TextInput
                                    style={styles.input}
                                    value={form.phone}
                                    onChangeText={t => setForm({ ...form, phone: t })}
                                    placeholder="07xx xxx xxx"
                                    placeholderTextColor={colors.muted}
                                    keyboardType="phone-pad"
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Oraș</Text>
                            <View style={styles.inputContainer}>
                                <MapPin size={20} color={colors.primary} />
                                <TextInput
                                    style={styles.input}
                                    value={form.city}
                                    onChangeText={t => setForm({ ...form, city: t })}
                                    placeholder="ex: București"
                                    placeholderTextColor={colors.muted}
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Vârstă</Text>
                            <View style={styles.inputContainer}>
                                <Calendar size={20} color={colors.primary} />
                                <TextInput
                                    style={styles.input}
                                    value={form.age}
                                    onChangeText={t => setForm({ ...form, age: t.replace(/[^0-9]/g, '') })}
                                    placeholder="ex: 30"
                                    placeholderTextColor={colors.muted}
                                    keyboardType="number-pad"
                                    maxLength={2}
                                />
                            </View>
                        </View>

                        <TouchableOpacity
                            style={[styles.saveBtn, loading && styles.disabledBtn]}
                            onPress={handleSave}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <>
                                    <Save size={20} color="white" />
                                    <Text style={styles.saveBtnText}>Salvează Modificările</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        backgroundColor: colors.card,
        borderBottomWidth: 1,
        borderBottomColor: colors.border
    },
    backBtn: { padding: 8, marginLeft: -8, marginRight: 12 },
    headerTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
    scrollContent: { padding: 20, paddingBottom: 40 },
    infoCard: {
        backgroundColor: colors.primary + '08',
        padding: 16,
        borderRadius: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: colors.primary + '20'
    },
    infoLabel: { fontSize: 12, color: colors.muted, marginBottom: 4, fontWeight: '600' },
    infoValue: { fontSize: 16, color: colors.text, fontWeight: '700' },
    form: { gap: 20 },
    inputGroup: { gap: 8 },
    label: { fontSize: 14, fontWeight: '700', color: colors.text, marginLeft: 4 },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 16,
        paddingHorizontal: 16,
        height: 56
    },
    input: { flex: 1, fontSize: 16, color: colors.text, fontWeight: '600' },
    saveBtn: {
        backgroundColor: colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
        borderRadius: 16,
        gap: 10,
        marginTop: 12,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 6
    },
    saveBtnText: { color: 'white', fontWeight: '800', fontSize: 16 },
    disabledBtn: { opacity: 0.7 }
});
