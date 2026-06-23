import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Animated } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { PiggyBank, Plus } from 'lucide-react-native';
import { useApp } from '@/presentation/contexts/AppContext';
import { XP_REWARDS } from '@/domain/XpSystem';
import { useGamification } from '@/presentation/contexts/GamificationContext';

export const VirtualRoundingCard: React.FC = () => {
    const { userData, updateUserData } = useApp();
    const { addPoints } = useGamification();
    const [amount, setAmount] = useState('');
    const [scaleAnim] = useState(new Animated.Value(1));
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    // Default age if not set
    const currentAge = userData.varsta || 30;
    const retirementAge = 60;
    const yearsToGrow = Math.max(1, retirementAge - currentAge);

    // Direct Savings Logic (No Rounding)
    const calculateSavings = () => {
        const savings = parseFloat(amount);
        if (isNaN(savings) || savings <= 0) return 0;
        return savings;
    };

    // Dynamic Projection based on ACCUMULATED SAVINGS
    // "daca eu azi am pus ca econimisesc 15 lei -> project 15"
    // "daca a 2 zi mai pun 15 lei -> bazat acum pe 30 de lei"
    const calculateFutureValue = (newSavingsAmount: number) => {
        const annualRate = 0.08; // 8% average return

        // Total Principal = Existing Savings + New Daily Input
        const currentTotal = userData.virtualSavings || 0;
        const projectedTotalPrincipal = currentTotal + newSavingsAmount;

        // FV = PV * (1 + r)^n
        const futureValue = projectedTotalPrincipal * Math.pow(1 + annualRate, yearsToGrow);
        const interestEarned = futureValue - projectedTotalPrincipal;

        return {
            invested: futureValue,
            spent: projectedTotalPrincipal,
            interest: interestEarned
        };
    };

    const handleConfirm = () => {
        const savings = calculateSavings();
        if (savings <= 0) return;

        // Centralized award through GamificationContext
        addPoints(XP_REWARDS.VIRTUAL_ROUNDING);

        const newVirtualSavings = (userData.virtualSavings || 0) + savings;

        updateUserData({
            virtualSavings: newVirtualSavings
        });

        // Animation feedback
        Animated.sequence([
            Animated.timing(scaleAnim, { toValue: 1.1, duration: 150, useNativeDriver: true }),
            Animated.timing(scaleAnim, { toValue: 1, duration: 150, useNativeDriver: true })
        ]).start();

        setAmount('');
    };

    const savingsAmount = calculateSavings();

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <PiggyBank size={24} color={colors.primary} />
                <View style={{ flex: 1 }}>
                    <Text style={styles.title}>Economii Zilnice</Text>
                    <Text style={styles.subtitle}>Construiește-ți viitorul, zi după zi</Text>
                </View>
                <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                    <View style={styles.totalBadge}>
                        <Text style={styles.totalText}>{(userData.virtualSavings || 0).toFixed(2)} RON</Text>
                    </View>
                </Animated.View>
            </View>

            <View style={styles.inputContainer}>
                <Text style={styles.label}>Cât ai economisit azi?</Text>
                <View style={styles.inputRow}>
                    <TextInput
                        style={styles.input}
                        value={amount}
                        onChangeText={setAmount}
                        keyboardType="numeric"
                        placeholder="ex: 15"
                        placeholderTextColor={colors.muted}
                    />
                    <Text style={styles.currency}>RON</Text>
                </View>
            </View>

            <TouchableOpacity
                style={[styles.button, savingsAmount <= 0 && styles.buttonDisabled]}
                onPress={handleConfirm}
                disabled={savingsAmount <= 0}
            >
                <Plus size={20} color="white" />
                <Text style={styles.buttonText}>Adaugă {savingsAmount > 0 ? `+${savingsAmount} RON` : ''}</Text>
            </TouchableOpacity>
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
    header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    title: { fontSize: 16, fontWeight: '800', color: colors.text },
    subtitle: { fontSize: 12, color: colors.muted },
    totalBadge: { backgroundColor: colors.primary + '15', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
    totalText: { fontSize: 14, fontWeight: '900', color: colors.primary },
    inputContainer: { gap: 12 },
    label: { fontSize: 13, fontWeight: '700', color: colors.text },
    inputRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    input: {
        flex: 1, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border,
        padding: 16, borderRadius: 12, fontSize: 18, fontWeight: '700', color: colors.text
    },
    currency: { fontSize: 16, fontWeight: '700', color: colors.muted },

    button: {
        backgroundColor: colors.primary, flexDirection: 'row', alignItems: 'center',
        justifyContent: 'center', padding: 16, borderRadius: 12, gap: 8
    },
    buttonDisabled: { opacity: 0.5 },
    buttonText: { color: 'white', fontSize: 16, fontWeight: '700' }
});
