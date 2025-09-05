import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useCallback } from 'react';
import { useAIFeatures } from './AIFeaturesProvider';
export const CrossPlatformSyncComponent = ({ bookmarks, onSyncComplete }) => {
    const { syncCrossPlatform, isProcessing, error } = useAIFeatures();
    const [syncResult, setSyncResult] = useState(null);
    const [isSyncing, setIsSyncing] = useState(false);
    const [selectedPlatforms, setSelectedPlatforms] = useState([]);
    const [syncFrequency, setSyncFrequency] = useState('realtime');
    const availablePlatforms = [
        { id: 'web', name: 'Web App', icon: '🌐', description: 'Brain Spark Web Platform' },
        { id: 'android', name: 'Android App', icon: '📱', description: 'Brain Spark Mobile App' },
        { id: 'ios', name: 'iOS App', icon: '🍎', description: 'Brain Spark iOS App' },
        { id: 'chrome', name: 'Chrome Extension', icon: '🔌', description: 'Browser Extension' },
        { id: 'firefox', name: 'Firefox Extension', icon: '🦊', description: 'Browser Extension' },
        { id: 'desktop', name: 'Desktop App', icon: '💻', description: 'Native Desktop Application' }
    ];
    const handlePlatformToggle = useCallback((platformId) => {
        setSelectedPlatforms(prev => prev.includes(platformId)
            ? prev.filter(id => id !== platformId)
            : [...prev, platformId]);
    }, []);
    const handleSync = useCallback(async () => {
        if (selectedPlatforms.length === 0)
            return;
        setIsSyncing(true);
        try {
            const result = await syncCrossPlatform(selectedPlatforms);
            setSyncResult(result);
            onSyncComplete?.(result);
        }
        catch (err) {
            console.error('Failed to sync:', err);
        }
        finally {
            setIsSyncing(false);
        }
    }, [selectedPlatforms, syncCrossPlatform, onSyncComplete]);
    const handleConflictResolution = useCallback((conflictId, resolution) => {
        if (!syncResult)
            return;
        // Update conflict resolution
        const updatedConflicts = syncResult.conflicts.map(conflict => conflict.id === conflictId
            ? { ...conflict, resolution }
            : conflict);
        const updatedSyncResult = {
            ...syncResult,
            conflicts: updatedConflicts,
            status: updatedConflicts.every(c => c.resolution !== 'manual') ? 'synced' : 'conflict'
        };
        setSyncResult(updatedSyncResult);
    }, [syncResult]);
    const getStatusColor = (status) => {
        switch (status) {
            case 'synced': return 'text-green-600 bg-green-100';
            case 'pending': return 'text-yellow-600 bg-yellow-100';
            case 'conflict': return 'text-red-600 bg-red-100';
            case 'error': return 'text-red-600 bg-red-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };
    const getStatusIcon = (status) => {
        switch (status) {
            case 'synced': return '✅';
            case 'pending': return '⏳';
            case 'conflict': return '⚠️';
            case 'error': return '❌';
            default: return '❓';
        }
    };
    return (_jsxs("div", { className: "cross-platform-sync bg-white rounded-lg shadow-md p-6", children: [_jsxs("div", { className: "mb-6", children: [_jsx("h3", { className: "text-xl font-semibold text-gray-900 mb-2", children: "\uD83D\uDD04 Cross-Platform Real-Time Sync" }), _jsx("p", { className: "text-gray-600 text-sm", children: "Keep your knowledge synchronized across all devices and platforms in real-time" })] }), _jsxs("div", { className: "mb-6", children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-3", children: "Select Platforms to Sync" }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-3", children: availablePlatforms.map(platform => (_jsx("div", { className: `p-3 border rounded-lg cursor-pointer transition-all ${selectedPlatforms.includes(platform.id)
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-200 hover:border-gray-300'}`, onClick: () => handlePlatformToggle(platform.id), children: _jsxs("div", { className: "flex items-center space-x-3", children: [_jsx("span", { className: "text-2xl", children: platform.icon }), _jsxs("div", { className: "flex-1", children: [_jsx("h4", { className: "font-medium text-gray-900", children: platform.name }), _jsx("p", { className: "text-xs text-gray-600", children: platform.description })] }), _jsx("div", { className: `w-4 h-4 rounded-full border-2 ${selectedPlatforms.includes(platform.id)
                                            ? 'bg-blue-600 border-blue-600'
                                            : 'border-gray-300'}`, children: selectedPlatforms.includes(platform.id) && (_jsx("div", { className: "w-2 h-2 bg-white rounded-full m-0.5" })) })] }) }, platform.id))) })] }), _jsxs("div", { className: "mb-6", children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Sync Frequency" }), _jsx("div", { className: "flex space-x-3", children: ['realtime', 'hourly', 'daily'].map(freq => (_jsx("button", { onClick: () => setSyncFrequency(freq), className: `px-3 py-2 rounded-md text-sm font-medium transition-colors ${syncFrequency === freq
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`, children: freq === 'realtime' ? '🔄 Real-time' :
                                freq === 'hourly' ? '⏰ Hourly' : '📅 Daily' }, freq))) }), _jsx("p", { className: "text-xs text-gray-500 mt-1", children: syncFrequency === 'realtime' ? 'Changes sync immediately across all platforms' :
                            syncFrequency === 'hourly' ? 'Changes sync every hour to save bandwidth' :
                                'Changes sync once per day for offline-first experience' })] }), _jsxs("div", { className: "mb-6", children: [_jsx("button", { onClick: handleSync, disabled: selectedPlatforms.length === 0 || isSyncing || isProcessing, className: "w-full bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors", children: isSyncing ? '🔄 Syncing across platforms...' : '🚀 Start Cross-Platform Sync' }), _jsx("p", { className: "text-xs text-gray-500 mt-2 text-center", children: selectedPlatforms.length > 0
                            ? `${selectedPlatforms.length} platform(s) selected for sync`
                            : 'Select at least one platform to sync' })] }), error && (_jsx("div", { className: "mb-4 p-3 bg-red-50 border border-red-200 rounded-md", children: _jsx("p", { className: "text-red-800 text-sm", children: error }) })), syncResult && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsx("h4", { className: "text-lg font-medium text-gray-900 mb-3", children: "\uD83D\uDD0D Sync Status Overview" }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { className: "p-4 border border-gray-200 rounded-lg", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsx("span", { className: "text-sm font-medium text-gray-700", children: "Overall Status" }), _jsxs("span", { className: `text-xs px-2 py-1 rounded-full ${getStatusColor(syncResult.status)}`, children: [getStatusIcon(syncResult.status), " ", syncResult.status] })] }), _jsxs("div", { className: "text-sm text-gray-600", children: [syncResult.platforms.length, " platforms connected"] })] }), _jsxs("div", { className: "p-4 border border-gray-200 rounded-lg", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsx("span", { className: "text-sm font-medium text-gray-700", children: "Conflicts" }), _jsxs("span", { className: "text-xs px-2 py-1 bg-red-100 text-red-800 rounded-full", children: [syncResult.conflicts.length, " conflicts"] })] }), _jsxs("div", { className: "text-sm text-gray-600", children: [syncResult.conflicts.filter(c => c.resolution === 'manual').length, " need resolution"] })] })] })] }), _jsxs("div", { children: [_jsx("h4", { className: "text-lg font-medium text-gray-900 mb-3", children: "\uD83D\uDCF1 Platform Sync Status" }), _jsx("div", { className: "space-y-3", children: syncResult.platforms.map(platform => (_jsx("div", { className: "p-3 border border-gray-200 rounded-lg", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("span", { className: "text-lg", children: platform === 'web' ? '🌐' :
                                                            platform === 'android' ? '📱' :
                                                                platform === 'ios' ? '🍎' :
                                                                    platform === 'chrome' ? '🔌' :
                                                                        platform === 'firefox' ? '🦊' : '💻' }), _jsx("span", { className: "font-medium text-gray-900", children: availablePlatforms.find(p => p.id === platform)?.name || platform })] }), _jsxs("div", { className: "flex items-center space-x-3", children: [_jsxs("span", { className: "text-xs text-gray-500", children: ["Last sync: ", syncResult.lastSync[platform] || 'Never'] }), _jsx("span", { className: "text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full", children: "\u2705 Connected" })] })] }) }, platform))) })] }), syncResult.conflicts.length > 0 && (_jsxs("div", { children: [_jsx("h4", { className: "text-lg font-medium text-gray-900 mb-3", children: "\u26A0\uFE0F Sync Conflicts Requiring Resolution" }), _jsx("div", { className: "space-y-3", children: syncResult.conflicts.map(conflict => (_jsxs("div", { className: "p-4 border border-red-200 rounded-lg bg-red-50", children: [_jsxs("div", { className: "flex items-start justify-between mb-3", children: [_jsxs("div", { children: [_jsxs("h5", { className: "font-medium text-red-900", children: ["Conflict in ", conflict.platform] }), _jsx("p", { className: "text-sm text-red-700 mt-1", children: "Local and remote versions differ and need resolution" })] }), _jsx("span", { className: "text-xs px-2 py-1 bg-red-100 text-red-800 rounded-full", children: conflict.resolution === 'manual' ? '⚠️ Needs Action' : '✅ Resolved' })] }), conflict.resolution === 'manual' && (_jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "text-xs text-red-600", children: [_jsx("strong", { children: "Local Version:" }), " ", JSON.stringify(conflict.localVersion).slice(0, 100), "..."] }), _jsxs("div", { className: "text-xs text-red-600", children: [_jsx("strong", { children: "Remote Version:" }), " ", JSON.stringify(conflict.remoteVersion).slice(0, 100), "..."] }), _jsxs("div", { className: "flex space-x-2 mt-3", children: [_jsx("button", { onClick: () => handleConflictResolution(conflict.id, 'local'), className: "px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors", children: "Use Local" }), _jsx("button", { onClick: () => handleConflictResolution(conflict.id, 'remote'), className: "px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors", children: "Use Remote" }), _jsx("button", { onClick: () => handleConflictResolution(conflict.id, 'merge'), className: "px-3 py-1 bg-purple-600 text-white text-xs rounded hover:bg-purple-700 transition-colors", children: "Smart Merge" })] })] })), conflict.resolution !== 'manual' && (_jsxs("div", { className: "text-xs text-green-700", children: ["\u2705 Resolved using ", conflict.resolution, " version"] }))] }, conflict.id))) })] })), _jsx("div", { className: "pt-4 border-t border-gray-200", children: _jsxs("div", { className: "flex space-x-3", children: [_jsx("button", { onClick: handleSync, disabled: isSyncing || isProcessing, className: "flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors", children: "\uD83D\uDD04 Sync Now" }), _jsx("button", { onClick: () => setSyncResult(null), className: "px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors", children: "Clear Results" })] }) })] })), !syncResult && !isSyncing && (_jsxs("div", { className: "text-center py-8", children: [_jsx("div", { className: "text-gray-400 text-4xl mb-2", children: "\uD83D\uDD04" }), _jsx("p", { className: "text-gray-600 text-sm", children: "Select platforms and click \"Start Cross-Platform Sync\" to synchronize your knowledge across all devices." })] }))] }));
};
export default CrossPlatformSyncComponent;
// Alias for backward compatibility
export const CrossPlatformSync = CrossPlatformSyncComponent;
