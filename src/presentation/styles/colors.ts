/**
 * Sistem de culori pentru GoalFlow
 * Suportă atât Dark Mode cât și Light Mode
 */

// Paleta de culori pentru Dark Mode
export const DarkColors = {
  primary: '#38bdf8',   // Sky Blue
  secondary: '#10b981', // Emerald
  accent: '#fbbf24',    // Amber
  background: '#0f172a', // Slate 900
  card: '#1e293b',      // Slate 800
  text: '#f8fafc',      // Slate 50
  muted: '#94a3b8',     // Slate 400
  border: '#334155',    // Slate 700
  error: '#ef4444',     // Red
  success: '#22c55e',   // Green
  warning: '#f59e0b',   // Amber
  info: '#3b82f6',      // Blue

  // Specific Corporate Palette
  corporate: {
    blue: '#0ea5e9',
    green: '#10b981',
    grey: '#475569'
  }
};

// Paleta de culori pentru Light Mode
export const LightColors = {
  primary: '#0284c7',   // Sky Blue 600 (darker for contrast)
  secondary: '#059669', // Emerald 600
  accent: '#d97706',    // Amber 600
  background: '#f8fafc', // Slate 50
  card: '#ffffff',      // White
  text: '#0f172a',      // Slate 900
  muted: '#64748b',     // Slate 500
  border: '#e2e8f0',    // Slate 200
  error: '#dc2626',     // Red 600
  success: '#16a34a',   // Green 600
  warning: '#d97706',   // Amber 600
  info: '#2563eb',      // Blue 600

  // Specific Corporate Palette
  corporate: {
    blue: '#0284c7',
    green: '#059669',
    grey: '#64748b'
  }
};

// Export default - menținut pentru compatibilitate
export const Colors = DarkColors;

// Tip pentru culorile temei
export type ThemeColors = typeof DarkColors;

// Funcție pentru a obține culorile în funcție de temă
export function getColors(isDarkMode: boolean): ThemeColors {
  return isDarkMode ? DarkColors : LightColors;
}
