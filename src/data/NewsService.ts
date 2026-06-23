import { XMLParser } from 'fast-xml-parser';
import { NewsArticle, MarketData, UserProfile } from '../domain';
import { CacheService } from './cacheService';
import { OPENAI_API_KEY, OPENAI_MODEL } from './openaiConfig';

interface NewsSource {
    name: string;
    url: string;
    category: 'market' | 'currency' | 'inflation' | 'banking' | 'investment' | 'legislation';
}

export class NewsService {
    private sources: NewsSource[] = [
        { name: 'Ziarul Financiar', url: 'https://www.zf.ro/rss', category: 'market' },
        { name: 'Economica.net', url: 'https://www.economica.net/feed', category: 'market' },
        { name: 'Profit.ro', url: 'https://www.profit.ro/rss', category: 'market' },
        { name: 'HotNews', url: 'https://economie.hotnews.ro/rss', category: 'market' },
        { name: 'Digi24', url: 'https://www.digi24.ro/rss/economic', category: 'market' },
        { name: 'Wall-Street', url: 'https://www.wall-street.ro/rss', category: 'market' }
    ];

    private userProfile: UserProfile | null = null;

    constructor(userProfile?: UserProfile) {
        this.userProfile = userProfile || null;
    }

    private readonly NEWS_API_KEY = 'YOUR_NEWS_API_KEY';

    async fetchDailyNews(): Promise<NewsArticle[]> {
        const CACHE_KEY = 'daily_news_v1';

        // 1. Try Cache
        const cached = await CacheService.get(CACHE_KEY);
        if (cached && Array.isArray(cached) && cached.length > 0) {
            console.log('Using cached news.');
            return this.personalizeNews(cached);
        }

        let allNews: NewsArticle[] = [];
        const parser = new XMLParser({
            ignoreAttributes: false,
            attributeNamePrefix: "@_"
        });

        console.log('Fetching fresh news...');

        try {
            // 2a. Try NewsAPI.ai (Event Registry) first
            const newsApiArticles = await this.fetchFromNewsAPI();

            if (newsApiArticles.length > 0) {
                allNews = newsApiArticles;
            } else {
                // 2b. Fallback to RSS if API fails or returns empty
                console.log('NewsAPI empty, falling back to RSS...');
                allNews = await this.fetchFromRSS(parser);
            }

            // 3. ENRICH WITH AI (OpenAI) - General Economic Impact
            if (allNews.length > 0) {
                console.log('Enriching news with AI analysis...');
                allNews = await this.enrichWithAI(allNews);

                // 4. Update Cache
                await CacheService.set(CACHE_KEY, allNews);
            } else {
                allNews = this.getFallbackNews();
            }

        } catch (error) {
            console.error('Error fetching news:', error);
            allNews = this.getFallbackNews();
        }

        return this.personalizeNews(allNews);
    }

