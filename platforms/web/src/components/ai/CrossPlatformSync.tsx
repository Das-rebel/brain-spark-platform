import React, { useState, useCallback, useEffect } from 'react';
import { useAIFeatures } from './AIFeaturesProvider';
import type { CrossPlatformSync, Bookmark } from '../../types';

interface CrossPlatformSyncProps {
  bookmarks: Bookmark[];
  onSyncComplete?: (syncResult: CrossPlatformSync) => void;
}

export const CrossPlatformSyncComponent: React.FC<CrossPlatformSyncProps> = ({
  bookmarks,
  onSyncComplete
}) => {
  const { syncCrossPlatform, isProcessing, error } = useAIFeatures();
  const [syncResult, setSyncResult] = useState<CrossPlatformSync | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [syncFrequency, setSyncFrequency] = useState<'realtime' | 'hourly' | 'daily'>('realtime');

  const availablePlatforms = [
    { id: 'web', name: 'Web App', icon: '🌐', description: 'Brain Spark Web Platform' },
    { id: 'android', name: 'Android App', icon: '📱', description: 'Brain Spark Mobile App' },
    { id: 'ios', name: 'iOS App', icon: '🍎', description: 'Brain Spark iOS App' },
    { id: 'chrome', name: 'Chrome Extension', icon: '🔌', description: 'Browser Extension' },
    { id: 'firefox', name: 'Firefox Extension', icon: '🦊', description: 'Browser Extension' },
    { id: 'desktop', name: 'Desktop App', icon: '💻', description: 'Native Desktop Application' }
  ];

  const handlePlatformToggle = useCallback((platformId: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(platformId) 
        ? prev.filter(id => id !== platformId)
        : [...prev, platformId]
    );
  }, []);

  const handleSync = useCallback(async () => {
    if (selectedPlatforms.length === 0) return;

    setIsSyncing(true);
    try {
      const result = await syncCrossPlatform(selectedPlatforms);
      setSyncResult(result);
      onSyncComplete?.(result);
    } catch (err) {
      console.error('Failed to sync:', err);
    } finally {
      setIsSyncing(false);
    }
  }, [selectedPlatforms, syncCrossPlatform, onSyncComplete]);

  const handleConflictResolution = useCallback((conflictId: string, resolution: 'local' | 'remote' | 'merge') => {
    if (!syncResult) return;

    // Update conflict resolution
    const updatedConflicts = syncResult.conflicts.map(conflict => 
      conflict.id === conflictId 
        ? { ...conflict, resolution }
        : conflict
    );

    const updatedSyncResult = {
      ...syncResult,
      conflicts: updatedConflicts,
      status: updatedConflicts.every(c => c.resolution !== 'manual') ? 'synced' : 'conflict'
    };

    setSyncResult(updatedSyncResult);
  }, [syncResult]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'synced': return 'text-green-600 bg-green-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'conflict': return 'text-red-600 bg-red-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'synced': return '✅';
      case 'pending': return '⏳';
      case 'conflict': return '⚠️';
      case 'error': return '❌';
      default: return '❓';
    }
  };

  return (
    <div className="cross-platform-sync bg-white rounded-lg shadow-md p-6">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          🔄 Cross-Platform Real-Time Sync
        </h3>
        <p className="text-gray-600 text-sm">
          Keep your knowledge synchronized across all devices and platforms in real-time
        </p>
      </div>

      {/* Platform Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Select Platforms to Sync
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {availablePlatforms.map(platform => (
            <div
              key={platform.id}
              className={`p-3 border rounded-lg cursor-pointer transition-all ${
                selectedPlatforms.includes(platform.id)
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => handlePlatformToggle(platform.id)}
            >
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{platform.icon}</span>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{platform.name}</h4>
                  <p className="text-xs text-gray-600">{platform.description}</p>
                </div>
                <div className={`w-4 h-4 rounded-full border-2 ${
                  selectedPlatforms.includes(platform.id)
                    ? 'bg-blue-600 border-blue-600'
                    : 'border-gray-300'
                }`}>
                  {selectedPlatforms.includes(platform.id) && (
                    <div className="w-2 h-2 bg-white rounded-full m-0.5"></div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sync Frequency */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Sync Frequency
        </label>
        <div className="flex space-x-3">
          {(['realtime', 'hourly', 'daily'] as const).map(freq => (
            <button
              key={freq}
              onClick={() => setSyncFrequency(freq)}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                syncFrequency === freq
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {freq === 'realtime' ? '🔄 Real-time' :
               freq === 'hourly' ? '⏰ Hourly' : '📅 Daily'}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-1">
          {syncFrequency === 'realtime' ? 'Changes sync immediately across all platforms' :
           syncFrequency === 'hourly' ? 'Changes sync every hour to save bandwidth' :
           'Changes sync once per day for offline-first experience'}
        </p>
      </div>

      {/* Sync Trigger */}
      <div className="mb-6">
        <button
          onClick={handleSync}
          disabled={selectedPlatforms.length === 0 || isSyncing || isProcessing}
          className="w-full bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isSyncing ? '🔄 Syncing across platforms...' : '🚀 Start Cross-Platform Sync'}
        </button>
        <p className="text-xs text-gray-500 mt-2 text-center">
          {selectedPlatforms.length > 0 
            ? `${selectedPlatforms.length} platform(s) selected for sync`
            : 'Select at least one platform to sync'
          }
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      {/* Sync Results */}
      {syncResult && (
        <div className="space-y-6">
          {/* Sync Status Overview */}
          <div>
            <h4 className="text-lg font-medium text-gray-900 mb-3">
              🔍 Sync Status Overview
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Overall Status</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(syncResult.status)}`}>
                    {getStatusIcon(syncResult.status)} {syncResult.status}
                  </span>
                </div>
                <div className="text-sm text-gray-600">
                  {syncResult.platforms.length} platforms connected
                </div>
              </div>

              <div className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Conflicts</span>
                  <span className="text-xs px-2 py-1 bg-red-100 text-red-800 rounded-full">
                    {syncResult.conflicts.length} conflicts
                  </span>
                </div>
                <div className="text-sm text-gray-600">
                  {syncResult.conflicts.filter(c => c.resolution === 'manual').length} need resolution
                </div>
              </div>
            </div>
          </div>

          {/* Platform Sync Status */}
          <div>
            <h4 className="text-lg font-medium text-gray-900 mb-3">
              📱 Platform Sync Status
            </h4>
            <div className="space-y-3">
              {syncResult.platforms.map(platform => (
                <div key={platform} className="p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">
                        {platform === 'web' ? '🌐' :
                         platform === 'android' ? '📱' :
                         platform === 'ios' ? '🍎' :
                         platform === 'chrome' ? '🔌' :
                         platform === 'firefox' ? '🦊' : '💻'}
                      </span>
                      <span className="font-medium text-gray-900">
                        {availablePlatforms.find(p => p.id === platform)?.name || platform}
                      </span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-xs text-gray-500">
                        Last sync: {syncResult.lastSync[platform] || 'Never'}
                      </span>
                      <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full">
                        ✅ Connected
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Conflict Resolution */}
          {syncResult.conflicts.length > 0 && (
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-3">
                ⚠️ Sync Conflicts Requiring Resolution
              </h4>
              <div className="space-y-3">
                {syncResult.conflicts.map(conflict => (
                  <div key={conflict.id} className="p-4 border border-red-200 rounded-lg bg-red-50">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h5 className="font-medium text-red-900">Conflict in {conflict.platform}</h5>
                        <p className="text-sm text-red-700 mt-1">
                          Local and remote versions differ and need resolution
                        </p>
                      </div>
                      <span className="text-xs px-2 py-1 bg-red-100 text-red-800 rounded-full">
                        {conflict.resolution === 'manual' ? '⚠️ Needs Action' : '✅ Resolved'}
                      </span>
                    </div>

                    {conflict.resolution === 'manual' && (
                      <div className="space-y-2">
                        <div className="text-xs text-red-600">
                          <strong>Local Version:</strong> {JSON.stringify(conflict.localVersion).slice(0, 100)}...
                        </div>
                        <div className="text-xs text-red-600">
                          <strong>Remote Version:</strong> {JSON.stringify(conflict.remoteVersion).slice(0, 100)}...
                        </div>
                        
                        <div className="flex space-x-2 mt-3">
                          <button
                            onClick={() => handleConflictResolution(conflict.id, 'local')}
                            className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
                          >
                            Use Local
                          </button>
                          <button
                            onClick={() => handleConflictResolution(conflict.id, 'remote')}
                            className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors"
                          >
                            Use Remote
                          </button>
                          <button
                            onClick={() => handleConflictResolution(conflict.id, 'merge')}
                            className="px-3 py-1 bg-purple-600 text-white text-xs rounded hover:bg-purple-700 transition-colors"
                          >
                            Smart Merge
                          </button>
                        </div>
                      </div>
                    )}

                    {conflict.resolution !== 'manual' && (
                      <div className="text-xs text-green-700">
                        ✅ Resolved using {conflict.resolution} version
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sync Actions */}
          <div className="pt-4 border-t border-gray-200">
            <div className="flex space-x-3">
              <button
                onClick={handleSync}
                disabled={isSyncing || isProcessing}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                🔄 Sync Now
              </button>
              <button
                onClick={() => setSyncResult(null)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Clear Results
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!syncResult && !isSyncing && (
        <div className="text-center py-8">
          <div className="text-gray-400 text-4xl mb-2">🔄</div>
          <p className="text-gray-600 text-sm">
            Select platforms and click "Start Cross-Platform Sync" to synchronize your knowledge across all devices.
          </p>
        </div>
      )}
    </div>
  );
};

export default CrossPlatformSyncComponent;
// Alias for backward compatibility
export const CrossPlatformSync = CrossPlatformSyncComponent;
