import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    SafeAreaView,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator
} from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, Send, MoreVertical, Smartphone } from 'lucide-react-native';
import { SocialService } from '@/domain/SocialService';
import { DuelService } from '@/domain/DuelService';
import { Message } from '@/domain';
import { auth } from '@/data/firebaseConfig';

export default function ChatScreen() {
    const router = useRouter();
    const { roomId, name } = useLocalSearchParams<{ roomId: string, name: string }>();
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);
    const flatListRef = useRef<FlatList>(null);

    const [loading, setLoading] = useState(true);
    const [text, setText] = useState('');
    const [messages, setMessages] = useState<Message[]>([]);

    useEffect(() => {
        if (!roomId) return;

        // Subscrie la mesaje în timp real
        const unsubscribe = SocialService.subscribeToMessages(roomId, (msgs) => {
            setMessages(msgs);
            setLoading(false);
            // Scroll la final după ce se încarcă mesajele
            setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
        });

        return () => unsubscribe();
    }, [roomId]);

    const handleSend = async () => {
        if (!text.trim() || !roomId) return;

        const messageToSend = text.trim();
        setText('');

        try {
            await SocialService.sendMessage(roomId, messageToSend);
        } catch (error) {
            console.error('Send error:', error);
        }
    };

    const handleDuelResponse = async (duelId: string, accept: boolean) => {
        try {
            await DuelService.respondToInvitation(duelId, accept);
            if (accept) {
                // Notificăm în chat că duelul a început
                await SocialService.sendMessage(roomId as string, `Am acceptat duelul! Să înceapă competiția! ⚔️`);
            } else {
                await SocialService.sendMessage(roomId as string, `Am refuzat invitația la duel. Poate data viitoare! 👋`);
            }
        } catch (error) {
            console.error('Duel response error:', error);
        }
    };

    const renderMessage = ({ item }: { item: Message }) => {
        const isMine = item.senderId === auth.currentUser?.uid;
        const isDuelInvite = item.type === 'duel_invite';

        return (
            <View style={[styles.messageWrapper, isMine ? styles.myMessageWrapper : styles.theirMessageWrapper]}>
                <View style={[styles.messageBubble, isMine ? styles.myBubble : styles.theirBubble, isDuelInvite && styles.duelInviteBubble]}>
                    <Text style={[styles.messageText, isMine ? styles.myMessageText : styles.theirMessageText]}>
                        {item.text}
                    </Text>

                    {isDuelInvite && !isMine && (
                        <View style={styles.duelActions}>
                            <TouchableOpacity
                                style={[styles.duelActionBtn, styles.acceptBtn]}
                                onPress={() => item.duelId && handleDuelResponse(item.duelId, true)}
                            >
                                <Text style={styles.duelActionText}>Acceptă</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.duelActionBtn, styles.declineBtn]}
                                onPress={() => item.duelId && handleDuelResponse(item.duelId, false)}
                            >
                                <Text style={styles.duelActionText}>Refuză</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
                <Text style={styles.timestamp}>
                    {item.timestamp?.toDate ? new Date(item.timestamp.toDate()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'acum'}
                </Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                        <ChevronLeft size={24} color={colors.text} />
                    </TouchableOpacity>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{name?.charAt(0) || 'U'}</Text>
                    </View>
                    <View>
                        <Text style={styles.headerTitle}>{name || 'Utilizator'}</Text>
                        <Text style={styles.onlineStatus}>Online</Text>
                    </View>
                </View>
                <TouchableOpacity style={styles.moreBtn}>
                    <MoreVertical size={20} color={colors.text} />
                </TouchableOpacity>
            </View>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="small" color={colors.primary} />
                </View>
            ) : (
                <FlatList
                    ref={flatListRef}
                    data={messages.length > 0 ? messages : [
                        { id: '1', senderId: 'other', text: 'Salut! Te provoci la un duel de economii săptămâna asta?', timestamp: null },
                        { id: '2', senderId: 'me', text: 'Categoric! Să vedem cine strânge mai mult.', timestamp: null }
                    ]}
                    keyExtractor={item => item.id}
                    renderItem={renderMessage}
                    contentContainerStyle={styles.messageList}
                    showsVerticalScrollIndicator={false}
                    onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                />
            )}

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                <View style={styles.inputContainer}>
                    <TouchableOpacity style={styles.attachBtn}>
                        <Smartphone size={20} color={colors.muted} />
                    </TouchableOpacity>
                    <TextInput
                        style={styles.input}
                        placeholder="Scrie un mesaj..."
                        placeholderTextColor={colors.muted}
                        value={text}
                        onChangeText={setText}
                        multiline
                    />
                    <TouchableOpacity
                        style={[styles.sendBtn, !text.trim() && styles.sendBtnDisabled]}
                        onPress={handleSend}
                        disabled={!text.trim()}
                    >
                        <Send size={20} color="white" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        backgroundColor: colors.card,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        paddingTop: Platform.OS === 'android' ? 40 : 16
    },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    backBtn: { padding: 4 },
    avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary + '20', alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontSize: 18, fontWeight: '700', color: colors.primary },
    headerTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
    onlineStatus: { fontSize: 12, color: '#4ade80', fontWeight: '600' },
    moreBtn: { padding: 8 },
    messageList: { padding: 20, gap: 16 },
    messageWrapper: { maxWidth: '80%', marginBottom: 4 },
    myMessageWrapper: { alignSelf: 'flex-end' },
    theirMessageWrapper: { alignSelf: 'flex-start' },
    messageBubble: { padding: 14, borderRadius: 20 },
    myBubble: { backgroundColor: colors.primary, borderBottomRightRadius: 4 },
    theirBubble: { backgroundColor: colors.card, borderBottomLeftRadius: 4, borderWidth: 1, borderColor: colors.border },
    messageText: { fontSize: 15, lineHeight: 21 },
    myMessageText: { color: 'white', fontWeight: '500' },
    theirMessageText: { color: colors.text, fontWeight: '500' },
    timestamp: { fontSize: 10, color: colors.muted, marginTop: 4, alignSelf: 'flex-end' },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        paddingBottom: Platform.OS === 'ios' ? 24 : 12,
        backgroundColor: colors.card,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        gap: 12
    },
    attachBtn: { padding: 8 },
    input: {
        flex: 1,
        backgroundColor: colors.background,
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 10,
        maxHeight: 100,
        color: colors.text,
        fontSize: 15
    },
    sendBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4
    },
    sendBtnDisabled: { backgroundColor: colors.muted + '40', shadowOpacity: 0, elevation: 0 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    duelInviteBubble: { borderColor: colors.primary, borderWidth: 2, backgroundColor: colors.card },
    duelActions: { flexDirection: 'row', gap: 10, marginTop: 12 },
    duelActionBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
    acceptBtn: { backgroundColor: colors.primary },
    declineBtn: { backgroundColor: colors.error + '20', borderWidth: 1, borderColor: colors.error },
    duelActionText: { fontSize: 13, fontWeight: '800', color: colors.text },
});
