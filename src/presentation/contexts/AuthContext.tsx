import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import * as LocalAuthentication from 'expo-local-authentication';
import { auth } from '@data/firebaseConfig';
import { Alert } from 'react-native';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    logout: () => Promise<void>;
    authenticateBiometric: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (u) => {
            setUser(u);
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    const logout = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const authenticateBiometric = async (): Promise<boolean> => {
        try {
            const hasHardware = await LocalAuthentication.hasHardwareAsync();
            const isEnrolled = await LocalAuthentication.isEnrolledAsync();

            if (!hasHardware || !isEnrolled) {
                return false;
            }

            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: 'Autentificare Biometrică',
                fallbackLabel: 'Cod de acces',
            });

            return result.success;
        } catch (error) {
            console.error('Biometric error:', error);
            return false;
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, logout, authenticateBiometric }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
