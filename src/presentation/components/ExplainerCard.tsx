import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { HelpCircle, X } from 'lucide-react-native';

interface ExplainerCardProps {
    title: string;
    description: string;
    onClose?: () => void;
}

export const ExplainerCard: React.FC<ExplainerCardProps> = ({ title, description, onClose }) => {
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.titleContainer}>
                    <HelpCircle size={18} color={colors.primary} />
                    <Text style={styles.title}>{title}</Text>
                </View>
                {onClose && (
                    <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                        <X size={16} color={colors.muted} />
                    </TouchableOpacity>
                )}
            </View>
            <Text style={styles.description}>{description}</Text>
        </View>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    container: {
        backgroundColor: colors.primary + '10',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: colors.primary + '30',
        marginVertical: 10
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8
    },
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    title: {
        fontSize: 15,
        fontWeight: '800',
        color: colors.primary
    },
    closeBtn: {
        padding: 4
    },
    description: {
        fontSize: 13,
        lineHeight: 18,
        color: colors.text,
        opacity: 0.9
    }
});
