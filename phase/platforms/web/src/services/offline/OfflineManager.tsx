/* Brain Spark Knowledge Management Platform - Offline-First Architecture */
import React, { useState, useEffect, createContext, useContext } from 'react';
import { cn } from '../../lib/utils';

interface OfflineData {
  bookmarks: any[];
  learningPaths: any[];
  userProgress: any[];
  lastSynced: string;
  pendingActions: PendingAction[];
}

interface PendingAction {
  id: string;
  type: 'CREATE' | 'UPDATE' | 'DELETE';
  entity: 'bookmark' | 'learningPath' | 'progress';
  data: any;
  timestamp: string;
  retryCount: number;
}

interface OfflineContextType {
  isOnline: boolean;
  isLoading: boolean;
  offlineData: OfflineData;
  pendingActions: PendingAction[];
  syncStatus: 'idle' | 'syncing' | 'error' | 'success';
  lastSyncTime: string | null;
  storageUsage: number;
  addPendingAction: (action: Omit<PendingAction, 'id' | 'timestamp' | 'retryCount'>) => void;
  syncData: () => Promise<void>;
  clearOfflineData: () => void;
}

const OfflineContext = createContext<OfflineContextType | null>(null);

export const useOffline = () => {
  const context = useContext(OfflineContext);
  if (!context) {
    throw new Error('useOffline must be used within OfflineProvider');
  }
  return context;
};

interface OfflineProviderProps {
  children: React.ReactNode;
}

export const OfflineProvider: React.FC<OfflineProviderProps> = ({ children }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isLoading, setIsLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'error' | 'success'>('idle');
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  const [storageUsage, setStorageUsage] = useState(0);

  const [offlineData, setOfflineData] = useState<OfflineData>({
    bookmarks: [],
    learningPaths: [],
    userProgress: [],
    lastSynced: '',
    pendingActions: []
  });

  const [pendingActions, setPendingActions] = useState<PendingAction[]>([]);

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

    } catch (error) {
      console.error('Failed to load offline data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveOfflineData = (data: OfflineData) => {
    try {
      localStorage.setItem('brainSpark_offlineData', JSON.stringify(data));
      setOfflineData(data);
      calculateStorageUsage();
    } catch (error) {
      console.error('Failed to save offline data:', error);
    }
  };

  const addPendingAction = (action: Omit<PendingAction, 'id' | 'timestamp' | 'retryCount'>) => {
    const newAction: PendingAction = {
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
    if (!isOnline || isLoading) return;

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

    } catch (error) {
      console.error('Sync failed:', error);
      setSyncStatus('error');
      
      // Increment retry count for failed actions
      const retriedActions = pendingActions.map(action => ({
        ...action,
        retryCount: action.retryCount + 1
      }));
      setPendingActions(retriedActions);
      localStorage.setItem('brainSpark_pendingActions', JSON.stringify(retriedActions));

    } finally {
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
    } catch (error) {
      console.error('Failed to calculate storage usage:', error);
    }
  };

  const contextValue: OfflineContextType = {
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

  return (
    <OfflineContext.Provider value={contextValue}>
      {children}
    </OfflineContext.Provider>
  );
};

// Offline Status Component
interface OfflineStatusProps {
  className?: string;
}

export const OfflineStatus: React.FC<OfflineStatusProps> = ({ className }) => {
  const {
    isOnline,
    syncStatus,
    pendingActions,
    lastSyncTime,
    storageUsage,
    syncData,
    clearOfflineData
  } = useOffline();

  const [showDetails, setShowDetails] = useState(false);

  const formatStorageSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatLastSync = (timestamp: string | null) => {
    if (!timestamp) return 'Never';
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={cn("glassmorphism p-4 rounded-xl", className)}>
      {/* Status Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={cn(
            "w-3 h-3 rounded-full",
            isOnline ? "bg-green-500 animate-pulse" : "bg-red-500"
          )} />
          <div>
            <h3 className="font-semibold text-gray-800">
              {isOnline ? '🌐 Online' : '📴 Offline'}
            </h3>
            <p className="text-sm text-gray-600">
              {syncStatus === 'syncing' && 'Syncing data...'}
              {syncStatus === 'success' && 'All data synced'}
              {syncStatus === 'error' && 'Sync failed'}
              {syncStatus === 'idle' && (isOnline ? 'Connected' : 'Offline mode active')}
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-gray-500 hover:text-gray-700 transition-colors"
        >
          {showDetails ? '▼' : '▶'}
        </button>
      </div>

      {/* Pending Actions Badge */}
      {pendingActions.length > 0 && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-yellow-600">⏳</span>
              <span className="text-sm font-medium text-yellow-800">
                {pendingActions.length} action{pendingActions.length !== 1 ? 's' : ''} pending sync
              </span>
            </div>
            {isOnline && (
              <button
                onClick={syncData}
                className="text-xs bg-yellow-600 text-white px-2 py-1 rounded hover:bg-yellow-700 transition-colors"
              >
                Sync Now
              </button>
            )}
          </div>
        </div>
      )}

      {/* Detailed Status */}
      {showDetails && (
        <div className="space-y-4">
          {/* Sync Information */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
            <div className="text-center p-3 bg-white rounded-lg border border-gray-200">
              <div className="font-semibold text-gray-800">{formatLastSync(lastSyncTime)}</div>
              <div className="text-gray-500">Last Sync</div>
            </div>
            <div className="text-center p-3 bg-white rounded-lg border border-gray-200">
              <div className="font-semibold text-gray-800">{formatStorageSize(storageUsage)}</div>
              <div className="text-gray-500">Storage Used</div>
            </div>
            <div className="text-center p-3 bg-white rounded-lg border border-gray-200">
              <div className="font-semibold text-gray-800">{pendingActions.length}</div>
              <div className="text-gray-500">Pending</div>
            </div>
          </div>

          {/* Pending Actions List */}
          {pendingActions.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Pending Actions</h4>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {pendingActions.slice(0, 5).map(action => (
                  <div key={action.id} className="flex items-center justify-between text-xs p-2 bg-gray-50 rounded">
                    <span className="capitalize">
                      {action.type.toLowerCase()} {action.entity}
                    </span>
                    <span className="text-gray-500">
                      {action.retryCount > 0 && `(${action.retryCount} retries)`}
                    </span>
                  </div>
                ))}
                {pendingActions.length > 5 && (
                  <div className="text-xs text-gray-500 text-center">
                    +{pendingActions.length - 5} more actions
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-between">
            <button
              onClick={syncData}
              disabled={!isOnline || syncStatus === 'syncing'}
              className={cn(
                "px-3 py-1 text-xs rounded transition-colors",
                isOnline && syncStatus !== 'syncing'
                  ? "bg-actionable text-white hover:bg-actionable-hover"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              )}
            >
              {syncStatus === 'syncing' ? 'Syncing...' : 'Manual Sync'}
            </button>

            <button
              onClick={clearOfflineData}
              className="px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
            >
              Clear Cache
            </button>
          </div>

          {/* Storage Warning */}
          {storageUsage > 1024 * 1024 && ( // 1MB
            <div className="p-2 bg-orange-50 border border-orange-200 rounded text-xs text-orange-700">
              ⚠️ Large cache size detected. Consider clearing cache to free up space.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OfflineStatus;
