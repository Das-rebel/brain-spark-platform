import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Card, CardContent } from '../ui/Card/Card';
import { Badge } from '../ui/Badge/Badge';
const platformIcons = {
    web: '🌐',
    article: '📄',
    video: '🎥',
    podcast: '🎧',
    book: '📚',
    tool: '🛠️'
};
const platformColors = {
    web: 'bg-blue-100 text-blue-800',
    article: 'bg-green-100 text-green-800',
    video: 'bg-purple-100 text-purple-800',
    podcast: 'bg-orange-100 text-orange-800',
    book: 'bg-red-100 text-red-800',
    tool: 'bg-gray-100 text-gray-800'
};
export const RecentBookmarks = ({ bookmarks }) => {
    if (bookmarks.length === 0) {
        return (_jsxs("div", { className: "text-center py-8", children: [_jsx("div", { className: "text-4xl mb-4", children: "\uD83D\uDD16" }), _jsx("h3", { className: "text-lg font-semibold text-foreground mb-2", children: "No Recent Bookmarks" }), _jsx("p", { className: "text-muted-foreground", children: "Start saving interesting content to see it here." })] }));
    }
    return (_jsx("div", { className: "space-y-3", children: bookmarks.map((bookmark) => (_jsx(Card, { className: "glassmorphism-light hover:glassmorphism transition-all duration-300", children: _jsx(CardContent, { className: "p-3", children: _jsxs("div", { className: "flex items-start space-x-3", children: [_jsx("div", { className: `w-8 h-8 rounded-lg flex items-center justify-center text-sm ${platformColors[bookmark.platform]}`, children: platformIcons[bookmark.platform] }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("h4", { className: "font-medium text-foreground text-sm truncate", title: bookmark.title, children: bookmark.title }), _jsx("p", { className: "text-xs text-muted-foreground truncate", title: bookmark.url, children: bookmark.url }), bookmark.aiSummary && (_jsx("p", { className: "text-xs text-muted-foreground mt-1 line-clamp-2", children: bookmark.aiSummary })), _jsxs("div", { className: "flex items-center space-x-2 mt-2", children: [_jsx(Badge, { variant: "outline", size: "sm", className: "text-xs", children: bookmark.category }), _jsx("span", { className: "text-xs text-muted-foreground", children: new Date(bookmark.dateAdded).toLocaleDateString() })] })] })] }) }) }, bookmark.id))) }));
};
