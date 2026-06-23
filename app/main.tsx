import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, StatusBar, Platform, Image } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { Calendar, Target, Globe, User, Users } from 'lucide-react-native';
import { DailyDashboardContent } from '@/presentation/components/DailyDashboardContent';
import { GoalSelectionContent } from '@/presentation/components/GoalSelectionContent';
import { FinancialNewsContent } from '@/presentation/components/FinancialNewsContent';
import { useRouter } from 'expo-router';

export default function MainScreen() {
    const [activeTab, setActiveTab] = useState('goal-selection');
    const router = useRouter();
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    const renderContent = () => {
        switch (activeTab) {
            case 'daily-dashboard':
                return <DailyDashboardContent />;
            case 'goal-selection':
                return <GoalSelectionContent />;
            case 'financial-news':
                return <FinancialNewsContent />;
            default:
                return <DailyDashboardContent />;
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
            <View style={styles.header}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Image 
                        source={require('../assets/app-logo.png')} 
                        style={styles.headerLogo} 
                        resizeMode="contain"
                    />
                    <View>
                        <Text style={styles.headerSubtitle}>Bine ai revenit,</Text>
                        <Text style={styles.headerTitle}>ConsultmyFinance</Text>
                    </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                    {/* Temporar ascunse pentru versiunea web, vor fi aduse inapoi pt App Store 
                    <TouchableOpacity style={styles.profileBtn} onPress={() => router.push('/social')}>
                        <Users size={20} color={colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.profileBtn} onPress={() => router.push('/future-vision')}>
                        <Text style={{ fontSize: 18 }}>🔮</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.profileBtn} onPress={() => router.push('/settings')}>
                        <User size={20} color={colors.primary} />
                    </TouchableOpacity>
                    */}
                </View>
            </View>

            <View style={{ flex: 1 }}>
                {renderContent()}
            </View>

            {/* Bottom Tabs */}
            <View style={styles.tabBar}>
                {/* Temporar ascuns 
                <TouchableOpacity
                    style={[styles.tabItem, activeTab === 'daily-dashboard' && styles.tabItemActive]}
                    onPress={() => setActiveTab('daily-dashboard')}
                >
                    <Calendar size={24} color={activeTab === 'daily-dashboard' ? colors.primary : colors.muted} />
                    <Text style={[styles.tabLabel, activeTab === 'daily-dashboard' && styles.tabLabelActive]}>Astăzi</Text>
                </TouchableOpacity>
                */}

                <TouchableOpacity
                    style={[styles.tabItem, activeTab === 'goal-selection' && styles.tabItemActive]}
                    onPress={() => setActiveTab('goal-selection')}
                >
                    <Target size={24} color={activeTab === 'goal-selection' ? colors.primary : colors.muted} />
                    <Text style={[styles.tabLabel, activeTab === 'goal-selection' && styles.tabLabelActive]}>Obiective</Text>
                </TouchableOpacity>

                {/* Temporar ascuns
                <TouchableOpacity
                    style={[styles.tabItem, activeTab === 'financial-news' && styles.tabItemActive]}
                    onPress={() => setActiveTab('financial-news')}
                >
                    <Globe size={24} color={activeTab === 'financial-news' ? colors.primary : colors.muted} />
                    <Text style={[styles.tabLabel, activeTab === 'financial-news' && styles.tabLabelActive]}>Știri</Text>
                </TouchableOpacity>
                */}
            </View>
        </SafeAreaView>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
    header: {
        padding: 20, backgroundColor: colors.card, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        borderBottomWidth: 1, borderBottomColor: colors.border
    },
    headerSubtitle: { fontSize: 13, color: colors.muted, fontWeight: '500' },
    headerTitle: { fontSize: 20, fontWeight: '800', color: colors.primary },
    headerLogo: { width: 48, height: 48, borderRadius: 24 },
    profileBtn: { padding: 10, backgroundColor: colors.border, borderRadius: 12 },
    tabBar: {
        flexDirection: 'row', backgroundColor: colors.card, paddingVertical: 12, paddingHorizontal: 20,
        borderTopWidth: 1, borderTopColor: colors.border, justifyContent: 'space-around', alignItems: 'center'
    },
    tabItem: { alignItems: 'center', gap: 4 },
    tabItemActive: {},
    tabLabel: { fontSize: 12, color: colors.muted, fontWeight: '500' },
    tabLabelActive: { color: colors.primary, fontWeight: '700' }
});
