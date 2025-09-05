import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import { ProtectedRoute } from '../auth';
// Layout components
import DashboardLayout from '../layout/DashboardLayout';
import AuthLayout from '../layout/AuthLayout';
// Page components
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import BookmarksPage from '../pages/BookmarksPage';
import CollectionsPage from '../pages/CollectionsPage';
import SearchPage from '../pages/SearchPage';
import SettingsPage from '../pages/SettingsPage';
import AuthCallbackPage from '../pages/AuthCallbackPage';
import AIChatPage from '../pages/AIChatPage';
import LearningPathsPage from '../pages/LearningPathsPage';
import AITrainingPage from '../pages/AITrainingPage';
import AnalyticsPage from '../pages/AnalyticsPage';
import EnhancedBookmarksPage from '../pages/EnhancedBookmarksPage';
import SmartActionsPage from '../pages/SmartActionsPage';
import EnhancedSearchPage from '../pages/EnhancedSearchPage';
const AppRouter = () => {
    return (_jsx(Router, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/login", element: _jsx(ProtectedRoute, { requireAuth: false, children: _jsx(AuthLayout, { children: _jsx(LoginPage, {}) }) }) }), _jsx(Route, { path: "/auth/callback", element: _jsx(AuthLayout, { children: _jsx(AuthCallbackPage, {}) }) }), _jsx(Route, { path: "/dashboard", element: _jsx(ProtectedRoute, { children: _jsx(DashboardLayout, { children: _jsx(DashboardPage, {}) }) }) }), _jsx(Route, { path: "/bookmarks", element: _jsx(ProtectedRoute, { children: _jsx(DashboardLayout, { children: _jsx(BookmarksPage, {}) }) }) }), _jsx(Route, { path: "/bookmarks-enhanced", element: _jsx(ProtectedRoute, { children: _jsx(DashboardLayout, { children: _jsx(EnhancedBookmarksPage, {}) }) }) }), _jsx(Route, { path: "/collections", element: _jsx(ProtectedRoute, { children: _jsx(DashboardLayout, { children: _jsx(CollectionsPage, {}) }) }) }), _jsx(Route, { path: "/search", element: _jsx(ProtectedRoute, { children: _jsx(DashboardLayout, { children: _jsx(SearchPage, {}) }) }) }), _jsx(Route, { path: "/search-enhanced", element: _jsx(ProtectedRoute, { children: _jsx(DashboardLayout, { children: _jsx(EnhancedSearchPage, {}) }) }) }), _jsx(Route, { path: "/learning", element: _jsx(ProtectedRoute, { children: _jsx(DashboardLayout, { children: _jsx(LearningPathsPage, {}) }) }) }), _jsx(Route, { path: "/analytics", element: _jsx(ProtectedRoute, { children: _jsx(DashboardLayout, { children: _jsx(AnalyticsPage, {}) }) }) }), _jsx(Route, { path: "/chat", element: _jsx(ProtectedRoute, { children: _jsx(DashboardLayout, { children: _jsx(AIChatPage, {}) }) }) }), _jsx(Route, { path: "/ai-training", element: _jsx(ProtectedRoute, { children: _jsx(DashboardLayout, { children: _jsx(AITrainingPage, {}) }) }) }), _jsx(Route, { path: "/smart-actions", element: _jsx(ProtectedRoute, { children: _jsx(DashboardLayout, { children: _jsx(SmartActionsPage, {}) }) }) }), _jsx(Route, { path: "/settings", element: _jsx(ProtectedRoute, { children: _jsx(DashboardLayout, { children: _jsx(SettingsPage, {}) }) }) }), _jsx(Route, { path: "/", element: _jsx(Navigate, { to: "/dashboard", replace: true }) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/dashboard", replace: true }) })] }) }));
};
export default AppRouter;
