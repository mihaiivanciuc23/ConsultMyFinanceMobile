import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { Target, TrendingUp, Smile } from 'lucide-react-native';
import { useGamification } from '@/presentation/contexts/GamificationContext';

export const DailyCheckIn: React.FC = () => {
    const { addPoints, updateStreak } = useGamification();
    const [mood, setMood] = useState(5);
    const [savings, setSavings] = useState('');
    const [checkInDone, setCheckInDone] = useState(false);
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    const moodEmojis = ['😰', '😟', '😐', '🙂', '😊', '😄', '🤩', '🚀'];

    const handleCheckIn = () => {
        addPoints(10);
        updateStreak();
        setCheckInDone(true);
    };

    if (checkInDone) {
        return (
            <View style={[styles.card, { alignItems: 'center', padding: 24 }]}>
                <Smile size={48} color={colors.success} />
                <Text style={[styles.cardTitle, { marginTop: 12 }]}>Check-in Complet!</Text>
                <Text style={{ color: colors.muted }}>Ai câștigat +10 puncte</Text>
            </View>
        );
    }

    return (
        <View style={styles.card}>
            <View style={styles.headerRow}>
                <Target size={20} color={colors.primary} />
                <Text style={styles.cardTitle}>Check-in Zilnic (30s)</Text>
            </View>

            <Text style={styles.label}>Cum te simți financiar astăzi?</Text>
            <View style={styles.moodContainer}>
                {moodEmojis.map((emoji, index) => (
                    <TouchableOpacity
                        key={index}
                        onPress={() => setMood(index)}
                        style={[styles.moodBtn, mood === index && styles.moodBtnActive]}
                    >
                        <Text style={styles.moodEmoji}>{emoji}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <Text style={styles.label}>Economii astăzi (RON)</Text>
            <View style={styles.inputRow}>
                <TrendingUp size={18} color={colors.success} style={{ marginRight: 8 }} />
                <TextInput
                    style={styles.input}
                    placeholder="0"
                    placeholderTextColor={colors.muted}
                    keyboardType="numeric"
                    value={savings}
                    onChangeText={setSavings}
                />
            </View>

            <TouchableOpacity style={styles.submitBtn} onPress={handleCheckIn}>
                <Text style={styles.submitBtnText}>Completează (+10 pts)</Text>
            </TouchableOpacity>
        </View>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    card: {
        backgroundColor: colors.card,
        borderRadius: 20,
        padding: 24,
        borderWidth: 1,
        borderColor: colors.border,
        marginVertical: 10
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: colors.text
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.muted,
        marginBottom: 10,
        marginTop: 8
    },
    moodContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 24
    },
    moodBtn: {
        padding: 6,
        borderRadius: 12,
        opacity: 0.4
    },
    moodBtnActive: {
        backgroundColor: colors.primary + '20',
        opacity: 1,
        borderWidth: 1,
        borderColor: colors.primary
    },
    moodEmoji: {
        fontSize: 22
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        paddingHorizontal: 16,
        marginBottom: 24
    },
    input: {
        flex: 1,
        paddingVertical: 14,
        fontSize: 16,
        color: colors.text,
        fontWeight: '600'
    },
    submitBtn: {
        backgroundColor: colors.primary,
        paddingVertical: 16,
        borderRadius: 14,
        alignItems: 'center',
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4
    },
    submitBtnText: {
        color: 'white',
        fontWeight: '800',
        fontSize: 16
    }
});
