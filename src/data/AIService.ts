import { db } from './firebaseConfig';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY;

export interface DailyStatus {
    message: string;
    date: string;
    topic: string;
}

export class AIService {
    private static COLLECTION = 'app_state';
    private static DOCUMENT = 'daily_status';

    /**
     * Obține statusul zilnic global din Firestore.
     * Dacă nu există un status pentru ziua curentă, îl generează (First User pattern).
     */
    static async getDailyStatus(): Promise<DailyStatus | null> {
        const today = new Date().toDateString();
        const docRef = doc(db, this.COLLECTION, this.DOCUMENT);

        try {
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const data = docSnap.data() as DailyStatus;
                if (data.date === today) {
                    return data;
                }
            }

            // Dacă suntem aici, înseamnă că statusul nu există sau e învechit.
            // Îl generăm pe cel nou.
            return await this.syncDailyStatus(today);
        } catch (error) {
            console.error('Error fetching daily status:', error);
            return null;
        }
    }

    /**
     * Sincronizează statusul prin generare AI.
     */
    private static async syncDailyStatus(today: string): Promise<DailyStatus | null> {
        // Dacă nu avem API Key, returnăm un fallback pentru a nu bloca app-ul
        if (!OPENAI_API_KEY || OPENAI_API_KEY.includes('your-api-key')) {
            return {
                message: "Configurează OpenAI API Key pentru a primi sfaturi personalizate zilnic.",
                date: today,
                topic: 'Configurare'
            };
        }

        try {
            const message = await this.generateAIAdvice();
            const newStatus: DailyStatus = {
                message,
                date: today,
                topic: 'Educație Financiară'
            };

            // Salvăm în Firestore pentru toți ceilalți utilizatori
            await setDoc(doc(db, this.COLLECTION, this.DOCUMENT), newStatus);

            return newStatus;
        } catch (error) {
            console.error('AI Generation failed:', error);
            return null;
        }
    }

    /**
     * Apelează API-ul OpenAI pentru a genera un sfat financiar scurt.
     */
    private static async generateAIAdvice(): Promise<string> {
        const prompt = "Ești un expert financiar român. Generează un singur sfat financiar scurt (maxim 2 propoziții) pentru tinerii din România care vor să economisească. Fii direct, modern și încurajator. Nu folosi introduceri gen 'Salut' sau 'Sfatul meu'.";

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: 'gpt-3.5-turbo',
                messages: [{ role: 'user', content: prompt }],
                max_tokens: 100,
                temperature: 0.7
            })
        });

        const data = await response.json();

        if (data.choices && data.choices.length > 0) {
            return data.choices[0].message.content.trim();
        }

        throw new Error('Invalid OpenAI response');
    }
}
