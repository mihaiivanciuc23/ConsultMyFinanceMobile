import { useState, useEffect, useCallback } from 'react';
import { NewsService } from '../data/NewsService';
import { MarketDataService } from '../data/MarketDataService';
import { NewsArticle, MarketData } from '../domain';

export const useNewsUpdates = (userProfile?: any) => {
    const [news, setNews] = useState<NewsArticle[]>([
        {
            id: '1',
            title: 'Piața imobiliară în 2026: Tendințe și previziuni',
            summary: 'Analiză detaliată despre evoluția prețurilor și oportunitățile de investiții.',
            content: 'Analiză detaliată despre evoluția prețurilor și oportunitățile de investiții.',
            category: 'investment',
            impact: 'positive',
            personalizedInsight: 'Oportunitate bună de diversificare.',
            actionableAdvice: 'Monitorizați prețurile în zonele în curs de dezvoltare.',
            source: 'GoalFlow Finance',
            publishedAt: new Date().toISOString(),
            readTime: 5,
            isBookmarked: false
        },
        {
            id: '2',
            title: 'Top 5 strategii pentru economisire eficientă',
            summary: 'Cum să îți gestionezi bugetul mai bine în noul an.',
            content: 'Cum să îți gestionezi bugetul mai bine în noul an.',
            category: 'banking',
            impact: 'neutral',
            personalizedInsight: 'Economisirea este cheia stabilității.',
            actionableAdvice: 'Automatizați economiile lunare.',
            source: 'GoalFlow Education',
            publishedAt: new Date().toISOString(),
            readTime: 3,
            isBookmarked: false
        }
    ]);
    const [marketData, setMarketData] = useState<MarketData | null>(null);
    const [loading, setLoading] = useState(true);
    const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

    const newsService = new NewsService(userProfile);
    const marketService = new MarketDataService();

    const fetchUpdates = useCallback(async () => {
        try {
            setLoading(true);

            const [newsData, marketInfo] = await Promise.all([
                newsService.fetchDailyNews(),
                marketService.fetchMarketData()
            ]);

            setNews(newsData);
            setMarketData(marketInfo);
            setLastUpdate(new Date());
        } catch (error) {
            console.error('Error fetching updates:', error);
        } finally {
            setLoading(false);
        }
    }, [userProfile]); // Added dependency to prevent stale closures if profile changes

    useEffect(() => {
        // Initial Fetch
        fetchUpdates();

        // Update Market Data every 15 minutes
        const marketInterval = setInterval(async () => {
            try {
                const marketInfo = await marketService.fetchMarketData();
                setMarketData(marketInfo);
            } catch (error) {
                console.error('Error updating market data:', error);
            }
        }, 15 * 60 * 1000);

        // Update News every hour
        const newsInterval = setInterval(fetchUpdates, 60 * 60 * 1000);

        return () => {
            clearInterval(marketInterval);
            clearInterval(newsInterval);
        };
    }, [fetchUpdates]);

    return {
        news,
        marketData,
        loading,
        lastUpdate,
        refetch: fetchUpdates
    };
};
