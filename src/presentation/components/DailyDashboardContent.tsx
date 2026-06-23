import { ScrollView, StyleSheet, View } from 'react-native';
import { getColors } from '@/presentation/styles/colors';
import { useTheme } from '@/presentation/contexts/ThemeContext';
import { DailyInsightCard } from '@/presentation/components/DailyInsightCard';
import { MysteryBoxCard } from '@/presentation/components/MysteryBoxCard';
import { DuelChallengeCard } from '@/presentation/components/DuelChallengeCard';
import { FuturePredictionCard } from '@/presentation/components/FuturePredictionCard';
import { LeaderboardCard } from '@/presentation/components/LeaderboardCard';
import { VirtualRoundingCard } from '@/presentation/components/VirtualRoundingCard';
import { BadgeGalleryCard } from '@/presentation/components/BadgeGalleryCard';
import { StreakProtectionCard } from '@/presentation/components/StreakProtectionCard';
import { DailyCheckIn } from '@/presentation/components/DailyCheckIn';
import { DailyEducation } from '@/presentation/components/DailyEducation';
import { GamificationSystem } from '@/presentation/components/GamificationSystem';
import { ReferralSystem } from '@/presentation/components/ReferralSystem';

export const DailyDashboardContent: React.FC = () => {
    const { isDarkMode } = useTheme();
    const colors = getColors(isDarkMode);
    const styles = createStyles(colors);

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={{ gap: 16 }}>
                <DailyInsightCard />
                <MysteryBoxCard />
                <DuelChallengeCard />
                <FuturePredictionCard />
                <LeaderboardCard />
                <VirtualRoundingCard />
                <BadgeGalleryCard />
                <StreakProtectionCard />
                <DailyCheckIn />
                <DailyEducation />
                <GamificationSystem />
                <ReferralSystem />
                <View style={{ height: 100 }} />
            </View>
        </ScrollView>
    );
};

const createStyles = (colors: any) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        padding: 16
    }
});
