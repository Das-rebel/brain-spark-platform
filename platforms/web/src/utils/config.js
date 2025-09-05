// Environment configuration and validation
const getEnvVar = (key, defaultValue) => {
    const value = import.meta.env[key] || defaultValue;
    if (!value && !defaultValue) {
        console.warn(`Environment variable ${key} is not set`);
    }
    return value || '';
};
const getBooleanEnvVar = (key, defaultValue = false) => {
    const value = import.meta.env[key];
    if (value === undefined)
        return defaultValue;
    return value === 'true' || value === '1';
};
const getNumberEnvVar = (key, defaultValue) => {
    const value = import.meta.env[key];
    if (value === undefined)
        return defaultValue;
    const parsed = parseInt(value, 10);
    return isNaN(parsed) ? defaultValue : parsed;
};
export const config = {
    supabase: {
        url: getEnvVar('VITE_SUPABASE_URL'),
        anonKey: getEnvVar('VITE_SUPABASE_ANON_KEY'),
        serviceRoleKey: getEnvVar('VITE_SUPABASE_SERVICE_ROLE_KEY'),
    },
    app: {
        name: getEnvVar('VITE_APP_NAME', 'Second Brain'),
        version: getEnvVar('VITE_APP_VERSION', '1.0.0'),
        description: getEnvVar('VITE_APP_DESCRIPTION', 'Your intelligent bookmark and knowledge management system'),
    },
    api: {
        baseUrl: getEnvVar('VITE_API_BASE_URL', 'http://localhost:3000/api'),
        timeout: getNumberEnvVar('VITE_API_TIMEOUT', 10000),
    },
    features: {
        threadDetection: getBooleanEnvVar('VITE_FEATURE_THREAD_DETECTION', true),
        autoTagging: getBooleanEnvVar('VITE_FEATURE_AUTO_TAGGING', true),
        bulkImport: getBooleanEnvVar('VITE_FEATURE_BULK_IMPORT', true),
        offlineMode: getBooleanEnvVar('VITE_FEATURE_OFFLINE_MODE', false),
        advancedSearch: getBooleanEnvVar('VITE_FEATURE_ADVANCED_SEARCH', true),
    },
    external: {
        googleAnalyticsId: getEnvVar('VITE_GOOGLE_ANALYTICS_ID'),
        sentryDsn: getEnvVar('VITE_SENTRY_DSN'),
    },
    auth: {
        googleClientId: getEnvVar('VITE_GOOGLE_CLIENT_ID'),
        githubClientId: getEnvVar('VITE_GITHUB_CLIENT_ID'),
    },
    upload: {
        maxFileSize: getNumberEnvVar('VITE_MAX_FILE_SIZE', 10485760), // 10MB
        allowedFileTypes: getEnvVar('VITE_ALLOWED_FILE_TYPES', 'image/jpeg,image/png,image/gif,image/webp').split(','),
    },
    rateLimit: {
        requestsPerMinute: getNumberEnvVar('VITE_RATE_LIMIT_REQUESTS_PER_MINUTE', 60),
    },
    cache: {
        ttl: getNumberEnvVar('VITE_CACHE_TTL', 300000), // 5 minutes
    },
    theme: {
        default: getEnvVar('VITE_DEFAULT_THEME', 'light'),
        persistence: getBooleanEnvVar('VITE_THEME_PERSISTENCE', true),
    },
    debug: {
        enabled: getBooleanEnvVar('VITE_DEBUG_MODE', false),
        logLevel: getEnvVar('VITE_LOG_LEVEL', 'info'),
    },
};
// Validation
const validateConfig = () => {
    const errors = [];
    if (!config.supabase.url) {
        errors.push('VITE_SUPABASE_URL is required');
    }
    if (!config.supabase.anonKey) {
        errors.push('VITE_SUPABASE_ANON_KEY is required');
    }
    if (config.upload.maxFileSize <= 0) {
        errors.push('VITE_MAX_FILE_SIZE must be greater than 0');
    }
    if (config.rateLimit.requestsPerMinute <= 0) {
        errors.push('VITE_RATE_LIMIT_REQUESTS_PER_MINUTE must be greater than 0');
    }
    if (errors.length > 0) {
        console.error('Configuration validation errors:', errors);
        throw new Error(`Invalid configuration: ${errors.join(', ')}`);
    }
};
// Validate configuration in development
if (import.meta.env.DEV) {
    try {
        validateConfig();
        console.warn('✅ Configuration validated successfully');
    }
    catch (error) {
        console.error('❌ Configuration validation failed:', error);
    }
}
export default config;
