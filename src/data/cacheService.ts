import { supabase } from './supabaseClient';

export interface CacheEntry {
    key: string;
    data: any;
    updated_at: string;
}

const CACHE_DURATION_MS = 60 * 60 * 1000; // 1 Hour

export class CacheService {
    /**
     * Tries to get valid cached data. Returns null if cache is missing or stale.
     */
    static async get(key: string): Promise<any | null> {
        try {
            const { data, error } = await supabase
                .from('global_cache')
                .select('*')
                .eq('key', key)
                .single();

            if (error || !data) return null;

            const lastUpdate = new Date(data.updated_at).getTime();
            const now = new Date().getTime();

            if (now - lastUpdate < CACHE_DURATION_MS) {
                console.log(`[Cache] Hit for ${key}`);
                return data.data;
            }

            console.log(`[Cache] Stale for ${key}`);
            return null;
        } catch (err) {
            console.warn('[Cache] Error reading:', err);
            return null;
        }
    }

    /**
     * Updates the cache with new data.
     */
    static async set(key: string, value: any): Promise<void> {
        try {
            const { error } = await supabase
                .from('global_cache')
                .upsert({
                    key: key,
                    data: value,
                    updated_at: new Date().toISOString()
                });

            if (error) {
                console.error('[Cache] Update failed:', error);
            } else {
                console.log(`[Cache] Updated ${key}`);
            }
        } catch (err) {
            console.error('[Cache] Error writing:', err);
        }
    }
}

export const initDB = async () => {
    console.log('[Cache] initDB called - using Supabase global cache.');
};