    private async fetchFromNewsAPI(): Promise<NewsArticle[]> {
        try {
            const response = await fetch('http://eventregistry.org/api/v1/article/getArticles', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    "action": "getArticles",
                    "keyword": "economie",
                    "lang": "ron",
                    "articlesPage": 1,
                    "articlesCount": 5,
                    "articlesSortBy": "date",
                    "apiKey": this.NEWS_API_KEY
                })
            });
            const data = await response.json();

            if (data?.articles?.results) {
                return data.articles.results.map((article: any) => ({
                    id: article.uri || String(Math.random()),
                    title: article.title,
                    summary: article.body ? article.body.substring(0, 150) + '...' : '',
                    content: article.body || '',
                    category: 'market',
                    impact: 'neutral',
                    personalizedInsight: '',
                    actionableAdvice: '',
                    source: article.source?.title || 'External',
                    url: article.url,
                    publishedAt: article.dateTime || new Date().toISOString(),
                    readTime: 3,
                    isBookmarked: false
                }));
            }
            return [];
        } catch (e) {
            console.warn('NewsAPI fetch failed', e);
            return [];
        }
    }

    private async fetchFromRSS(parser: XMLParser): Promise<NewsArticle[]> {
        const fetchedArticles: NewsArticle[] = [];
        const targetSources = this.sources.slice(0, 4);

        const fetchPromises = targetSources.map(async (source) => {
            try {
                const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(source.url)}`;
                const response = await fetch(proxyUrl);
                const data = await response.json();

                if (!data.contents) return [];

                const xmlData = data.contents;
                const parsed = parser.parse(xmlData);

                let items = parsed.rss?.channel?.item || [];
                if (!Array.isArray(items)) items = [items];

                return items.slice(0, 3).map((item: any, index: number) => {
                    const description = item.description || item.summary || '';
                    const cleanSummary = description.replace(/<[^>]*>/g, '').substring(0, 150) + '...';

                    return {
                        id: `${source.name}-${index}-${Date.now()}`,
                        title: item.title,
                        summary: cleanSummary,
                        content: item['content:encoded'] || description,
                        category: source.category,
                        impact: 'neutral',
                        personalizedInsight: '',
                        actionableAdvice: '',
                        source: source.name,
                        url: item.link || source.url,
                        publishedAt: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
                        readTime: 3,
                        isBookmarked: false
                    } as NewsArticle;
                });
            } catch (err) {
                console.warn(`Failed to fetch from ${source.name}`, err);
                return [];
            }
        });

        const results = await Promise.all(fetchPromises);
        results.forEach(arr => {
            if (arr) fetchedArticles.push(...arr);
        });

        return fetchedArticles.sort((a, b) =>
            new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
        );
    }

    private async enrichWithAI(articles: NewsArticle[]): Promise<NewsArticle[]> {
        // Limit to first 5 to save tokens/time
        const targetArticles = articles.slice(0, 5);

        const validatedKey = OPENAI_API_KEY.trim(); // Ensure no spaces
        if (!validatedKey || validatedKey.startsWith('sk-proj-placeholder')) {
            console.warn('OpenAI Key invalid or missing, skipping AI enrichment.');
            return articles;
        }

        const enrichedPromises = targetArticles.map(async (article) => {
            try {
                const prompt = `Analizează știrea: "${article.title} - ${article.summary}". Explică într-o singură frază (max 25 cuvinte) impactul economic general pentru un investitor român (ex: inflație, dobânzi, curs valutar, putere de cumpărare). Răspunde direct, fără introduceri. Răspunde în română.`;

                const response = await fetch('https://api.openai.com/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${validatedKey}`
                    },
                    body: JSON.stringify({
                        model: OPENAI_MODEL,
                        messages: [
                            { role: "system", content: "Ești un analist financiar expert." },
                            { role: "user", content: prompt }
                        ],
                        max_tokens: 60,
                        temperature: 0.5
                    })
                });

                const data = await response.json();
                if (data.choices && data.choices.length > 0) {
                    const aiContent = data.choices[0].message.content.trim();
                    return {
                        ...article,
                        personalizedInsight: aiContent // Storing General Economic Impact here
                    };
                }
                return article;
            } catch (e) {
                console.warn(`AI Analysis failed for article: ${article.title}`, e);
                return article;
            }
        });

        const enrichedResults = await Promise.all(enrichedPromises);

        // combine enriched with any remaining (if > 5)
        return [...enrichedResults, ...articles.slice(5)];
    }

    private getFallbackNews(): NewsArticle[] {
        return [
            {
                id: 'fallback-1',
                title: 'BNR menține dobânda de referință la 7% pe an',
                summary: 'Consiliul de administrație al Băncii Naționale a României a decis menținerea ratei dobânzii de politică monetară la nivelul de 7,00 la sută pe an.',
                content: 'Decizia vine în contextul unei scăderi a ratei anuale a inflației, care a ajuns la 5,9% în ultima lună.',
                category: 'banking',
                impact: 'neutral',
                personalizedInsight: 'Dobânzile la credite și depozite vor rămâne probabil stabile în următoarea perioadă.',
                actionableAdvice: 'Este un moment bun pentru a bloca dobânzi la depozite pe termen lung.',
                source: 'BNR (Fallback)',
                publishedAt: new Date().toISOString(),
                readTime: 3,
                isBookmarked: false
            }
        ];
    }

    private personalizeNews(news: NewsArticle[]): NewsArticle[] {
        if (!this.userProfile) {
            return news.map(article => ({
                ...article,
                personalizedInsight: article.personalizedInsight || 'Informație generală de piață utilă pentru toți investitorii.',
                actionableAdvice: article.actionableAdvice || 'Urmărește evoluția pieței pentru a lua decizii informate.'
            }));
        }

        return news.map(article => ({
            ...article,
            personalizedInsight: this.generatePersonalizedInsight(article, this.userProfile!),
            actionableAdvice: this.generateActionableAdvice(article, this.userProfile!)
        }));
    }

    private generatePersonalizedInsight(article: NewsArticle, profile: UserProfile): string {
        return article.personalizedInsight || 'Acest eveniment poate influența obiectivele tale financiare.';
    }

    private generateActionableAdvice(article: NewsArticle, profile: UserProfile): string {
        return article.actionableAdvice || 'Consultă un specialist înainte de a lua decizii majore.';
    }
}
// MarketDataService removed (moved to separate file)
