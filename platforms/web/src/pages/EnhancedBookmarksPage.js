import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { EnhancedBookmarkManager } from '../components/bookmarks/EnhancedBookmarkManager';
import DashboardLayout from '../components/layout/DashboardLayout';
const EnhancedBookmarksPage = () => {
    return (_jsx(DashboardLayout, { children: _jsx("div", { className: "container mx-auto px-4 py-8", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsxs("div", { className: "mb-8", children: [_jsx("h1", { className: "text-3xl font-bold text-gray-900 mb-2", children: "Enhanced Bookmark Manager" }), _jsx("p", { className: "text-gray-600", children: "Advanced bookmark management with import/export, duplicate detection, and bulk operations" })] }), _jsx(EnhancedBookmarkManager, {})] }) }) }));
};
export default EnhancedBookmarksPage;
