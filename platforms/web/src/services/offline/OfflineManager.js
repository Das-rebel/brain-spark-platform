import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - Offline-First Architecture */
import { useState, useEffect, createContext, useContext } from 'react';
import { cn } from '../../lib/utils';
const OfflineContext = createContext(null);
export const useOffline = () => {
    const context = useContext(OfflineContext);
    if (!context) {
        throw new Error('useOffline must be used within OfflineProvider');
    }
    return context;
};
export const OfflineProvider = ({ children }) => {
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [isLoading, setIsLoading] = useState(false);
    const [syncStatus, setSyncStatus] = useState('idle');
    const [lastSyncTime, setLastSyncTime] = useState(null);
    const [storageUsage, setStorageUsage] = useState(0);
    const [offlineData, setOfflineData] = useState({
        bookmarks: [],
        learningPaths: [],
        userProgress: [],
        lastSynced: '',
        pendingActions: []
    });
    const [pendingActions, setPendingActions] = useState([]);
    // Monitor online/offline status
    useEffect(() => {
        const handleOnline = () => {
            setIsOnline(true);
            console.log('🌐 Connection restored - syncing data...');
            syncData();
        };
        const handleOffline = () => {
            setIsOnline(false);
            console.log('📴 Connection lost - switching to offline mode');
        };
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);
    // Load offline data on mount
    useEffect(() => {
        loadOfflineData();
        calculateStorageUsage();
    }, []);
    // Auto-sync when online
    useEffect(() => {
        if (isOnline && pendingActions.length > 0) {
            const timeoutId = setTimeout(() => {
                syncData();
            }, 2000); // Delay to avoid immediate sync on connection restore
            return () => clearTimeout(timeoutId);
        }
    }, [isOnline, pendingActions.length]);
    const loadOfflineData = async () => {
        try {
            setIsLoading(true);
            // Load from localStorage (in real app, would use IndexedDB)
            const savedData = localStorage.getItem('brainSpark_offlineData');
            const savedActions = localStorage.getItem('brainSpark_pendingActions');
            const savedSyncTime = localStorage.getItem('brainSpark_lastSync');
            if (savedData) {
                setOfflineData(JSON.parse(savedData));
            }
            if (savedActions) {
                setPendingActions(JSON.parse(savedActions));
            }
            if (savedSyncTime) {
                setLastSyncTime(savedSyncTime);
            }
        }
        catch (error) {
            console.error('Failed to load offline data:', error);
        }
        finally {
            setIsLoading(false);
        }
    };
    const saveOfflineData = (data) => {
        try {
            localStorage.setItem('brainSpark_offlineData', JSON.stringify(data));
            setOfflineData(data);
            calculateStorageUsage();
        }
        catch (error) {
            console.error('Failed to save offline data:', error);
        }
    };
    const addPendingAction = (action) => {
        const newAction = {
            ...action,
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            retryCount: 0
        };
        const updatedActions = [...pendingActions, newAction];
        setPendingActions(updatedActions);
        localStorage.setItem('brainSpark_pendingActions', JSON.stringify(updatedActions));
        // If online, try to sync immediately
        if (isOnline) {
            setTimeout(() => syncData(), 1000);
        }
    };
    const syncData = async () => {
        if (!isOnline || isLoading)
            return;
        try {
            setSyncStatus('syncing');
            setIsLoading(true);
            // Simulate API sync process
            console.log('🔄 Syncing pending actions...');
            for (const action of pendingActions) {
                await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
                // In real implementation, would make actual API calls here
                console.log(`✅ Synced action: ${action.type} ${action.entity}`);
            }
            // Clear pending actions after successful sync
            setPendingActions([]);
            localStorage.removeItem('brainSpark_pendingActions');
            // Update last sync time
            const syncTime = new Date().toISOString();
            setLastSyncTime(syncTime);
            localStorage.setItem('brainSpark_lastSync', syncTime);
            // Update offline data with latest from server
            const updatedData = {
                ...offlineData,
                lastSynced: syncTime
            };
            saveOfflineData(updatedData);
            setSyncStatus('success');
            setTimeout(() => setSyncStatus('idle'), 3000);
        }
        catch (error) {
            console.error('Sync failed:', error);
            setSyncStatus('error');
            // Increment retry count for failed actions
            const retriedActions = pendingActions.map(action => ({
                ...action,
                retryCount: action.retryCount + 1
            }));
            setPendingActions(retriedActions);
            localStorage.setItem('brainSpark_pendingActions', JSON.stringify(retriedActions));
        }
        finally {
            setIsLoading(false);
        }
    };
    const clearOfflineData = () => {
        localStorage.removeItem('brainSpark_offlineData');
        localStorage.removeItem('brainSpark_pendingActions');
        localStorage.removeItem('brainSpark_lastSync');
        setOfflineData({
            bookmarks: [],
            learningPaths: [],
            userProgress: [],
            lastSynced: '',
            pendingActions: []
        });
        setPendingActions([]);
        setLastSyncTime(null);
        setStorageUsage(0);
    };
    const calculateStorageUsage = () => {
        try {
            let totalSize = 0;
            for (let key in localStorage) {
                if (key.startsWith('brainSpark_')) {
                    totalSize += localStorage[key].length;
                }
            }
            setStorageUsage(totalSize);
        }
        catch (error) {
            console.error('Failed to calculate storage usage:', error);
        }
    };
    const contextValue = {
        isOnline,
        isLoading,
        offlineData,
        pendingActions,
        syncStatus,
        lastSyncTime,
        storageUsage,
        addPendingAction,
        syncData,
        clearOfflineData
    };
    return (_jsx(OfflineContext.Provider, { value: contextValue, children: children }));
};
export const OfflineStatus = ({ className }) => {
    const { isOnline, syncStatus, pendingActions, lastSyncTime, storageUsage, syncData, clearOfflineData } = useOffline();
    const [showDetails, setShowDetails] = useState(false);
    const formatStorageSize = (bytes) => {
        if (bytes < 1024)
            return `${bytes} B`;
        if (bytes < 1024 * 1024)
            return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };
    const formatLastSync = (timestamp) => {
        if (!timestamp)
            return 'Never';
        const date = new Date(timestamp);
        const now = new Date();
        const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
        if (diffInMinutes < 1)
            return 'Just now';
        if (diffInMinutes < 60)
            return `${diffInMinutes}m ago`;
        const diffInHours = Math.floor(diffInMinutes / 60);
        if (diffInHours < 24)
            return `${diffInHours}h ago`;
        return date.toLocaleDateString();
    };
    return (_jsxs("div", { className: cn("glassmorphism p-4 rounded-xl", className), children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsxs("div", { className: "flex items-center space-x-3", children: [_jsx("div", { className: cn("w-3 h-3 rounded-full", isOnline ? "bg-green-500 animate-pulse" : "bg-red-500") }), _jsxs("div", { children: [_jsx("h3", { className: "font-semibold text-gray-800", children: isOnline ? '🌐 Online' : '📴 Offline' }), _jsxs("p", { className: "text-sm text-gray-600", children: [syncStatus === 'syncing' && 'Syncing data...', syncStatus === 'success' && 'All data synced', syncStatus === 'error' && 'Sync failed', syncStatus === 'idle' && (isOnline ? 'Connected' : 'Offline mode active')] })] })] }), _jsx("button", { onClick: () => setShowDetails(!showDetails), className: "text-gray-500 hover:text-gray-700 transition-colors", children: showDetails ? '▼' : '▶' })] }), pendingActions.length > 0 && (_jsx("div", { className: "mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("span", { className: "text-yellow-600", children: "\u23F3" }), _jsxs("span", { className: "text-sm font-medium text-yellow-800", children: [pendingActions.length, " action", pendingActions.length !== 1 ? 's' : '', " pending sync"] })] }), isOnline && (_jsx("button", { onClick: syncData, className: "text-xs bg-yellow-600 text-white px-2 py-1 rounded hover:bg-yellow-700 transition-colors", children: "Sync Now" }))] }) })), showDetails && (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-3 text-sm", children: [_jsxs("div", { className: "text-center p-3 bg-white rounded-lg border border-gray-200", children: [_jsx("div", { className: "font-semibold text-gray-800", children: formatLastSync(lastSyncTime) }), _jsx("div", { className: "text-gray-500", children: "Last Sync" })] }), _jsxs("div", { className: "text-center p-3 bg-white rounded-lg border border-gray-200", children: [_jsx("div", { className: "font-semibold text-gray-800", children: formatStorageSize(storageUsage) }), _jsx("div", { className: "text-gray-500", children: "Storage Used" })] }), _jsxs("div", { className: "text-center p-3 bg-white rounded-lg border border-gray-200", children: [_jsx("div", { className: "font-semibold text-gray-800", children: pendingActions.length }), _jsx("div", { className: "text-gray-500", children: "Pending" })] })] }), pendingActions.length > 0 && (_jsxs("div", { children: [_jsx("h4", { className: "text-sm font-medium text-gray-700 mb-2", children: "Pending Actions" }), _jsxs("div", { className: "space-y-1 max-h-32 overflow-y-auto", children: [pendingActions.slice(0, 5).map(action => (_jsxs("div", { className: "flex items-center justify-between text-xs p-2 bg-gray-50 rounded", children: [_jsxs("span", { className: "capitalize", children: [action.type.toLowerCase(), " ", action.entity] }), _jsx("span", { className: "text-gray-500", children: action.retryCount > 0 && `(${action.retryCount} retries)` })] }, action.id))), pendingActions.length > 5 && (_jsxs("div", { className: "text-xs text-gray-500 text-center", children: ["+", pendingActions.length - 5, " more actions"] }))] })] })), _jsxs("div", { className: "flex justify-between", children: [_jsx("button", { onClick: syncData, disabled: !isOnline || syncStatus === 'syncing', className: cn("px-3 py-1 text-xs rounded transition-colors", isOnline && syncStatus !== 'syncing'
                                    ? "bg-actionable text-white hover:bg-actionable-hover"
                                    : "bg-gray-300 text-gray-500 cursor-not-allowed"), children: syncStatus === 'syncing' ? 'Syncing...' : 'Manual Sync' }), _jsx("button", { onClick: clearOfflineData, className: "px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition-colors", children: "Clear Cache" })] }), storageUsage > 1024 * 1024 && ( // 1MB
                    _jsx("div", { className: "p-2 bg-orange-50 border border-orange-200 rounded text-xs text-orange-700", children: "\u26A0\uFE0F Large cache size detected. Consider clearing cache to free up space." }))] }))] }));
};
export default OfflineStatus;
