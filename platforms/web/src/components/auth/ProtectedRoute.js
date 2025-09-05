import { jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';
const ProtectedRoute = ({ children, requireAuth = true, redirectTo = '/login', roles = [], }) => {
    const { user, isAuthenticated, isLoading } = useAuth();
    const location = useLocation();
    if (isLoading) {
        return (_jsx("div", { className: "min-h-screen flex items-center justify-center bg-cream-50", children: _jsx(LoadingSpinner, { size: "lg" }) }));
    }
    // Check authentication requirement
    if (requireAuth && !isAuthenticated) {
        return (_jsx(Navigate, { to: redirectTo, state: { from: location.pathname }, replace: true }));
    }
    // Check role requirements (future implementation)
    if (roles.length > 0 && user) {
        // For now, allow all authenticated users
        // In future: check user.roles against required roles
    }
    // Redirect authenticated users away from public routes
    if (!requireAuth && isAuthenticated) {
        const from = location.state?.from || '/dashboard';
        return _jsx(Navigate, { to: from, replace: true });
    }
    return _jsx(_Fragment, { children: children });
};
export default ProtectedRoute;
