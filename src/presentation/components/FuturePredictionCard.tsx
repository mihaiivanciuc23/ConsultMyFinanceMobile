import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { TrendingUp, Eye, EyeOff } from 'lucide-react-native';
import { useApp } from '@/presentation/contexts/AppContext';

export const FuturePredictionCard: React.FC = () => {
    const { userData } = useApp();
    const [prediction, setPrediction] = useState({ amount: 0, years: 20, confidence: 0 });
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    useEffect(() => {
        calculatePrediction();
    }, [userData.streak, userData.virtualSavings]);

    const calculatePrediction = () => {
        // Lump Sum Logic
        const virtualSavings = userData.virtualSavings || 0;
        const currentAge = userData.varsta || 30;
        const targetAge = 60;
        const years = Math.max(1, targetAge - currentAge);
        const annualReturn = 0.08; // 8% matches other screens

        // Project ONLY current savings
        const futureValue = virtualSavings * Math.pow(1 + annualReturn, years);

        // Confidence logic remains
        const streak = userData.streak || 0;
        const confidence = Math.min(100, streak * 2.5);

        setPrediction({
            amount: futureValue,
            years,
            confidence
        });
    };

    const isRevealed = prediction.confidence >= 75;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.iconContainer}>
                    <TrendingUp size={24} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.title}>Viitorul Tău Financiar</Text>
                    <Text style={styles.subtitle}>Peste {prediction.years} de ani</Text>
                </View>
                {isRevealed ? (
                    <Eye size={20} color={colors.success} />
                ) : (
                    <EyeOff size={20} color={colors.muted} />
                )}
            </View>

            <View style={styles.predictionContainer}>
                <View style={{ position: 'relative' }}>
                    <Text style={styles.amountText}>
                        {prediction.amount.toFixed(0)} RON
                    </Text>
                    {!isRevealed && (
                        <View style={styles.blurOverlay}>
                            <View style={{ backgroundColor: colors.card + 'CC', padding: 20, borderRadius: 12 }}>
                                <Text style={{ color: colors.primary, fontSize: 32, fontWeight: '900' }}>
                                    ???
                                </Text>
                            </View>
                        </View>
                    )}
                </View>

                <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: `${prediction.confidence}%` }]} />
                </View>

                <Text style={styles.confidenceText}>
                    {isRevealed
                        ? `✅ Predicție clară (Streak ${userData.streak || 0} zile)`
                        : `🔒 ${prediction.confidence.toFixed(0)}% vizibil - Continuă streak-ul pentru a debloca!`}
                </Text>
            </View>

            <View style={styles.infoBox}>
                <Text style={styles.infoText}>
                    {isRevealed
                        ? `Bazat pe economiile tale virtuale. Menține streak-ul pentru a vedea actualizări!`
                        : `Mai ai nevoie de ${Math.ceil((30 - (userData.streak || 0)))} zile consecutive pentru a debloca complet!`}
                </Text>
            </View>
        </View>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    container: {
        backgroundColor: colors.card,
        borderRadius: 20,
        padding: 20,
        borderWidth: 1,
        borderColor: colors.border,
        gap: 16
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },
    iconContainer: {
        width: 48,
        height: 48,
        backgroundColor: colors.primary + '15',
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center'
    },
    title: {
        fontSize: 16,
        fontWeight: '800',
        color: colors.text
    },
    subtitle: {
        fontSize: 12,
        color: colors.muted,
        fontWeight: '600'
    },
    predictionContainer: {
        backgroundColor: colors.background,
        padding: 20,
        borderRadius: 16,
        gap: 12,
        alignItems: 'center'
    },
    amountText: {
        fontSize: 36,
        fontWeight: '900',
        color: colors.primary,
        textAlign: 'center'
    },
    blurOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.background + 'DD'
    },
    progressBar: {
        width: '100%',
        height: 8,
        backgroundColor: colors.border,
        borderRadius: 4,
        overflow: 'hidden'
    },
    progressFill: {
        height: '100%',
        backgroundColor: colors.success,
        borderRadius: 4
    },
    confidenceText: {
        fontSize: 12,
        color: colors.muted,
        textAlign: 'center',
        fontWeight: '600'
    },
    infoBox: {
        backgroundColor: colors.primary + '10',
        padding: 12,
        borderRadius: 12
    },
    infoText: {
        fontSize: 12,
        color: colors.text,
        lineHeight: 18,
        textAlign: 'center'
    }
});
