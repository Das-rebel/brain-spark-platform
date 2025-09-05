// Production environment configuration
export const environment = {
    production: true,
    name: 'production',
    // Supabase Configuration
    supabase: {
        url: process.env.VITE_SUPABASE_URL || '',
        anonKey: process.env.VITE_SUPABASE_ANON_KEY || '',
        serviceRoleKey: process.env.VITE_SUPABASE_SERVICE_ROLE_KEY,
    },
    // AI Configuration
    ai: {
        providers: {
            openai: {
                apiKey: process.env.VITE_OPENAI_API_KEY,
                baseURL: 'https://api.openai.com/v1',
                models: {
                    gpt4: 'gpt-4',
                    gpt4Turbo: 'gpt-4-turbo-preview',
                    gpt3Turbo: 'gpt-3.5-turbo'
                }
            },
            anthropic: {
                apiKey: process.env.VITE_ANTHROPIC_API_KEY,
                baseURL: 'https://api.anthropic.com',
                models: {
                    claude3Sonnet: 'claude-3-sonnet-20240229',
                    claude3Haiku: 'claude-3-haiku-20240307'
                }
            },
            groq: {
                apiKey: process.env.VITE_GROQ_API_KEY,
                baseURL: 'https://api.groq.com/openai/v1',
                models: {
                    llama270b: 'llama2-70b-4096',
                    mixtral8x7b: 'mixtral-8x7b-32768'
                }
            }
        },
        defaultProvider: 'anthropic',
        maxTokens: 2000, // Lower for production cost optimization
        temperature: 0.3 // Lower temperature for more consistent responses
    },
    // Analytics Configuration
    analytics: {
        enabled: true,
        trackingId: process.env.VITE_ANALYTICS_TRACKING_ID || '',
        debug: false
    },
    // Feature Flags
    features: {
        aiTraining: true,
        analytics: true,
        bookmarks: true,
        collections: true,
        search: true,
        notifications: true,
        offlineMode: true
    },
    // Performance Configuration
    performance: {
        enableServiceWorker: true,
        enableAnalytics: true,
        enableErrorReporting: true,
        logLevel: 'warn'
    },
    // API Configuration
    api: {
        baseURL: process.env.VITE_API_BASE_URL || '/api',
        timeout: 15000,
        retries: 2
    },
    // OAuth Configuration
    oauth: {
        google: {
            clientId: process.env.VITE_GOOGLE_CLIENT_ID || '',
            redirectUri: process.env.VITE_GOOGLE_REDIRECT_URI || ''
        },
        github: {
            clientId: process.env.VITE_GITHUB_CLIENT_ID || '',
            redirectUri: process.env.VITE_GITHUB_REDIRECT_URI || ''
        }
    },
    // Database Configuration
    database: {
        enableOffline: true,
        syncInterval: 60000, // 1 minute
        maxRetries: 5
    },
    // Security Configuration
    security: {
        enableCSP: true,
        enableHSTS: true,
        enableCORS: false
    }
};
