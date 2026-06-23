import * as Contacts from 'expo-contacts';
import * as SMS from 'expo-sms';
import { db, auth } from '../data/firebaseConfig';
import {
    collection,
    query,
    where,
    getDocs,
    addDoc,
    onSnapshot,
    orderBy,
    limit,
    setDoc,
    doc,
    Timestamp,
    serverTimestamp
} from 'firebase/firestore';
import { UserData, Message, ChatRoom } from './index';
export class SocialService {
    /**
     * Sincronizare dezactivată temporar până la publicarea în storuri.
     */
    static async getLocalContacts() {
        return [];
    }

    /**
     * Caută utilizatori în Firestore care au numerele de telefon din agendă.
     * Dezactivat temporar.
     */
    static async discoverGoalFlowUsers(localContacts: Contacts.Contact[]) {
        return [];
    }

    /**
     * Generează un link de invitație personalizat.
     */
    static getInviteLink(userName?: string) {
        // În mod real, aici ar fi un Firebase Dynamic Link sau un link către site-ul tău
        // care redirecționează către Store.
        const baseUrl = 'https://consultmyfinance.com/invite';
        return userName
            ? `${baseUrl}?ref=${encodeURIComponent(userName)}`
            : baseUrl;
    }

    /**
     * Invită un prieten prin SMS.
     */
    static async inviteFriend(phoneNumber: string, userName?: string) {
        const isAvailable = await SMS.isAvailableAsync();
        if (isAvailable) {
            const link = this.getInviteLink(userName);
            await SMS.sendSMSAsync(
                [phoneNumber],
                `Salut! Te invit pe GoalFlow să îți organizezi finanțele. Descarcă aplicația de aici: ${link}`
            );
        }
    }

    /**
     * Trimite un mesaj în Firestore.
     */
    static async sendMessage(chatRoomId: string, text: string, type: 'text' | 'duel_invite' = 'text', duelId?: string) {
        const user = auth.currentUser;
        if (!user) return;

        const messagesRef = collection(db, 'chatRooms', chatRoomId, 'messages');
        await addDoc(messagesRef, {
            senderId: user.uid,
            text,
            type,
            duelId: duelId || null,
            timestamp: serverTimestamp()
        });

        // Update last message in room
        const roomRef = doc(db, 'chatRooms', chatRoomId);
        await setDoc(roomRef, {
            lastMessage: text,
            lastMessageTimestamp: serverTimestamp()
        }, { merge: true });
    }

    /**
     * Ascultă mesajele dintr-o cameră de chat.
     */
    static subscribeToMessages(chatRoomId: string, callback: (messages: Message[]) => void) {
        const messagesRef = collection(db, 'chatRooms', chatRoomId, 'messages');
        const q = query(messagesRef, orderBy('timestamp', 'desc'), limit(50));

        return onSnapshot(q, (snapshot) => {
            const messages = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as Message[];
            callback(messages.reverse());
        });
    }

    private static formatPhone(phone?: string) {
        if (!phone) return '';
        // Curățăm numărul de caractere speciale (spații, paranteze, etc.)
        return phone.replace(/[^0-9+]/g, '');
    }
}
