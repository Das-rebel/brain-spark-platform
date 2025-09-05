// Development environment configuration
export const environment = {
    production: false,
    name: 'development',
    // Supabase Configuration
    supabase: {
        url: process.env.VITE_SUPABASE_URL || 'your-dev-supabase-url',
        anonKey: process.env.VITE_SUPABASE_ANON_KEY || 'your-dev-anon-key',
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
        maxTokens: 4000,
        temperature: 0.7
    },
    // Analytics Configuration
    analytics: {
        enabled: false,
        trackingId: 'dev-tracking-id',
        debug: true
    },
    // Feature Flags
    features: {
        aiTraining: true,
        analytics: true,
        bookmarks: true,
        collections: true,
        search: true,
        notifications: false,
        offlineMode: false
    },
    // Performance Configuration
    performance: {
        enableServiceWorker: false,
        enableAnalytics: false,
        enableErrorReporting: false,
        logLevel: 'debug'
    },
    // API Configuration
    api: {
        baseURL: 'http://localhost:3000/api',
        timeout: 30000,
        retries: 3
    },
    // OAuth Configuration
    oauth: {
        google: {
            clientId: process.env.VITE_GOOGLE_CLIENT_ID,
            redirectUri: 'http://localhost:3000/auth/callback/google'
        },
        github: {
            clientId: process.env.VITE_GITHUB_CLIENT_ID,
            redirectUri: 'http://localhost:3000/auth/callback/github'
        }
    },
    // Database Configuration
    database: {
        enableOffline: false,
        syncInterval: 30000, // 30 seconds
        maxRetries: 3
    },
    // Security Configuration
    security: {
        enableCSP: false,
        enableHSTS: false,
        enableCORS: true
    }
};
