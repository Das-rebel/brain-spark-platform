import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useBookmarks } from '../../contexts/BookmarkContext';
import { Card, CardContent, CardHeader, CardTitle, Badge, Button } from '../ui';
const DashboardPage = () => {
    const { user } = useAuth();
    const { state: bookmarkState } = useBookmarks();
    const stats = [
        {
            name: 'Total Bookmarks',
            value: bookmarkState.bookmarks.length,
            icon: (_jsx("svg", { className: "w-6 h-6", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" }) })),
            color: 'bg-sage-500',
            href: '/bookmarks'
        },
        {
            name: 'Collections',
            value: bookmarkState.collections.length,
            icon: (_jsx("svg", { className: "w-6 h-6", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" }) })),
            color: 'bg-blush-500',
            href: '/collections'
        },
        {
            name: 'Thread Bookmarks',
            value: bookmarkState.bookmarks.filter(b => b.is_thread).length,
            icon: (_jsx("svg", { className: "w-6 h-6", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" }) })),
            color: 'bg-terracotta-500',
            href: '/bookmarks?filter=threads'
        },
        {
            name: 'This Week',
            value: bookmarkState.bookmarks.filter(b => {
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return new Date(b.created_at) > weekAgo;
            }).length,
            icon: (_jsx("svg", { className: "w-6 h-6", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" }) })),
            color: 'bg-ink-600',
            href: '/bookmarks?filter=recent'
        }
    ];
    const recentBookmarks = bookmarkState.bookmarks
        .slice(0, 5)
        .map(bookmark => ({
        ...bookmark,
        domain: new URL(bookmark.url).hostname
    }));
    return (_jsxs("div", { className: "space-y-8", children: [_jsx(Card, { children: _jsx(CardContent, { className: "p-6", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsxs("h1", { className: "heading-serif text-3xl text-ink-900 mb-2", children: ["Welcome back, ", user?.user_metadata?.full_name?.split(' ')[0] || 'there', "!"] }), _jsx("p", { className: "text-ink-600", children: "Here's what's happening with your Second Brain today." })] }), _jsx("div", { className: "hidden sm:block", children: _jsx(Link, { to: "/bookmarks", children: _jsxs(Button, { size: "lg", children: [_jsx("svg", { className: "w-5 h-5 mr-2", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 6v6m0 0v6m0-6h6m-6 0H6" }) }), "Add Bookmark"] }) }) })] }) }) }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6", children: stats.map((stat) => (_jsx(Card, { className: "hover:shadow-lg transition-shadow duration-200 group", children: _jsx(CardContent, { className: "p-6", children: _jsxs(Link, { to: stat.href, className: "flex items-center", children: [_jsx("div", { className: `${stat.color} p-3 rounded-lg text-white group-hover:scale-110 transition-transform duration-200`, children: stat.icon }), _jsxs("div", { className: "ml-4", children: [_jsx("p", { className: "text-sm font-medium text-ink-600", children: stat.name }), _jsx("p", { className: "text-2xl font-bold text-ink-900", children: stat.value })] })] }) }) }, stat.name))) }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-8", children: [_jsxs(Card, { children: [_jsx(CardHeader, { children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsx(CardTitle, { className: "heading-serif text-xl text-ink-900", children: "Recent Bookmarks" }), _jsx(Link, { to: "/bookmarks", className: "text-sage-600 hover:text-sage-800 text-sm font-medium", children: "View all \u2192" })] }) }), _jsx(CardContent, { children: _jsx("div", { className: "space-y-4", children: recentBookmarks.length === 0 ? (_jsxs("div", { className: "text-center py-8", children: [_jsx("svg", { className: "w-12 h-12 text-ink-300 mx-auto mb-4", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" }) }), _jsx("p", { className: "text-ink-600 mb-4", children: "No bookmarks yet" }), _jsx(Link, { to: "/bookmarks", children: _jsx(Button, { children: "Add your first bookmark" }) })] })) : (recentBookmarks.map((bookmark) => (_jsxs("div", { className: "flex items-start space-x-3 p-3 hover:bg-cream-50 rounded-md transition-colors", children: [_jsx("div", { className: "flex-shrink-0", children: _jsx("div", { className: "w-8 h-8 bg-sage-100 rounded-full flex items-center justify-center", children: _jsx("svg", { className: "w-4 h-4 text-sage-600", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" }) }) }) }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("p", { className: "text-sm font-medium text-ink-900 truncate", children: bookmark.title }), _jsx("p", { className: "text-xs text-ink-500 truncate", children: bookmark.domain }), bookmark.tags.length > 0 && (_jsxs("div", { className: "mt-1 flex flex-wrap gap-1", children: [bookmark.tags.slice(0, 2).map(tag => (_jsx(Badge, { variant: "default", size: "sm", children: tag }, tag))), bookmark.tags.length > 2 && (_jsxs("span", { className: "text-xs text-ink-500", children: ["+", bookmark.tags.length - 2, " more"] }))] }))] })] }, bookmark.id)))) }) })] }), _jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { className: "heading-serif text-xl text-ink-900", children: "Quick Actions" }) }), _jsx(CardContent, { children: _jsxs("div", { className: "space-y-4", children: [_jsxs(Link, { to: "/bookmarks", className: "flex items-center p-3 hover:bg-cream-50 rounded-md transition-colors group", children: [_jsx("div", { className: "bg-sage-100 p-2 rounded-lg group-hover:bg-sage-200 transition-colors", children: _jsx("svg", { className: "w-5 h-5 text-sage-600", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 6v6m0 0v6m0-6h6m-6 0H6" }) }) }), _jsxs("div", { className: "ml-3", children: [_jsx("p", { className: "text-sm font-medium text-ink-900", children: "Add Bookmark" }), _jsx("p", { className: "text-xs text-ink-500", children: "Save a new link to your collection" })] })] }), _jsxs(Link, { to: "/collections", className: "flex items-center p-3 hover:bg-cream-50 rounded-md transition-colors group", children: [_jsx("div", { className: "bg-blush-100 p-2 rounded-lg group-hover:bg-blush-200 transition-colors", children: _jsx("svg", { className: "w-5 h-5 text-blush-600", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" }) }) }), _jsxs("div", { className: "ml-3", children: [_jsx("p", { className: "text-sm font-medium text-ink-900", children: "Create Collection" }), _jsx("p", { className: "text-xs text-ink-500", children: "Organize bookmarks into themes" })] })] }), _jsxs(Link, { to: "/search", className: "flex items-center p-3 hover:bg-cream-50 rounded-md transition-colors group", children: [_jsx("div", { className: "bg-terracotta-100 p-2 rounded-lg group-hover:bg-terracotta-200 transition-colors", children: _jsx("svg", { className: "w-5 h-5 text-terracotta-600", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" }) }) }), _jsxs("div", { className: "ml-3", children: [_jsx("p", { className: "text-sm font-medium text-ink-900", children: "Search Everything" }), _jsx("p", { className: "text-xs text-ink-500", children: "Find bookmarks across your brain" })] })] })] }) })] })] })] }));
};
export default DashboardPage;
