import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import * as Linking from 'expo-linking';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { Clock, Users, ArrowRight, CheckCircle } from 'lucide-react-native';

export const ConversionOptimizer: React.FC = () => {
    const [urgencyTimer, setUrgencyTimer] = useState(24 * 60 * 60);
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    useEffect(() => {
        const timer = setInterval(() => {
            setUrgencyTimer(prev => prev > 0 ? prev - 1 : 0);
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const formatTime = (seconds: number) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleSeminarSignup = () => {
        Linking.openURL('https://3000-27de4be0-3d04-46db-a2f5-1cbfd28133f0.orchids.cloud/');
    };

    const benefits = [
        'Acces la materiale exclusive și comunitate',
        'Seminar 100% gratuit, fără costuri ascunse',
        'Expert financiar certificat',
        'Strategii de învățare în grup',
        'Fără obligații - poți renunța oricând'
    ];

    return (
        <View style={styles.container}>
            <View style={styles.warningBox}>
                <View style={styles.row}>
                    <Clock size={16} color={colors.warning} />
                    <Text style={styles.warningText}>Locuri limitate la seminar!</Text>
                </View>
                <Text style={styles.timerText}>{formatTime(urgencyTimer)}</Text>
                <Text style={styles.subTimerText}>Doar primii 50 de participanți primesc acces prioritar</Text>
            </View>

            <View style={styles.successBox}>
                <View style={styles.row}>
                    <Users size={16} color={colors.success} />
                    <Text style={styles.successTitle}>Peste 2,800 de membri activi</Text>
                </View>
                <View style={styles.statsGrid}>
                    <View style={styles.statItem}>
                        <Text style={styles.statNum}>147</Text>
                        <Text style={styles.statLabel}>înscriși azi</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={styles.statNum}>4.9/5</Text>
                        <Text style={styles.statLabel}>rating</Text>
                    </View>
                </View>
            </View>

            <View style={styles.card}>
                <Text style={styles.cardHeader}>De ce să alegi ConsultmyFinance?</Text>
                {benefits.map((benefit, index) => (
                    <View key={index} style={styles.benefitRow}>
                        <CheckCircle size={14} color={colors.primary} />
                        <Text style={styles.benefitText}>{benefit}</Text>
                    </View>
                ))}
            </View>

            <TouchableOpacity style={styles.ctaButton} onPress={handleSeminarSignup}>
                <Text style={styles.ctaText}>Înscrie-te la Seminar Gratuit</Text>
                <ArrowRight size={20} color="white" />
            </TouchableOpacity>
        </View>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    container: { gap: 16, marginVertical: 10 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    warningBox: {
        backgroundColor: colors.warning + '15',
        borderColor: colors.warning,
        borderWidth: 1,
        borderRadius: 20,
        padding: 24,
        alignItems: 'center'
    },
    warningText: { fontWeight: '800', color: colors.warning, textTransform: 'uppercase', fontSize: 12 },
    timerText: { fontSize: 32, fontWeight: '900', color: colors.text, marginVertical: 8 },
    subTimerText: { fontSize: 13, color: colors.muted, textAlign: 'center', fontWeight: '500' },
    successBox: {
        backgroundColor: colors.success + '15',
        borderColor: colors.success,
        borderWidth: 1,
        borderRadius: 20,
        padding: 24
    },
    successTitle: { fontWeight: '800', color: colors.success, fontSize: 14 },
    statsGrid: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 16 },
    statItem: { alignItems: 'center' },
    statNum: { fontSize: 24, fontWeight: '900', color: colors.text },
    statLabel: { fontSize: 12, color: colors.muted, fontWeight: '600', marginTop: 4 },
    card: { backgroundColor: colors.card, borderRadius: 20, padding: 24, borderWidth: 1, borderColor: colors.border },
    cardHeader: { fontWeight: '800', marginBottom: 20, fontSize: 18, color: colors.text },
    benefitRow: { flexDirection: 'row', gap: 12, marginBottom: 12, alignItems: 'center' },
    benefitText: { fontSize: 14, color: colors.muted, flex: 1, fontWeight: '500' },
    ctaButton: {
        backgroundColor: colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        borderRadius: 16,
        gap: 12,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 6
    },
    ctaText: { color: 'white', fontWeight: '900', fontSize: 16 }
});
