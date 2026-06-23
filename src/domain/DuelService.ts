import { db, auth } from '../data/firebaseConfig';
import {
    collection,
    query,
    where,
    getDocs,
    getDoc,
    addDoc,
    setDoc,
    doc,
    updateDoc,
    serverTimestamp,
    Timestamp,
    onSnapshot
} from 'firebase/firestore';

export interface Duel {
    id?: string;
    challengerId: string;
    challengerName: string;
    opponentId: string;
    opponentName: string;
    status: 'pending' | 'active' | 'completed' | 'declined';
    challengerScore: number;
    opponentScore: number;
    initialChallengerSavings: number;
    initialOpponentSavings: number;
    startTime?: Timestamp;
    endTime?: Timestamp;
    createdAt: any;
    winnerId?: string | null;
}

export class DuelService {
    static COLLECTION = 'duels';

    static async createInvitation(targetUid: string, targetName: string, myName: string) {
        const user = auth.currentUser;
        if (!user) return;

        const duelData: Duel = {
            challengerId: user.uid,
            challengerName: myName,
            opponentId: targetUid,
            opponentName: targetName,
            status: 'pending',
            challengerScore: 0,
            opponentScore: 0,
            initialChallengerSavings: 0,
            initialOpponentSavings: 0,
            createdAt: serverTimestamp()
        };

        const docRef = await addDoc(collection(db, this.COLLECTION), duelData);

        // Trimitem și un mesaj automat în chat pentru a notifica
        // Room ID se bazează pe UID-urile sortate în SocialService (sau similar)
        // Pentru simplitate, presupunem că SocialService.sendMessage se ocupă de chat.
        return docRef.id;
    }

    static async respondToInvitation(duelId: string, accept: boolean) {
        const duelRef = doc(db, this.COLLECTION, duelId);
        if (accept) {
            const now = new Date();
            const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

            // Fetch current savings for both users to set the baseline
            const opponentDoc = await getDoc(doc(db, 'users', auth.currentUser!.uid));
            const opponentSavings = opponentDoc.data()?.virtualSavings || 0;

            const duelSnap = await getDoc(duelRef);
            const duelData = duelSnap.data() as Duel;
            const challengerDoc = await getDoc(doc(db, 'users', duelData.challengerId));
            const challengerSavings = challengerDoc.data()?.virtualSavings || 0;

            await updateDoc(duelRef, {
                status: 'active',
                startTime: serverTimestamp(),
                endTime: Timestamp.fromDate(tomorrow),
                initialChallengerSavings: challengerSavings,
                initialOpponentSavings: opponentSavings
            });
        } else {
            await updateDoc(duelRef, {
                status: 'declined'
            });
        }
    }

    static async updateScore(duelId: string, isChallenger: boolean, currentVirtualSavings: number) {
        const duelRef = doc(db, this.COLLECTION, duelId);
        const duelSnap = await getDoc(duelRef);
        if (!duelSnap.exists()) return;

        const duelData = duelSnap.data() as Duel;
        const initialSavings = isChallenger ? duelData.initialChallengerSavings : duelData.initialOpponentSavings;
        const score = currentVirtualSavings - initialSavings;
        const field = isChallenger ? 'challengerScore' : 'opponentScore';

        await updateDoc(duelRef, {
            [field]: Math.max(0, score)
        });
    }

    static subscribeToUserDuels(callback: (duels: Duel[]) => void) {
        const user = auth.currentUser;
        if (!user) return () => { };

        const q = query(
            collection(db, this.COLLECTION),
            where('status', '==', 'active') // Poți asculta și pe 'pending'
        );

        return onSnapshot(q, (snapshot) => {
            const duels = snapshot.docs
                .map(doc => ({ id: doc.id, ...doc.data() } as Duel))
                .filter(d => d.challengerId === user.uid || d.opponentId === user.uid);
            callback(duels);
        });
    }
}
