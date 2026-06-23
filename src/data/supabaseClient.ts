import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * [IMPORTANT] Configurează Supabase aici.
 * Obține aceste date din Supabase Dashboard -> Settings -> API.
 */
const supabaseUrl = 'https://joxvmnkkkjpdcshtamwl.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpveHZtbmtra2pwZGNzaHRhbXdsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA5MTMxNDYsImV4cCI6MjA3NjQ4OTE0Nn0.SyojQQfu-8SV0wUU8qO1ITQEtQ2FhfRJPB2qdcYpwrw';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        ...(Platform.OS !== 'web' && { storage: AsyncStorage }),
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
});
