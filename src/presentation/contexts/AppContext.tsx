import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserData } from '../../domain';
import { useAuth } from './AuthContext';
import { db } from '../../data/firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';

interface AppContextType {
    userData: UserData;
    updateUserData: (data: Partial<UserData>) => void;
    resetUserData: () => void;
    isLoading: boolean;
}

const defaultUserData: UserData = {
    consimtamantGDPR: {
        gdpr: false,
        terms: false,
        marketing: false,
    },
    obiectivSelectat: null,
    dateCalculator: {},
    rezultateCalcule: {},
    dateContact: null,
    phoneNumber: '',
    oras: '',
    isConsultant: false,
    careerInterests: false,
    nume: '',
    email: '',
    tema: 'light',
    varsta: 30, // Default age
    points: 0, // Truly fresh start
    lastXpEarned: new Date().toDateString(), // Mark as earned today to prevent ghost XP on day 1
    referralCount: 0,
    lastTipReadDate: '',
    streak: 0,
};

const AppContext = createContext<AppContextType>({
    userData: defaultUserData,
    updateUserData: () => { },
    resetUserData: () => { },
    isLoading: true,
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [userData, setUserData] = useState<UserData>(defaultUserData);
    const [isLoading, setIsLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        if (user) {
            syncFirestoreData(user.uid);
        }
    }, [user]);

    const syncFirestoreData = async (uid: string) => {
        try {
            const userDoc = await getDoc(doc(db, 'users', uid));
            if (userDoc.exists()) {
                const data = userDoc.data();
                updateUserData({
                    nume: data.nume || '',
                    email: data.email || '',
                    phoneNumber: data.phoneNumber || '',
                    oras: data.oras || '',
                    varsta: data.varsta || 30,
                    points: data.points || 0,
                    referralCount: data.referralCount || 0,
                    streak: data.streak || 0,
                    lastLoginDate: data.lastLoginDate || '',
                    lastTipReadDate: data.lastTipReadDate || ''
                });
            }
        } catch (error) {
            console.error('Failed to sync firestore data', error);
        }
    };

    useEffect(() => {
        loadUserData();
    }, []);

    useEffect(() => {
        if (!isLoading) {
            saveUserData(userData);
        }
    }, [userData, isLoading]);

    const loadUserData = async () => {
        try {
            const jsonValue = await AsyncStorage.getItem('@goalflow_data');
            if (jsonValue != null) {
                const loadedData = JSON.parse(jsonValue);
                setUserData({ ...defaultUserData, ...loadedData });
            } else {
                setUserData(defaultUserData);
            }
        } catch (e) {
            console.error('Failed to load user data', e);
        } finally {
            setIsLoading(false);
        }
    };

    const saveUserData = async (data: UserData) => {
        try {
            const jsonValue = JSON.stringify(data);
            await AsyncStorage.setItem('@goalflow_data', jsonValue);
        } catch (e) {
            console.error('Failed to save user data', e);
        }
    };

    const updateUserData = (data: Partial<UserData>) => {
        setUserData((prev) => ({ ...prev, ...data }));
    };

    const resetUserData = () => {
        setUserData(defaultUserData);
        AsyncStorage.removeItem('@goalflow_data');
    };

    return (
        <AppContext.Provider value={{ userData, updateUserData, resetUserData, isLoading }}>
            {children}
        </AppContext.Provider>
    );
};

export const useApp = () => useContext(AppContext);
