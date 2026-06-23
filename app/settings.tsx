import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, SafeAreaView, Modal } from 'react-native';
import { getColors, Colors } from '@/presentation/styles/colors';
import { useTheme, ThemeMode } from '@/presentation/contexts/ThemeContext';
import { useApp } from '@/presentation/contexts/AppContext';
import { useGamification } from '@/presentation/contexts/GamificationContext';
import { useRouter } from 'expo-router';
import { Trash2, ChevronLeft, Shield, FileText, Info, Bell, Moon, Sun, Check, Briefcase } from 'lucide-react-native';
import { auth, db } from '@/data/firebaseConfig';
import { doc, deleteDoc, updateDoc, collection, query, where, getDocs, writeBatch } from 'firebase/firestore';
import { deleteUser, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { supabase } from '@/data/supabaseClient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TextInput, ActivityIndicator } from 'react-native';
import { Lock, Eye, EyeOff, Zap, User as UserIcon } from 'lucide-react-native';

export default function SettingsScreen() {
    const router = useRouter();
    const { themeMode, isDarkMode, setThemeMode } = useTheme();
    const { resetUserData } = useApp();
    const { resetStats } = useGamification();
    const colors = getColors(isDarkMode);
    const [showThemeModal, setShowThemeModal] = useState(false);
    const [showReauthModal, setShowReauthModal] = useState(false);
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isReauthenticating, setIsReauthenticating] = useState(false);

    const performFullDataDeletion = async () => {
        const user = auth.currentUser;
        if (!user) return;

        try {
            const uid = user.uid;
            const email = user.email;

            // 1. Șterge utilizatorul din Firebase Auth (CEL MAI CRITIC PAS)
            await deleteUser(user);

            // 2. Șterge datele din Firestore (Profil)
            await deleteDoc(doc(db, 'users', uid));

            // 3. Șterge Duelurile
            const duelsRef = collection(db, 'duels');
            const qChallenger = query(duelsRef, where('challengerId', '==', uid));
            const qOpponent = query(duelsRef, where('opponentId', '==', uid));
            const [snapC, snapO] = await Promise.all([getDocs(qChallenger), getDocs(qOpponent)]);
            const batch = writeBatch(db);
            snapC.docs.forEach(d => batch.delete(d.ref));
            snapO.docs.forEach(d => batch.delete(d.ref));
            await batch.commit();

            // 4. Șterge mesajele
            const chatRoomsSnap = await getDocs(collection(db, 'chatRooms'));
            for (const roomDoc of chatRoomsSnap.docs) {
                const msgsRef = collection(db, 'chatRooms', roomDoc.id, 'messages');
                const myMsgsQuery = query(msgsRef, where('senderId', '==', uid));
                const myMsgsSnap = await getDocs(myMsgsQuery);
                if (!myMsgsSnap.empty) {
                    const msgBatch = writeBatch(db);
                    myMsgsSnap.docs.forEach(m => msgBatch.delete(m.ref));
                    await msgBatch.commit();
                }
            }

            // 5. Șterge Lead-urile din Supabase
            if (email) {
                await supabase.from('consultancy_leads').delete().eq('email', email);
            }

            // 6. Resetează Contextul (in-memory)
            resetUserData();
            resetStats();

            // 7. Curăță storage-ul local
            await AsyncStorage.clear();

            Alert.alert("Succes", "Contul și toate datele tale au fost șterse definitiv.");
            await auth.signOut();
            router.replace('/');
        } catch (error: any) {
            if (error.code === 'auth/requires-recent-login') {
                setShowReauthModal(true);
            } else {
                console.error("Deletion error:", error);
                Alert.alert("Eroare", "Nu s-a putut finaliza ștergerea. Contactează suportul.");
            }
        }
    };

    const handleReauthenticate = async () => {
        const user = auth.currentUser;
        if (!user || !user.email) return;

        if (!password) {
            Alert.alert("Eroare", "Te rugăm să introduci parola.");
            return;
        }

        setIsReauthenticating(true);
        try {
            const credential = EmailAuthProvider.credential(user.email, password);
            await reauthenticateWithCredential(user, credential);
            setShowReauthModal(false);
            setPassword('');
            // Continuă ștergerea după succesul re-autentificării
            await performFullDataDeletion();
        } catch (error: any) {
            console.error("Reauth error:", error);
            Alert.alert("Eroare", "Parola incorectă. Te rugăm să încerci din nou.");
        } finally {
            setIsReauthenticating(false);
        }
    };


    const handleDeleteAccount = () => {
        Alert.alert(
            "Ștergere Cont",
            "Ești sigur că dorești să îți ștergi contul definitiv (GDPR)? Această acțiune este ireversibilă.",
            [
                { text: "Anulează", style: "cancel" },
                {
                    text: "Șterge definitiv",
                    style: "destructive",
                    onPress: async () => {
                        await performFullDataDeletion();
                    }
                }
            ]
        );
    };


    const getThemeLabel = (mode: ThemeMode) => {
        switch (mode) {
            case 'dark': return 'Dark Mode';
            case 'light': return 'Light Mode';
        }
    };

    const getThemeIcon = (mode: ThemeMode) => {
        switch (mode) {
            case 'dark': return Moon;
            case 'light': return Sun;
        }
    };

    const themeOptions: ThemeMode[] = ['dark', 'light'];

    const styles = createStyles(colors);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Setări și Profil</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Cont</Text>
                    <View style={styles.card}>
                        <SettingItem colors={colors} icon={UserIcon} label="Profilul meu" onPress={() => router.push('/profile')} />
                        <SettingItem colors={colors} icon={Bell} label="Notificări" />
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Echipă și Carieră</Text>
                    <View style={styles.card}>
                        <SettingItem colors={colors} icon={Briefcase} label="Devino Consultant ConsultmyFinance" onPress={() => router.push('/careers')} />
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Aspect</Text>
                    <View style={styles.card}>
                        <TouchableOpacity style={styles.item} onPress={() => setShowThemeModal(true)}>
                            <View style={styles.itemLeft}>
                                <View style={styles.iconBox}>
                                    {isDarkMode ? (
                                        <Moon size={18} color={colors.primary} />
                                    ) : (
                                        <Sun size={18} color={colors.primary} />
                                    )}
                                </View>
                                <Text style={styles.itemLabel}>Temă</Text>
                            </View>
                            <View style={styles.itemRight}>
                                <Text style={styles.itemValue}>{getThemeLabel(themeMode)}</Text>
                                <ChevronLeft size={16} color={colors.muted} style={{ transform: [{ rotate: '180deg' }] as any }} />
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Legal și Confidențialitate</Text>
                    <View style={styles.card}>
                        <SettingItem colors={colors} icon={Shield} label="Politica de Confidențialitate" onPress={() => router.push('/privacy-policy')} />
                        <SettingItem colors={colors} icon={FileText} label="Termeni și Condiții" onPress={() => router.push('/terms-conditions')} />
                        <SettingItem colors={colors} icon={Info} label="Despre ConsultmyFinance" value="v1.1.0" onPress={() => router.push('/about')} />
                    </View>
                </View>

                <View style={[styles.section, { marginTop: 20 }]}>

                    <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteAccount}>
                        <Trash2 size={20} color={colors.error} />
                        <Text style={styles.deleteBtnText}>Ștergere Cont (GDPR)</Text>
                    </TouchableOpacity>
                    <Text style={styles.gdprNote}>
                        În conformitate cu Regulamentul General privind Protecția Datelor (GDPR), aveți dreptul de a solicita ștergerea tuturor datelor cu caracter personal.
                    </Text>
                </View>
            </ScrollView>

            {/* Theme Selection Modal */}
            <Modal
                visible={showThemeModal}
                transparent
                animationType="fade"
                onRequestClose={() => setShowThemeModal(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowThemeModal(false)}
                >
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Selectează Tema</Text>
                        {themeOptions.map((mode) => {
                            const IconComponent = getThemeIcon(mode);
                            const isSelected = themeMode === mode;
                            return (
                                <TouchableOpacity
                                    key={mode}
                                    style={[styles.themeOption, isSelected && styles.themeOptionSelected]}
                                    onPress={() => {
                                        setThemeMode(mode);
                                        setShowThemeModal(false);
                                    }}
                                >
                                    <View style={styles.themeOptionLeft}>
                                        <IconComponent size={22} color={isSelected ? colors.primary : colors.muted} />
                                        <Text style={[styles.themeOptionText, isSelected && styles.themeOptionTextSelected]}>
                                            {getThemeLabel(mode)}
                                        </Text>
                                    </View>
                                    {isSelected && <Check size={20} color={colors.primary} />}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Re-authentication Modal */}
            <Modal
                visible={showReauthModal}
                transparent
                animationType="slide"
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Confirmare Parolă</Text>
                        <Text style={styles.modalSubtitle}>Pentru siguranța ta, te rugăm să introduci parola pentru a confirma ștergerea definitivă.</Text>

                        <View style={styles.reauthInputContainer}>
                            <Lock size={20} color={colors.primary} />
                            <TextInput
                                style={styles.reauthInput}
                                placeholder="Parola ta"
                                placeholderTextColor={colors.muted}
                                secureTextEntry={!showPassword}
                                value={password}
                                onChangeText={setPassword}
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                {showPassword ? <EyeOff size={20} color={colors.muted} /> : <Eye size={20} color={colors.muted} />}
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={[styles.confirmBtn, isReauthenticating && styles.disabledBtn]}
                            onPress={handleReauthenticate}
                            disabled={isReauthenticating}
                        >
                            {isReauthenticating ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <Text style={styles.confirmBtnText}>Confirmă Ștergerea</Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => { setShowReauthModal(false); setPassword(''); }}
                            style={styles.cancelBtn}
                        >
                            <Text style={styles.cancelBtnText}>Anulează</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const SettingItem = ({ icon: Icon, label, value, onPress, colors }: any) => (
    <TouchableOpacity style={createStyles(colors).item} onPress={onPress} disabled={!onPress}>
        <View style={createStyles(colors).itemLeft}>
            <View style={createStyles(colors).iconBox}>
                <Icon size={18} color={colors.primary} />
            </View>
            <Text style={createStyles(colors).itemLabel}>{label}</Text>
        </View>
        <View style={createStyles(colors).itemRight}>
            {value && <Text style={createStyles(colors).itemValue}>{value}</Text>}
            {onPress && <ChevronLeft size={16} color={colors.muted} style={{ transform: [{ rotate: '180deg' }] as any }} />}
        </View>
    </TouchableOpacity>
);

const User = ({ size, color }: any) => (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color + '20', alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: size * 0.6, height: size * 0.6, borderRadius: size * 0.3, backgroundColor: color }} />
    </View>
);

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: { flexDirection: 'row', alignItems: 'center', padding: 20, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border },
    backBtn: { padding: 8, marginLeft: -8, marginRight: 12 },
    headerTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
    scrollContent: { padding: 20, paddingBottom: 60 },
    section: { marginBottom: 24 },
    sectionLabel: { fontSize: 13, fontWeight: '800', color: colors.muted, textTransform: 'uppercase', marginBottom: 12, marginLeft: 4 },
    card: { backgroundColor: colors.card, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
    item: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
    itemLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    iconBox: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.primary + '10', alignItems: 'center', justifyContent: 'center' },
    itemLabel: { fontSize: 16, fontWeight: '600', color: colors.text },
    itemRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    itemValue: { fontSize: 14, color: colors.muted, fontWeight: '600' },
    deleteBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 18, borderRadius: 16, borderWidth: 1, borderColor: colors.error + '30', backgroundColor: colors.error + '05' },
    deleteBtnText: { color: colors.error, fontWeight: '800', fontSize: 16 },
    gdprNote: { fontSize: 11, color: colors.muted, textAlign: 'center', marginTop: 12, lineHeight: 16, paddingHorizontal: 20 },

    // Modal styles
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
    modalContent: { backgroundColor: colors.card, borderRadius: 24, padding: 24, width: '85%', maxWidth: 340, borderWidth: 1, borderColor: colors.border },
    modalTitle: { fontSize: 20, fontWeight: '800', color: colors.text, marginBottom: 20, textAlign: 'center' },
    themeOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 12, marginBottom: 8 },
    themeOptionSelected: { backgroundColor: colors.primary + '15' },
    themeOptionLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    themeOptionText: { fontSize: 16, fontWeight: '600', color: colors.muted },
    themeOptionTextSelected: { color: colors.text },

    modalSubtitle: { fontSize: 14, color: colors.muted, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
    reauthInputContainer: {
        flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.background,
        borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 12, marginBottom: 24
    },
    reauthInput: { flex: 1, height: 50, color: colors.text, fontWeight: '600' },
    confirmBtn: { backgroundColor: colors.error, padding: 16, borderRadius: 12, alignItems: 'center' },
    confirmBtnText: { color: 'white', fontWeight: '800', fontSize: 16 },
    cancelBtn: { marginTop: 16, padding: 8, alignItems: 'center' },
    cancelBtnText: { color: colors.muted, fontWeight: '600' },
    disabledBtn: { opacity: 0.7 }
});
