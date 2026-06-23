import { useEffect } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';

export default function AuthActionHandler() {
    const router = useRouter();
    const params = useLocalSearchParams<{ mode: string, oobCode: string }>();
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);

    useEffect(() => {
        const { mode, oobCode } = params;

        if (mode === 'resetPassword' && oobCode) {
            router.replace({
                pathname: '/reset-password',
                params: { oobCode }
            });
        } else {
            // Unhandled mode or missing code
            router.replace('/login');
        }
    }, [params]);

    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={{ marginTop: 16, color: colors.text }}>Se verifică link-ul...</Text>
        </View>
    );
}
