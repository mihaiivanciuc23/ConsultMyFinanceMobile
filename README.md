# 📱 ConsultMyFinance Mobile

> A cross-platform, AI-powered personal finance advisory app built with React Native and Expo. Ready for App Store and Google Play deployment.

![ConsultMyFinance Mobile](https://via.placeholder.com/1200x600?text=ConsultMyFinance+Mobile+-+App+Store+%26+Play+Store+Ready)

## 🚀 Overview

**ConsultMyFinance** is a premium mobile application tailored to provide users with intelligent, automated financial consulting. Designed for both **iOS** and **Android**, this app combines robust data management with advanced AI insights using the OpenAI API. It offers users personalized dashboards, market data tracking, real-time news, and direct AI financial advice.

## ✨ Key Features

- **Cross-Platform Compatibility:** Built on **React Native** and **Expo**, ensuring 100% native performance on both iOS and Android from a single codebase.
- **AI Financial Advisor:** Integrates **OpenAI** to deliver custom financial strategies, saving plans, and automated text analysis.
- **Live Market Data & News:** Fetches real-time exchange rates and financial news to keep users updated on market trends.
- **Interactive Dashboards:** Utilizes `react-native-chart-kit` for beautiful, interactive financial tracking and data visualization.
- **Secure Backend Integration:** Hybrid backend approach using **Firebase** for fast local syncing and **Supabase** (PostgreSQL) for structured, relational data storage.
- **Modern UI/UX:** Styled natively with smooth transitions, SVG graphics (`react-native-svg`), and Lucide Icons.

## 💻 Tech Stack

- **Framework:** React Native 0.81 & Expo SDK 54
- **Language:** TypeScript
- **Navigation:** Expo Router
- **AI Integration:** OpenAI API
- **Backend Services:** Firebase, Supabase
- **Data Visualization:** React Native Chart Kit
- **Local Storage:** AsyncStorage, Expo SecureStore, Expo SQLite
- **Notifications & Email:** Resend, EmailJS, Expo SMS

## 🛠️ Getting Started

### Prerequisites
- Node.js (v18+)
- Expo CLI
- iOS Simulator (Mac only) or Android Studio Emulator
- API Keys for Firebase, OpenAI, and ExchangeRate API.

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Environment Setup:**
   Create a `.env` file in the root directory and add your API keys:
   ```env
   EXPO_PUBLIC_OPENAI_API_KEY=your_openai_key
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_key
   ```
   *(Note: Hardcoded keys have been removed from `src/data` for security. Replace the placeholder strings in `firebaseConfig.ts`, `emailConfig.ts`, etc., with your actual keys if you are not using `.env` injections).*

3. **Run the Application:**
   ```bash
   npx expo start
   ```
   - Press `i` to open in iOS Simulator.
   - Press `a` to open in Android Emulator.
   - Scan the QR code with the Expo Go app on your physical device.

## 📱 App Store & Play Store Deployment

This repository is configured and production-ready. To build the standalone binaries (`.ipa` and `.aab`):

```bash
# Build for iOS (App Store)
eas build -p ios

# Build for Android (Play Store)
eas build -p android
```

---
*Developed as a portfolio piece to showcase enterprise-level mobile engineering and cross-platform architecture.*
