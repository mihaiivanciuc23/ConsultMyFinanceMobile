import CryptoJS from 'crypto-js';
import * as SecureStore from 'expo-secure-store';

const ENCRYPTION_KEY_ID = 'local_encryption_key_v1';

/**
 * Obține sau generează o cheie de criptare securizată.
 * Cheia este stocată în SecureStore (Hardware-backed pe iOS/Android).
 */
async function getEncryptionKey(): Promise<string> {
    let key = await SecureStore.getItemAsync(ENCRYPTION_KEY_ID);
    if (!key) {
        // Generează o cheie random dacă nu există
        key = CryptoJS.lib.WordArray.random(32).toString();
        await SecureStore.setItemAsync(ENCRYPTION_KEY_ID, key);
    }
    return key;
}

/**
 * Criptează un string folosind AES-256.
 */
export async function encryptData(text: string): Promise<string> {
    const key = await getEncryptionKey();
    return CryptoJS.AES.encrypt(text, key).toString();
}

/**
 * Decriptează un string criptat cu AES-256.
 */
export async function decryptData(ciphertext: string): Promise<string> {
    const key = await getEncryptionKey();
    const bytes = CryptoJS.AES.decrypt(ciphertext, key);
    return bytes.toString(CryptoJS.enc.Utf8);
}
