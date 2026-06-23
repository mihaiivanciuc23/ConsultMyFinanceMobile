import React from 'react';
import { View, StyleSheet } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { FinancialNewsContent } from '../src/presentation/components/FinancialNewsContent';

// This is just a wrapper for the content, used when pushed from other screens
export default function FinancialNewsScreen() {
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    return (
        <View style={styles.container}>
            <FinancialNewsContent />
        </View>
    );
}

const createStyles = (colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background }
});
