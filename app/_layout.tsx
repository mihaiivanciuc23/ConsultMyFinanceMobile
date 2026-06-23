import { Stack, useRouter, useSegments } from 'expo-router';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { AppProvider } from '@/presentation/contexts/AppContext';
import { GamificationProvider } from '@/presentation/contexts/GamificationContext';
import { AuthProvider } from '@/presentation/contexts/AuthContext';
import { ThemeProvider, useTheme } from '@/presentation/contexts/ThemeContext';
import { initDB } from '@/data/cacheService';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ThemeProvider as NavigationThemeProvider, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { getColors } from '@/presentation/styles/colors';

function AppContent() {
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);

    useEffect(() => {
        initDB();
    }, []);

    // Create custom navigation themes
    const customDarkTheme = {
        ...DarkTheme,
        colors: {
            ...DarkTheme.colors,
            primary: colors.primary,
            background: colors.background,
            card: colors.card,
            text: colors.text,
            border: colors.border,
        },
    };

    const customLightTheme = {
        ...DefaultTheme,
        colors: {
            ...DefaultTheme.colors,
            primary: colors.primary,
            background: colors.background,
            card: colors.card,
            text: colors.text,
            border: colors.border,
        },
    };

    const { user, loading } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        if (loading) return;
        // Temporarily bypass authentication: do not redirect to login
        // Also don't redirect from login to main as login page won't be used
    }, [user, loading, segments]);

    return (
        <NavigationThemeProvider value={isDarkMode ? customDarkTheme : customLightTheme}>
            <AppProvider>
                <GamificationProvider>
                    <Stack screenOptions={{
                        headerShown: false,
                        headerStyle: { backgroundColor: colors.background },
                        headerTintColor: colors.text,
                        contentStyle: { backgroundColor: colors.background }
                    }}>
                        <Stack.Screen name="index" />
                        <Stack.Screen name="login" options={{ gestureEnabled: false }} />
                        <Stack.Screen name="register" />
                        <Stack.Screen name="main" />
                        <Stack.Screen name="financial-news" options={{
                            headerShown: true,
                            title: "Știri Financiare",
                            presentation: 'modal'
                        }} />
                        <Stack.Screen name="privacy-policy" options={{ presentation: 'modal', headerShown: true, title: 'Politica de Confidențialitate' }} />
                        <Stack.Screen name="terms-conditions" options={{ presentation: 'modal', headerShown: true, title: 'Termeni și Condiții' }} />
                        <Stack.Screen name="contact" options={{ headerShown: true, title: 'Contact Consultant' }} />
                        <Stack.Screen name="settings" options={{ headerShown: false }} />

                        {/* Calculators */}
                        <Stack.Screen name="credit-analysis" options={{ headerShown: true, title: 'Analiză Credit' }} />
                        <Stack.Screen name="pension-analysis" options={{ headerShown: true, title: 'Analiză Pensie' }} />
                        <Stack.Screen name="education-analysis" options={{ headerShown: true, title: 'Educație Copii' }} />
                        <Stack.Screen name="emergency-fund" options={{ headerShown: true, title: 'Fond Urgență' }} />
                        <Stack.Screen name="insurance-analysis" options={{ headerShown: true, title: 'Analiză Asigurare' }} />
                    </Stack>
                    <StatusBar style={isDarkMode ? "light" : "dark"} />
                </GamificationProvider>
            </AppProvider>
        </NavigationThemeProvider>
    );
}

export default function RootLayout() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <AppContent />
            </AuthProvider>
        </ThemeProvider>
    );
}
