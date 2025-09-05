// Application constants and configuration
export const APP_CONFIG = {
    name: 'Second Brain',
    version: '1.0.0',
    description: 'Your intelligent bookmark and knowledge management system',
    author: 'Second Brain Team',
};
export const API_ENDPOINTS = {
    AUTH: {
        LOGIN: '/auth/login',
        LOGOUT: '/auth/logout',
        REGISTER: '/auth/register',
        REFRESH: '/auth/refresh',
        PROFILE: '/auth/profile',
    },
    BOOKMARKS: {
        LIST: '/bookmarks',
        CREATE: '/bookmarks',
        UPDATE: '/bookmarks/:id',
        DELETE: '/bookmarks/:id',
        SEARCH: '/bookmarks/search',
        BULK_IMPORT: '/bookmarks/import',
    },
    THREADS: {
        LIST: '/threads',
        CREATE: '/threads',
        UPDATE: '/threads/:id',
        DELETE: '/threads/:id',
    },
    TAGS: {
        LIST: '/tags',
        POPULAR: '/tags/popular',
        AUTOCOMPLETE: '/tags/autocomplete',
    },
    COLLECTIONS: {
        LIST: '/collections',
        CREATE: '/collections',
        UPDATE: '/collections/:id',
        DELETE: '/collections/:id',
    },
};
export const PAGINATION = {
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
    DEFAULT_PAGE: 1,
};
export const VALIDATION = {
    URL_REGEX: /^https?:\/\/.+/,
    EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    MIN_PASSWORD_LENGTH: 8,
    MAX_TAG_LENGTH: 50,
    MAX_TITLE_LENGTH: 200,
    MAX_DESCRIPTION_LENGTH: 1000,
};
export const STORAGE_KEYS = {
    AUTH_TOKEN: 'sb_auth_token',
    REFRESH_TOKEN: 'sb_refresh_token',
    USER_PREFERENCES: 'sb_user_preferences',
    THEME: 'sb_theme',
    SIDEBAR_COLLAPSED: 'sb_sidebar_collapsed',
};
export const ROUTES = {
    HOME: '/',
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    DASHBOARD: '/dashboard',
    BOOKMARKS: '/bookmarks',
    THREADS: '/threads',
    COLLECTIONS: '/collections',
    SEARCH: '/search',
    SETTINGS: '/settings',
    PROFILE: '/profile',
};
export const THEME_COLORS = {
    PRIMARY: 'sage',
    SECONDARY: 'cream',
    ACCENT: 'blush',
    NEUTRAL: 'ink',
    WARNING: 'terracotta',
};
export const BOOKMARK_VIEWS = ['grid', 'list', 'masonry'];
export const SORT_OPTIONS = ['newest', 'oldest', 'alphabetical', 'most_used'];
export const DEFAULT_PREFERENCES = {
    theme: 'light',
    bookmarkView: 'grid',
    sortOrder: 'newest',
    itemsPerPage: PAGINATION.DEFAULT_LIMIT,
    showDescriptions: true,
    showThumbnails: true,
    autoSaveBookmarks: true,
};
