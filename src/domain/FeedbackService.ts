import { Vibration } from 'react-native';

/**
 * Play feedback when user gains XP
 */
export async function playXpGainFeedback() {
    try {
        Vibration.vibrate(50);
    } catch (error) {
        console.warn('XP feedback failed:', error);
    }
}

/**
 * Play feedback when user levels up
 */
export async function playLevelUpFeedback() {
    try {
        Vibration.vibrate([0, 100, 50, 100]);
    } catch (error) {
        console.warn('Level up feedback failed:', error);
    }
}

/**
 * Play feedback when badge is unlocked
 */
export async function playBadgeUnlockFeedback() {
    try {
        Vibration.vibrate([0, 100, 50, 100]);
    } catch (error) {
        console.warn('Badge unlock feedback failed:', error);
    }
}

/**
 * Play feedback when streak milestone is reached
 */
export async function playStreakMilestoneFeedback() {
    try {
        Vibration.vibrate([0, 100, 50, 100]);
    } catch (error) {
        console.warn('Streak milestone feedback failed:', error);
    }
}

/**
 * Play feedback when mystery box is opened
 */
export async function playMysteryBoxFeedback() {
    try {
        // Complex haptic pattern for mystery box
        Vibration.vibrate([0, 100, 100, 150, 100, 200]);
    } catch (error) {
        console.warn('Mystery box feedback failed:', error);
    }
}

/**
 * Simple haptic feedback for UI interactions
 */
export async function playSelectionFeedback() {
    try {
        Vibration.vibrate(20);
    } catch (error) {
        console.warn('Selection feedback failed:', error);
    }
}
