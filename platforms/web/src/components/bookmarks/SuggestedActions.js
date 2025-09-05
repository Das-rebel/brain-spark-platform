import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - AI-Generated Suggested Actions */
/* Component for AI-generated actionable items related to bookmarks */
import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card/Card';
import { Button } from '../../ui/Button/Button';
import { Badge } from '../../ui/Badge/Badge';
const categoryColors = {
    learning: 'bg-blue-500',
    research: 'bg-green-500',
    organization: 'bg-purple-500',
    'follow-up': 'bg-orange-500'
};
const priorityColors = {
    high: 'border-red-500',
    medium: 'border-yellow-500',
    low: 'border-green-500'
};
export const SuggestedActions = ({ bookmarks, onActionTaken, onActionDismiss }) => {
    // Generate AI-powered suggestions based on bookmarks
    const suggestedActions = useMemo(() => {
        const actions = [];
        // Analyze unread bookmarks
        const unreadBookmarks = bookmarks.filter(b => b.status === 'unread');
        if (unreadBookmarks.length > 5) {
            actions.push({
                id: 'organize-unread',
                title: 'Organize Unread Bookmarks',
                description: `You have ${unreadBookmarks.length} unread bookmarks. Consider creating collections to organize them better.`,
                category: 'organization',
                priority: 'medium',
                estimatedTime: '10-15 minutes',
                relatedBookmarks: unreadBookmarks.slice(0, 5).map(b => b.id),
                icon: '📚'
            });
        }
        // Suggest reading based on tags
        const tagGroups = new Map();
        bookmarks.forEach(bookmark => {
            bookmark.tags.forEach(tag => {
                if (!tagGroups.has(tag)) {
                    tagGroups.set(tag, []);
                }
                tagGroups.get(tag).push(bookmark);
            });
        });
        // Find tags with multiple unread items
        for (const [tag, relatedBookmarks] of tagGroups) {
            const unreadInTag = relatedBookmarks.filter(b => b.status === 'unread');
            if (unreadInTag.length >= 3) {
                actions.push({
                    id: `learn-${tag}`,
                    title: `Deep Dive into ${tag}`,
                    description: `You have ${unreadInTag.length} unread bookmarks about ${tag}. Perfect time for a focused learning session!`,
                    category: 'learning',
                    priority: 'high',
                    estimatedTime: '30-45 minutes',
                    relatedBookmarks: unreadInTag.map(b => b.id),
                    icon: '🎯'
                });
            }
        }
        // Suggest follow-up actions based on reading status
        const readingBookmarks = bookmarks.filter(b => b.status === 'reading');
        if (readingBookmarks.length > 0) {
            actions.push({
                id: 'complete-reading',
                title: 'Complete In-Progress Readings',
                description: `You have ${readingBookmarks.length} bookmarks marked as "reading". Time to finish what you started!`,
                category: 'follow-up',
                priority: 'medium',
                estimatedTime: '20-30 minutes',
                relatedBookmarks: readingBookmarks.map(b => b.id),
                icon: '✅'
            });
        }
        // Suggest creating collections based on platforms
        const platformGroups = new Map();
        bookmarks.forEach(bookmark => {
            if (!platformGroups.has(bookmark.platform)) {
                platformGroups.set(bookmark.platform, []);
            }
            platformGroups.get(bookmark.platform).push(bookmark);
        });
        const uncollectedBookmarks = bookmarks.filter(b => !b.collection);
        if (uncollectedBookmarks.length > 10) {
            actions.push({
                id: 'create-collections',
                title: 'Create Smart Collections',
                description: `${uncollectedBookmarks.length} bookmarks aren't organized into collections. Let's create some smart collections!`,
                category: 'organization',
                priority: 'low',
                estimatedTime: '15-20 minutes',
                relatedBookmarks: uncollectedBookmarks.slice(0, 5).map(b => b.id),
                icon: '📁'
            });
        }
        // Research suggestions based on high-priority unread items
        const highPriorityUnread = bookmarks.filter(b => b.status === 'unread' && b.priority === 'high');
        if (highPriorityUnread.length > 0) {
            actions.push({
                id: 'priority-research',
                title: 'Priority Research Session',
                description: `${highPriorityUnread.length} high-priority bookmarks are waiting for your attention. Great for a focused research session.`,
                category: 'research',
                priority: 'high',
                estimatedTime: '45-60 minutes',
                relatedBookmarks: highPriorityUnread.map(b => b.id),
                icon: '🔬'
            });
        }
        return actions.slice(0, 4); // Limit to top 4 suggestions
    }, [bookmarks]);
    if (suggestedActions.length === 0) {
        return null;
    }
    return (_jsxs(Card, { variant: "glassmorphism", className: "brain-spark-hover", children: [_jsxs(CardHeader, { children: [_jsxs(CardTitle, { className: "flex items-center gap-2", children: ["\uD83E\uDD16 Smart Suggestions", _jsx(Badge, { variant: "actionable", size: "sm", children: "AI-Powered" })] }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Personalized actions based on your bookmark patterns" })] }), _jsxs(CardContent, { className: "space-y-4", children: [_jsx("div", { className: "grid gap-3", children: suggestedActions.map((action) => (_jsx(Card, { className: `border-l-4 ${priorityColors[action.priority]} transition-all duration-200 hover:shadow-md`, children: _jsx(CardContent, { className: "p-4", children: _jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { className: "flex items-start gap-3 flex-1", children: [_jsx("div", { className: `w-10 h-10 rounded-lg flex items-center justify-center text-white text-lg ${categoryColors[action.category]}`, children: action.icon }), _jsxs("div", { className: "space-y-2 flex-1", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("h4", { className: "font-semibold text-foreground", children: action.title }), _jsx("p", { className: "text-sm text-muted-foreground", children: action.description })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Badge, { variant: action.category === 'learning' ? 'default' : 'outline', size: "sm", children: action.category }), _jsxs(Badge, { variant: action.priority === 'high' ? 'destructive' : action.priority === 'medium' ? 'warning' : 'outline', size: "sm", children: [action.priority, " priority"] }), _jsxs(Badge, { variant: "outline", size: "sm", children: ["\u23F1\uFE0F ", action.estimatedTime] })] }), _jsxs("div", { className: "text-xs text-muted-foreground", children: ["Related to ", action.relatedBookmarks.length, " bookmark", action.relatedBookmarks.length !== 1 ? 's' : ''] })] })] }), _jsxs("div", { className: "flex items-center gap-2 ml-4", children: [_jsx(Button, { variant: "outline", size: "sm", onClick: () => onActionDismiss?.(action.id), children: "Dismiss" }), _jsx(Button, { className: "bg-actionable hover:bg-actionable/90", size: "sm", onClick: () => onActionTaken?.(action.id), children: "Take Action" })] })] }) }) }, action.id))) }), _jsx("div", { className: "text-center pt-2", children: _jsx(Button, { variant: "ghost", size: "sm", className: "text-muted-foreground", children: "\uD83D\uDD04 Refresh Suggestions" }) })] })] }));
};
