import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - Backend API Integration */
import { useState, useEffect, createContext, useContext } from 'react';
import { cn } from '../../lib/utils';
const defaultConfig = {
    baseUrl: process.env.REACT_APP_API_URL || 'http://localhost:3001/api',
    timeout: 10000,
    retryAttempts: 3,
    endpoints: {
        auth: '/auth',
        bookmarks: '/bookmarks',
        learningPaths: '/learning-paths',
        analytics: '/analytics',
        sync: '/sync'
    }
};
const BackendContext = createContext(null);
export const useBackend = () => {
    const context = useContext(BackendContext);
    if (!context) {
        throw new Error('useBackend must be used within BackendProvider');
    }
    return context;
};
export const BackendProvider = ({ children, config: initialConfig }) => {
    const [config, setConfig] = useState({ ...defaultConfig, ...initialConfig });
    const [isConnected, setIsConnected] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState('disconnected');
    const [lastPing, setLastPing] = useState(null);
    // Test connection on mount and periodically
    useEffect(() => {
        testConnection();
        const interval = setInterval(() => {
            testConnection();
        }, 30000); // Check every 30 seconds
        return () => clearInterval(interval);
    }, [config.baseUrl]);
    const makeRequest = async (request, retryCount = 0) => {
        const { endpoint, method, data, params, headers = {} } = request;
        try {
            const url = new URL(`${config.baseUrl}${endpoint}`);
            // Add query parameters
            if (params) {
                Object.entries(params).forEach(([key, value]) => {
                    url.searchParams.append(key, value);
                });
            }
            const requestHeaders = {
                'Content-Type': 'application/json',
                ...headers
            };
            // Add API key if available
            if (config.apiKey) {
                requestHeaders['Authorization'] = `Bearer ${config.apiKey}`;
            }
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), config.timeout);
            const response = await fetch(url.toString(), {
                method,
                headers: requestHeaders,
                body: data ? JSON.stringify(data) : undefined,
                signal: controller.signal
            });
            clearTimeout(timeoutId);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            const responseData = await response.json();
            return responseData;
        }
        catch (error) {
            console.error(`API request failed:`, error);
            // Retry logic
            if (retryCount < config.retryAttempts && !error.name?.includes('Abort')) {
                console.log(`Retrying request (${retryCount + 1}/${config.retryAttempts})...`);
                await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1))); // Exponential backoff
                return makeRequest(request, retryCount + 1);
            }
            throw error;
        }
    };
    const apiCall = async (request) => {
        try {
            const data = await makeRequest(request);
            return {
                success: true,
                data,
                message: 'Request successful'
            };
        }
        catch (error) {
            return {
                success: false,
                error: error.message || 'Unknown error occurred',
                message: 'Request failed'
            };
        }
    };
    const testConnection = async () => {
        setConnectionStatus('connecting');
        try {
            const startTime = Date.now();
            // Try to ping a health endpoint
            const response = await makeRequest({
                endpoint: '/health',
                method: 'GET'
            });
            const ping = Date.now() - startTime;
            setLastPing(ping);
            setIsConnected(true);
            setConnectionStatus('connected');
            console.log(`✅ Backend connected (${ping}ms)`);
            return true;
        }
        catch (error) {
            console.error('❌ Backend connection failed:', error);
            setIsConnected(false);
            setConnectionStatus('error');
            setLastPing(null);
            return false;
        }
    };
    const getConnectionHealth = async () => {
        try {
            const response = await apiCall({
                endpoint: '/health/detailed',
                method: 'GET'
            });
            return response.data || {
                status: 'unknown',
                timestamp: new Date().toISOString(),
                services: {},
                performance: {}
            };
        }
        catch (error) {
            return {
                status: 'error',
                error: error,
                timestamp: new Date().toISOString()
            };
        }
    };
    const updateConfig = (newConfig) => {
        setConfig(prev => ({ ...prev, ...newConfig }));
    };
    const contextValue = {
        config,
        isConnected,
        connectionStatus,
        lastPing,
        apiCall,
        testConnection,
        updateConfig,
        getConnectionHealth
    };
    return (_jsx(BackendContext.Provider, { value: contextValue, children: children }));
};
export const BackendStatus = ({ className, showDetails = false }) => {
    const { config, isConnected, connectionStatus, lastPing, testConnection, getConnectionHealth } = useBackend();
    const [healthData, setHealthData] = useState(null);
    const [showHealthDetails, setShowHealthDetails] = useState(false);
    useEffect(() => {
        if (showDetails) {
            getConnectionHealth().then(setHealthData);
        }
    }, [showDetails, isConnected]);
    const getStatusColor = () => {
        switch (connectionStatus) {
            case 'connected': return 'text-green-600 bg-green-100';
            case 'connecting': return 'text-yellow-600 bg-yellow-100';
            case 'error': return 'text-red-600 bg-red-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };
    const getStatusIcon = () => {
        switch (connectionStatus) {
            case 'connected': return '✅';
            case 'connecting': return '🔄';
            case 'error': return '❌';
            default: return '⭕';
        }
    };
    return (_jsxs("div", { className: cn("glassmorphism p-4 rounded-xl", className), children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsxs("div", { className: "flex items-center space-x-3", children: [_jsx("span", { className: "text-xl", children: getStatusIcon() }), _jsxs("div", { children: [_jsx("h3", { className: "font-semibold text-gray-800", children: "Backend Connection" }), _jsx("p", { className: cn("text-xs px-2 py-1 rounded font-medium", getStatusColor()), children: connectionStatus.charAt(0).toUpperCase() + connectionStatus.slice(1) })] })] }), showDetails && (_jsx("button", { onClick: () => setShowHealthDetails(!showHealthDetails), className: "text-gray-500 hover:text-gray-700 transition-colors", children: showHealthDetails ? '▼' : '▶' }))] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-3 text-sm mb-4", children: [_jsxs("div", { className: "text-center p-3 bg-white rounded-lg border border-gray-200", children: [_jsx("div", { className: "font-semibold text-gray-800", children: config.baseUrl.replace(/^https?:\/\//, '') }), _jsx("div", { className: "text-gray-500", children: "Endpoint" })] }), _jsxs("div", { className: "text-center p-3 bg-white rounded-lg border border-gray-200", children: [_jsx("div", { className: "font-semibold text-gray-800", children: lastPing ? `${lastPing}ms` : 'N/A' }), _jsx("div", { className: "text-gray-500", children: "Latency" })] }), _jsxs("div", { className: "text-center p-3 bg-white rounded-lg border border-gray-200", children: [_jsx("div", { className: "font-semibold text-gray-800", children: config.retryAttempts }), _jsx("div", { className: "text-gray-500", children: "Retry Limit" })] })] }), _jsxs("div", { className: "flex justify-between items-center", children: [_jsx("button", { onClick: testConnection, disabled: connectionStatus === 'connecting', className: cn("px-3 py-1 text-xs rounded transition-colors", connectionStatus === 'connecting'
                            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                            : "bg-actionable text-white hover:bg-actionable-hover"), children: connectionStatus === 'connecting' ? 'Testing...' : 'Test Connection' }), !isConnected && (_jsx("div", { className: "text-xs text-red-600", children: "Connection failed - check network or backend status" }))] }), showDetails && showHealthDetails && healthData && (_jsxs("div", { className: "mt-4 pt-4 border-t border-gray-200", children: [_jsx("h4", { className: "text-sm font-medium text-gray-700 mb-3", children: "Health Check Details" }), _jsxs("div", { className: "space-y-2 text-xs", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-gray-600", children: "Status:" }), _jsx("span", { className: cn("font-medium", healthData.status === 'healthy' ? 'text-green-600' : 'text-red-600'), children: healthData.status || 'Unknown' })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-gray-600", children: "Timestamp:" }), _jsx("span", { className: "text-gray-800", children: healthData.timestamp ? new Date(healthData.timestamp).toLocaleTimeString() : 'N/A' })] }), healthData.services && Object.keys(healthData.services).length > 0 && (_jsxs("div", { children: [_jsx("div", { className: "text-gray-600 mb-1", children: "Services:" }), _jsx("div", { className: "pl-3 space-y-1", children: Object.entries(healthData.services).map(([service, status]) => (_jsxs("div", { className: "flex justify-between", children: [_jsxs("span", { className: "text-gray-600", children: [service, ":"] }), _jsx("span", { className: cn("font-medium", status === 'healthy' || status === 'connected' ? 'text-green-600' : 'text-red-600'), children: typeof status === 'string' ? status : 'OK' })] }, service))) })] })), healthData.performance && (_jsxs("div", { children: [_jsx("div", { className: "text-gray-600 mb-1", children: "Performance:" }), _jsx("div", { className: "pl-3 space-y-1", children: Object.entries(healthData.performance).map(([metric, value]) => (_jsxs("div", { className: "flex justify-between", children: [_jsxs("span", { className: "text-gray-600", children: [metric, ":"] }), _jsx("span", { className: "text-gray-800", children: value })] }, metric))) })] }))] }), healthData.error && (_jsxs("div", { className: "mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700", children: ["Error: ", healthData.error] }))] }))] }));
};
// Mock API Service for demonstration
export const mockApiService = {
    // Bookmarks
    getBookmarks: async (params) => {
        await new Promise(resolve => setTimeout(resolve, 800));
        return {
            success: true,
            data: [
                { id: '1', title: 'Sample Bookmark 1', url: 'https://example.com' },
                { id: '2', title: 'Sample Bookmark 2', url: 'https://example.org' }
            ],
            pagination: { page: 1, limit: 10, total: 25, hasNext: true }
        };
    },
    // Learning Paths
    getLearningPaths: async () => {
        await new Promise(resolve => setTimeout(resolve, 600));
        return {
            success: true,
            data: [
                { id: '1', title: 'React Mastery', progress: 75 },
                { id: '2', title: 'TypeScript Advanced', progress: 45 }
            ]
        };
    },
    // Analytics
    getAnalytics: async () => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        return {
            success: true,
            data: {
                totalBookmarks: 127,
                completedPaths: 3,
                weeklyActivity: [8, 12, 6, 15, 10, 4, 7]
            }
        };
    }
};
export default BackendStatus;
