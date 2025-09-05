// Utility helper functions
import { VALIDATION } from '../constants';
/**
 * Format date to human-readable string
 */
export const formatDate = (date) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
};
/**
 * Format date to relative time (e.g., "2 hours ago")
 */
export const formatRelativeTime = (date) => {
    const now = new Date();
    const d = new Date(date);
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    if (diffMins < 1)
        return 'Just now';
    if (diffMins < 60)
        return `${diffMins} minute${diffMins === 1 ? '' : 's'} ago`;
    if (diffHours < 24)
        return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
    if (diffDays < 7)
        return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
    return formatDate(date);
};
/**
 * Validate URL format
 */
export const isValidUrl = (url) => {
    return VALIDATION.URL_REGEX.test(url);
};
/**
 * Validate email format
 */
export const isValidEmail = (email) => {
    return VALIDATION.EMAIL_REGEX.test(email);
};
/**
 * Extract domain from URL
 */
export const extractDomain = (url) => {
    try {
        const domain = new URL(url).hostname;
        return domain.replace(/^www\./, '');
    }
    catch {
        return '';
    }
};
/**
 * Generate a random color for tags
 */
export const generateTagColor = () => {
    const colors = ['sage', 'blush', 'terracotta', 'cream', 'ink'];
    return colors[Math.floor(Math.random() * colors.length)];
};
/**
 * Truncate text to specified length
 */
export const truncateText = (text, maxLength) => {
    if (text.length <= maxLength)
        return text;
    return `${text.slice(0, maxLength).trim()}...`;
};
/**
 * Debounce function calls
 */
export const debounce = (func, wait) => {
    let timeout;
    return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), wait);
    };
};
/**
 * Throttle function calls
 */
export const throttle = (func, limit) => {
    let inThrottle;
    return (...args) => {
        if (!inThrottle) {
            func(...args);
            inThrottle = true;
            setTimeout(() => (inThrottle = false), limit);
        }
    };
};
/**
 * Copy text to clipboard
 */
export const copyToClipboard = async (text) => {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    }
    catch {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
            document.execCommand('copy');
            document.body.removeChild(textArea);
            return true;
        }
        catch {
            document.body.removeChild(textArea);
            return false;
        }
    }
};
/**
 * Generate unique ID
 */
export const generateId = () => {
    return Math.random().toString(36).substr(2, 9);
};
/**
 * Deep clone object
 */
export const deepClone = (obj) => {
    return JSON.parse(JSON.stringify(obj));
};
/**
 * Check if object is empty
 */
export const isEmpty = (obj) => {
    if (obj == null)
        return true;
    if (Array.isArray(obj) || typeof obj === 'string')
        return obj.length === 0;
    return Object.keys(obj).length === 0;
};
/**
 * Convert bytes to human readable format
 */
export const formatFileSize = (bytes) => {
    if (bytes === 0)
        return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};
