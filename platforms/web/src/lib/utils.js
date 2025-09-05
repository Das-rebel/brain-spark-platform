import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
export function cn(...inputs) {
    return twMerge(clsx(inputs));
}
export function formatDate(date) {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}
export function formatRelativeTime(date) {
    const now = new Date();
    const target = new Date(date);
    const diffInHours = Math.floor((now.getTime() - target.getTime()) / (1000 * 60 * 60));
    if (diffInHours < 1) {
        return 'Just now';
    }
    else if (diffInHours < 24) {
        return `${diffInHours}h ago`;
    }
    else if (diffInHours < 24 * 7) {
        const days = Math.floor(diffInHours / 24);
        return `${days}d ago`;
    }
    else {
        return formatDate(date);
    }
}
export function extractDomain(url) {
    try {
        const domain = new URL(url).hostname;
        return domain.replace(/^www\./, '');
    }
    catch {
        return url;
    }
}
export function truncateText(text, maxLength) {
    if (text.length <= maxLength)
        return text;
    return text.slice(0, maxLength).trim() + '...';
}
export function generateAvatarUrl(name, size = 40) {
    const encoded = encodeURIComponent(name);
    return `https://ui-avatars.com/api/?name=${encoded}&background=739471&color=fff&size=${size}`;
}
