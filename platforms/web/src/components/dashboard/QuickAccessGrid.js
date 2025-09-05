import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Card, CardContent } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
const defaultItems = [
    {
        id: 'capture',
        title: 'Quick Capture',
        description: 'Save bookmarks instantly',
        icon: (_jsx("svg", { className: "w-6 h-6", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 4v16m8-8H4" }) })),
        href: '/capture',
        color: 'actionable',
        shortcut: 'Ctrl+B'
    },
    {
        id: 'learning',
        title: 'Learning Paths',
        description: 'Create and manage paths',
        icon: (_jsx("svg", { className: "w-6 h-6", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" }) })),
        href: '/learning',
        color: 'primary'
    },
    {
        id: 'collections',
        title: 'Collections',
        description: 'Organize your knowledge',
        icon: (_jsx("svg", { className: "w-6 h-6", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M19 11H5m14-7l2 2m0 0l2 2m-2-2v6a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2z" }) })),
        href: '/collections',
        color: 'secondary'
    },
    {
        id: 'search',
        title: 'Smart Search',
        description: 'Find anything instantly',
        icon: (_jsx("svg", { className: "w-6 h-6", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" }) })),
        href: '/search',
        color: 'navy'
    },
    {
        id: 'analytics',
        title: 'Analytics',
        description: 'Track your progress',
        icon: (_jsx("svg", { className: "w-6 h-6", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" }) })),
        href: '/analytics',
        color: 'sage'
    },
    {
        id: 'chat',
        title: 'AI Assistant',
        description: 'Get help and insights',
        icon: (_jsx("svg", { className: "w-6 h-6", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" }) })),
        href: '/chat',
        color: 'actionable'
    }
];
export const QuickAccessGrid = ({ items = defaultItems, onItemClick }) => {
    const getColorClasses = (color) => {
        const colorMap = {
            primary: 'border-primary/20 bg-primary/5 text-primary hover:bg-primary/10',
            secondary: 'border-secondary/20 bg-secondary/5 text-secondary hover:bg-secondary/10',
            navy: 'border-navy-default/20 bg-navy-default/5 text-navy-default hover:bg-navy-default/10',
            sage: 'border-sage-default/20 bg-sage-default/5 text-sage-default hover:bg-sage-default/10',
            actionable: 'border-actionable-default/20 bg-actionable-default/5 text-actionable-default hover:bg-actionable-default/10'
        };
        return colorMap[color];
    };
    const handleItemClick = (item) => {
        onItemClick?.(item);
        // Navigate to the item's href
        window.location.href = item.href;
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h2", { className: "text-xl font-semibold text-foreground", children: "Quick Access" }), _jsx("span", { className: "text-sm text-muted-foreground", children: "Navigate faster" })] }), _jsx("div", { className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4", children: items.map((item) => (_jsx(Card, { variant: "glassmorphism", interactive: true, className: `transition-all duration-300 hover:scale-105 ${getColorClasses(item.color)}`, onClick: () => handleItemClick(item), children: _jsxs(CardContent, { className: "p-4 text-center space-y-3", children: [_jsx("div", { className: "mx-auto w-12 h-12 rounded-xl bg-gradient-to-br from-current/10 to-current/20 flex items-center justify-center", children: item.icon }), _jsxs("div", { className: "space-y-1", children: [_jsx("h3", { className: "font-semibold text-sm", children: item.title }), _jsx("p", { className: "text-xs text-muted-foreground leading-tight", children: item.description })] }), item.shortcut && (_jsx("div", { className: "text-xs bg-current/10 text-current px-2 py-1 rounded-md font-mono", children: item.shortcut })), _jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-transparent via-current/5 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 rounded-xl" })] }) }, item.id))) }), _jsxs("div", { className: "flex items-center justify-center space-x-4 pt-4", children: [_jsxs(Button, { variant: "outline", size: "sm", className: "glassmorphism-light", children: [_jsx("svg", { className: "w-4 h-4 mr-2", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 6v6m0 0v6m0-6h6m-6 0H6" }) }), "Customize Grid"] }), _jsx(Button, { variant: "ghost", size: "sm", className: "text-muted-foreground hover:text-foreground", children: "View All Shortcuts" })] })] }));
};
export default QuickAccessGrid;
