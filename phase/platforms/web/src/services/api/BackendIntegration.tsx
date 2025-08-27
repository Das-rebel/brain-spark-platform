/* Brain Spark Knowledge Management Platform - Backend API Integration */
import React, { useState, useEffect, createContext, useContext } from 'react';
import { cn } from '../../lib/utils';

interface ApiConfig {
  baseUrl: string;
  apiKey?: string;
  timeout: number;
  retryAttempts: number;
  endpoints: {
    auth: string;
    bookmarks: string;
    learningPaths: string;
    analytics: string;
    sync: string;
  };
}

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    hasNext: boolean;
  };
}

interface ApiRequest {
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  data?: any;
  params?: Record<string, string>;
  headers?: Record<string, string>;
}

interface BackendContextType {
  config: ApiConfig;
  isConnected: boolean;
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'error';
  lastPing: number | null;
  apiCall: <T = any>(request: ApiRequest) => Promise<ApiResponse<T>>;
  testConnection: () => Promise<boolean>;
  updateConfig: (newConfig: Partial<ApiConfig>) => void;
  getConnectionHealth: () => Promise<any>;
}

const defaultConfig: ApiConfig = {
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

const BackendContext = createContext<BackendContextType | null>(null);

export const useBackend = () => {
  const context = useContext(BackendContext);
  if (!context) {
    throw new Error('useBackend must be used within BackendProvider');
  }
  return context;
};

interface BackendProviderProps {
  children: React.ReactNode;
  config?: Partial<ApiConfig>;
}

export const BackendProvider: React.FC<BackendProviderProps> = ({ 
  children, 
  config: initialConfig 
}) => {
  const [config, setConfig] = useState<ApiConfig>({ ...defaultConfig, ...initialConfig });
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected');
  const [lastPing, setLastPing] = useState<number | null>(null);

  // Test connection on mount and periodically
  useEffect(() => {
    testConnection();
    
    const interval = setInterval(() => {
      testConnection();
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [config.baseUrl]);

  const makeRequest = async (request: ApiRequest, retryCount = 0): Promise<any> => {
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

    } catch (error: any) {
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

  const apiCall = async <T = any>(request: ApiRequest): Promise<ApiResponse<T>> => {
    try {
      const data = await makeRequest(request);
      return {
        success: true,
        data,
        message: 'Request successful'
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Unknown error occurred',
        message: 'Request failed'
      };
    }
  };

  const testConnection = async (): Promise<boolean> => {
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

    } catch (error) {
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
    } catch (error) {
      return {
        status: 'error',
        error: error,
        timestamp: new Date().toISOString()
      };
    }
  };

  const updateConfig = (newConfig: Partial<ApiConfig>) => {
    setConfig(prev => ({ ...prev, ...newConfig }));
  };

  const contextValue: BackendContextType = {
    config,
    isConnected,
    connectionStatus,
    lastPing,
    apiCall,
    testConnection,
    updateConfig,
    getConnectionHealth
  };

  return (
    <BackendContext.Provider value={contextValue}>
      {children}
    </BackendContext.Provider>
  );
};

// Backend Connection Status Component
interface BackendStatusProps {
  className?: string;
  showDetails?: boolean;
}

export const BackendStatus: React.FC<BackendStatusProps> = ({ 
  className, 
  showDetails = false 
}) => {
  const {
    config,
    isConnected,
    connectionStatus,
    lastPing,
    testConnection,
    getConnectionHealth
  } = useBackend();

  const [healthData, setHealthData] = useState<any>(null);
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

  return (
    <div className={cn("glassmorphism p-4 rounded-xl", className)}>
      {/* Status Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <span className="text-xl">{getStatusIcon()}</span>
          <div>
            <h3 className="font-semibold text-gray-800">Backend Connection</h3>
            <p className={cn("text-xs px-2 py-1 rounded font-medium", getStatusColor())}>
              {connectionStatus.charAt(0).toUpperCase() + connectionStatus.slice(1)}
            </p>
          </div>
        </div>

        {showDetails && (
          <button
            onClick={() => setShowHealthDetails(!showHealthDetails)}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            {showHealthDetails ? '▼' : '▶'}
          </button>
        )}
      </div>

      {/* Connection Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm mb-4">
        <div className="text-center p-3 bg-white rounded-lg border border-gray-200">
          <div className="font-semibold text-gray-800">
            {config.baseUrl.replace(/^https?:\/\//, '')}
          </div>
          <div className="text-gray-500">Endpoint</div>
        </div>
        
        <div className="text-center p-3 bg-white rounded-lg border border-gray-200">
          <div className="font-semibold text-gray-800">
            {lastPing ? `${lastPing}ms` : 'N/A'}
          </div>
          <div className="text-gray-500">Latency</div>
        </div>
        
        <div className="text-center p-3 bg-white rounded-lg border border-gray-200">
          <div className="font-semibold text-gray-800">
            {config.retryAttempts}
          </div>
          <div className="text-gray-500">Retry Limit</div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between items-center">
        <button
          onClick={testConnection}
          disabled={connectionStatus === 'connecting'}
          className={cn(
            "px-3 py-1 text-xs rounded transition-colors",
            connectionStatus === 'connecting'
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-actionable text-white hover:bg-actionable-hover"
          )}
        >
          {connectionStatus === 'connecting' ? 'Testing...' : 'Test Connection'}
        </button>

        {!isConnected && (
          <div className="text-xs text-red-600">
            Connection failed - check network or backend status
          </div>
        )}
      </div>

      {/* Health Details */}
      {showDetails && showHealthDetails && healthData && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-700 mb-3">Health Check Details</h4>
          
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-600">Status:</span>
              <span className={cn(
                "font-medium",
                healthData.status === 'healthy' ? 'text-green-600' : 'text-red-600'
              )}>
                {healthData.status || 'Unknown'}
              </span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-600">Timestamp:</span>
              <span className="text-gray-800">
                {healthData.timestamp ? new Date(healthData.timestamp).toLocaleTimeString() : 'N/A'}
              </span>
            </div>

            {healthData.services && Object.keys(healthData.services).length > 0 && (
              <div>
                <div className="text-gray-600 mb-1">Services:</div>
                <div className="pl-3 space-y-1">
                  {Object.entries(healthData.services).map(([service, status]: [string, any]) => (
                    <div key={service} className="flex justify-between">
                      <span className="text-gray-600">{service}:</span>
                      <span className={cn(
                        "font-medium",
                        status === 'healthy' || status === 'connected' ? 'text-green-600' : 'text-red-600'
                      )}>
                        {typeof status === 'string' ? status : 'OK'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {healthData.performance && (
              <div>
                <div className="text-gray-600 mb-1">Performance:</div>
                <div className="pl-3 space-y-1">
                  {Object.entries(healthData.performance).map(([metric, value]: [string, any]) => (
                    <div key={metric} className="flex justify-between">
                      <span className="text-gray-600">{metric}:</span>
                      <span className="text-gray-800">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {healthData.error && (
            <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
              Error: {healthData.error}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Mock API Service for demonstration
export const mockApiService = {
  // Bookmarks
  getBookmarks: async (params?: any): Promise<ApiResponse> => {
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
  getLearningPaths: async (): Promise<ApiResponse> => {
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
  getAnalytics: async (): Promise<ApiResponse> => {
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
