import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthService } from '../../services/auth';
import { Spinner } from '../ui';
const AuthCallbackPage = () => {
    const navigate = useNavigate();
    useEffect(() => {
        const handleAuthCallback = async () => {
            try {
                const { user, error } = await AuthService.handleOAuthCallback();
                if (error) {
                    console.error('Auth callback error:', error);
                    navigate('/login?error=auth_failed');
                    return;
                }
                if (user) {
                    navigate('/dashboard');
                }
                else {
                    navigate('/login');
                }
            }
            catch (error) {
                console.error('Unexpected error in auth callback:', error);
                navigate('/login?error=unexpected');
            }
        };
        handleAuthCallback();
    }, [navigate]);
    return (_jsx("div", { className: "flex items-center justify-center min-h-screen", children: _jsxs("div", { className: "flex items-center space-x-3", children: [_jsx(Spinner, { size: "lg" }), _jsx("span", { className: "text-ink-600", children: "Completing sign in..." })] }) }));
};
export default AuthCallbackPage;
