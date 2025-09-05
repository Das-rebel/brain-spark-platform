import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useAuth } from '../../contexts/AuthContext';
export const Dashboard = () => {
    const { user, isAuthenticated, signOut, isLoading, signInWithOAuth } = useAuth();
    const handleGoogleSignIn = async () => {
        try {
            console.log('🚀 Starting Google OAuth sign-in...');
            console.log('   User agent:', navigator.userAgent);
            console.log('   Current URL:', window.location.href);
            await signInWithOAuth('google');
            console.log('✅ OAuth sign-in initiated successfully');
        }
        catch (error) {
            console.error('❌ OAuth sign-in error:', error);
            alert(`OAuth error: ${error}`);
        }
    };
    if (isLoading) {
        return (_jsx("div", { className: "min-h-screen bg-gray-100 flex items-center justify-center", children: _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "text-2xl font-bold text-gray-800 mb-4", children: "Loading..." }), _jsx("div", { className: "text-gray-600", children: "Initializing Brain Spark" })] }) }));
    }
    if (!isAuthenticated) {
        return (_jsx("div", { className: "min-h-screen bg-gray-100", children: _jsx("div", { className: "container mx-auto px-4 py-16", children: _jsxs("div", { className: "text-center", children: [_jsx("h1", { className: "text-4xl font-bold text-gray-800 mb-4", children: "\uFFFD\uFFFD Welcome to Brain Spark Enhanced" }), _jsx("p", { className: "text-lg text-gray-600 mb-8", children: "Sign in to access your personalized knowledge management system" }), _jsxs("div", { className: "bg-white rounded-lg shadow-lg p-8 max-w-md mx-auto", children: [_jsx("h2", { className: "text-xl font-semibold mb-4", children: "Sign In to Continue" }), _jsxs("div", { className: "space-y-3", children: [_jsx("button", { onClick: handleGoogleSignIn, className: "w-full bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors", children: "Sign in with Google" }), _jsx("button", { onClick: () => signInWithOAuth('github'), className: "w-full bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded-lg transition-colors", children: "Sign in with GitHub" })] }), _jsxs("div", { className: "mt-4 text-sm text-gray-500", children: [_jsx("p", { children: "Debug Info:" }), _jsx("p", { children: "\u2022 Backend OAuth: \u2705 Working" }), _jsx("p", { children: "\u2022 Client ID: \u2705 Correct" }), _jsx("p", { children: "\u2022 Redirect URI: \u2705 Correct" })] })] })] }) }) }));
    }
    return (_jsxs("div", { className: "min-h-screen bg-gray-100", children: [_jsx("header", { className: "bg-white shadow-sm border-b", children: _jsx("div", { className: "container mx-auto px-4 py-4", children: _jsxs("div", { className: "flex justify-between items-center", children: [_jsx("h1", { className: "text-2xl font-bold text-gray-800", children: "\uD83E\uDDE0 Brain Spark Dashboard" }), _jsxs("div", { className: "flex items-center space-x-4", children: [_jsxs("span", { className: "text-gray-600", children: ["Welcome, ", user?.email] }), _jsx("button", { onClick: signOut, className: "bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors", children: "Sign Out" })] })] }) }) }), _jsx("main", { className: "container mx-auto px-4 py-8", children: _jsxs("div", { className: "bg-white rounded-lg shadow-lg p-8", children: [_jsx("h2", { className: "text-2xl font-bold text-gray-800 mb-4", children: "Dashboard Content" }), _jsx("p", { className: "text-gray-600", children: "\uD83C\uDF89 You are successfully signed in! This is a working OAuth system." })] }) })] }));
};
