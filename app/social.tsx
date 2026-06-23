import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    SafeAreaView,
    TextInput,
    ActivityIndicator,
    Alert,
    Platform
} from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { useRouter } from 'expo-router';
import {
    ChevronLeft,
    Search,
    UserPlus,
    MessageCircle,
    Swords,
    Phone,
    CheckCircle2
} from 'lucide-react-native';
import { SocialService } from '@/domain/SocialService';
import { DuelService } from '@/domain/DuelService';
import { useApp } from '@/presentation/contexts/AppContext';
import * as Contacts from 'expo-contacts';

export default function SocialScreen() {
    const router = useRouter();
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [contacts, setContacts] = useState<Contacts.Contact[]>([]);
    const [goalFlowUsers, setGoalFlowUsers] = useState<any[]>([]);
    const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
    const { userData } = useApp();

    const handleDuelInvite = async (targetUser: any) => {
        try {
            const myName = userData?.dateContact?.nume || 'Un prieten';
            const duelId = await DuelService.createInvitation(targetUser.uid, targetUser.nume, myName);

            if (duelId) {
                // Trimitem mesajul de tip duel_invite
                // Determinăm Room ID (simplificat: targetUser.uid pentru acest demo)
                await SocialService.sendMessage(targetUser.uid, `Te provoc la un duel de economii de 24 de ore! Ești gata? ⚔️`, 'duel_invite', duelId);

                Alert.alert('SABIA A FOST ARUNCATĂ!', `Invitația a fost trimisă către ${targetUser.nume}. Vei fi notificat când acceptă.`);
                router.push({ pathname: '/chat', params: { roomId: targetUser.uid, name: targetUser.nume } });
            }
        } catch (error) {
            Alert.alert('Eroare', 'Nu s-a putut trimite invitația la duel.');
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const local = await SocialService.getLocalContacts();
            setContacts(local);

            const users = await SocialService.discoverGoalFlowUsers(local);
            setGoalFlowUsers(users);
        } catch (error: any) {
            Alert.alert('Eroare', error.message);
        } finally {
            setLoading(false);
        }
    };

    const toggleContactSelection = (phone: string) => {
        setSelectedContacts(prev =>
            prev.includes(phone)
                ? prev.filter(p => p !== phone)
                : [...prev, phone]
        );
    };

    const handleInviteSelected = async () => {
        if (selectedContacts.length === 0) return;

        try {
            const myName = userData?.nume || 'Un prieten';
            // Trimite invitații secvențial sau prin batch dacă API-ul SMS permite
            for (const phone of selectedContacts) {
                await SocialService.inviteFriend(phone, myName);
            }
            Alert.alert('Succes', `${selectedContacts.length} invitații au fost pregătite.`);
            setSelectedContacts([]);
        } catch (error) {
            Alert.alert('Eroare', 'Nu s-au putut trimite toate invitațiile.');
        }
    };

    const selectAllContacts = () => {
        const inviteOnlyPhones = contacts
            .filter(c => !goalFlowUsers.find(u => u.phoneNumber === c.phoneNumbers?.[0].number))
            .map(c => c.phoneNumbers?.[0].number)
            .filter((n): n is string => !!n);

        setSelectedContacts(inviteOnlyPhones);
    };

    const filteredContacts = contacts.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase())
    );

    const filteredGoalFlowUsers = goalFlowUsers.filter(u =>
        (u.nume || '').toLowerCase().includes(search.toLowerCase())
    );

    const inviteOnlyList = filteredContacts.filter(c =>
        !goalFlowUsers.find(u => u.phoneNumber === c.phoneNumbers?.[0].number)
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Social & Invitații</Text>
            </View>

            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <Search size={20} color={colors.muted} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Caută în contacte..."
                        placeholderTextColor={colors.muted}
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>
            </View>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={[styles.mutedText, { marginTop: 12 }]}>Sincronizăm contactele...</Text>
                </View>
            ) : (
                <>
                    <FlatList
                        data={[
                            { type: 'section', title: 'Prieteni pe ConsultmyFinance' },
                            ...filteredGoalFlowUsers.map(u => ({ ...u, type: 'user' })),
                            { type: 'section', title: 'Invită prieteni noi', showSelectAll: inviteOnlyList.length > 0 },
                            ...inviteOnlyList.map(c => ({ ...c, type: 'contact' }))
                        ]}
                        keyExtractor={(item, index) => item.uid || item.id || index.toString()}
                        renderItem={({ item }: any) => {
                            if (item.type === 'section') {
                                return (
                                    <View style={styles.sectionHeader}>
                                        <Text style={styles.sectionTitle}>{item.title}</Text>
                                        {item.showSelectAll && (
                                            <TouchableOpacity onPress={selectAllContacts}>
                                                <Text style={styles.selectAllText}>Selectează Tot</Text>
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                );
                            }
                            if (item.type === 'user') {
                                return (
                                    <View style={styles.userCard}>
                                        <View style={styles.userInfo}>
                                            <View style={styles.avatar}>
                                                <Text style={styles.avatarText}>{(item.nume || 'U').charAt(0)}</Text>
                                                {item.isOnline && <View style={styles.onlineStatus} />}
                                            </View>
                                            <View>
                                                <Text style={styles.userName}>{item.nume || 'Utilizator'}</Text>
                                                <Text style={styles.userStatus}>Activ pe ConsultmyFinance</Text>
                                            </View>
                                        </View>
                                        <View style={styles.actions}>
                                            <TouchableOpacity
                                                style={styles.iconBtn}
                                                onPress={() => router.push({ pathname: '/chat', params: { roomId: item.uid, name: item.nume } })}
                                            >
                                                <MessageCircle size={20} color={colors.primary} />
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                style={[styles.iconBtn, styles.duelBtn]}
                                                onPress={() => handleDuelInvite(item)}
                                            >
                                                <Swords size={20} color="white" />
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                );
                            }
                            const phone = item.phoneNumbers?.[0]?.number;
                            const isSelected = selectedContacts.includes(phone);
                            return (
                                <TouchableOpacity
                                    style={[styles.contactCard, isSelected && styles.selectedCard]}
                                    onPress={() => phone && toggleContactSelection(phone)}
                                >
                                    <View style={styles.userInfo}>
                                        <View style={[styles.avatar, { backgroundColor: colors.muted + '20' }]}>
                                            <Text style={[styles.avatarText, { color: colors.muted }]}>{item.name.charAt(0)}</Text>
                                        </View>
                                        <View>
                                            <Text style={styles.userName}>{item.name}</Text>
                                            <Text style={styles.userStatus}>{phone}</Text>
                                        </View>
                                    </View>
                                    <View style={[styles.checkbox, isSelected && styles.checkboxActive]}>
                                        {isSelected && <CheckCircle2 size={16} color="white" />}
                                    </View>
                                </TouchableOpacity>
                            );
                        }}
                        contentContainerStyle={[styles.listContent, { paddingBottom: 100 }]}
                        showsVerticalScrollIndicator={false}
                    />

                    {selectedContacts.length > 0 && (
                        <View style={styles.floatingAction}>
                            <TouchableOpacity
                                style={styles.mainInviteBtn}
                                onPress={handleInviteSelected}
                            >
                                <UserPlus size={20} color="white" />
                                <Text style={styles.mainInviteText}>
                                    Invită {selectedContacts.length} {selectedContacts.length === 1 ? 'prieten' : 'prieteni'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </>
            )}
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
        borderBottomColor: colors.border,
        paddingTop: Platform.OS === 'android' ? 40 : 20
    },
    backBtn: { padding: 8, marginLeft: -8, marginRight: 12 },
    headerTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
    searchContainer: { padding: 20, backgroundColor: colors.card },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background,
        borderRadius: 12,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: colors.border
    },
    searchInput: { flex: 1, paddingVertical: 12, paddingHorizontal: 8, fontSize: 16, color: colors.text },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    mutedText: { color: colors.muted, fontSize: 14 },
    listContent: { paddingBottom: 40 },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginTop: 24,
        marginBottom: 12
    },
    sectionTitle: {
        fontSize: 13,
        fontWeight: '800',
        color: colors.muted,
        textTransform: 'uppercase',
        letterSpacing: 1
    },
    selectAllText: {
        fontSize: 13,
        fontWeight: '700',
        color: colors.primary
    },
    userCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        backgroundColor: colors.card,
        marginHorizontal: 16,
        borderRadius: 16,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: colors.border
    },
    contactCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        backgroundColor: colors.card,
        marginHorizontal: 16,
        borderRadius: 16,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: 'transparent'
    },
    selectedCard: {
        borderColor: colors.primary,
        backgroundColor: colors.primary + '05'
    },
    userInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: colors.primary + '20',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative'
    },
    avatarText: { fontSize: 20, fontWeight: '700', color: colors.primary },
    onlineStatus: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#4ade80',
        position: 'absolute',
        bottom: 0,
        right: 0,
        borderWidth: 2,
        borderColor: 'white'
    },
    userName: { fontSize: 16, fontWeight: '700', color: colors.text },
    userStatus: { fontSize: 13, color: colors.muted },
    actions: { flexDirection: 'row', gap: 8 },
    iconBtn: {
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: colors.primary + '10',
        alignItems: 'center',
        justifyContent: 'center'
    },
    duelBtn: { backgroundColor: colors.primary },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: colors.muted + '40',
        alignItems: 'center',
        justifyContent: 'center'
    },
    checkboxActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary
    },
    floatingAction: {
        position: 'absolute',
        bottom: 30,
        left: 20,
        right: 20,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6
    },
    mainInviteBtn: {
        backgroundColor: colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        paddingVertical: 16,
        borderRadius: 16
    },
    mainInviteText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '800'
    }
});
