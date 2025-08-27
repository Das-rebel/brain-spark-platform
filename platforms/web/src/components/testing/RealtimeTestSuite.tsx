/**
 * Comprehensive Real-time Test Suite for Brain Spark Platform
 * Interactive testing interface for all real-time features
 */

import React, { useState, useEffect, useCallback } from 'react';
import { realtimeService } from '../../services/realtime';
import { sessionManager } from '../../services/session';
import { notificationService, useNotifications } from '../../services/notifications';
import {
  useRealtime,
  usePresence,
  useOptimisticUpdates,
  useRealtimeHealth,
  useCollaboration,
} from '../../hooks/useRealtime';
import type {
  ConnectionState,
  RealtimeMetrics,
  ServiceHealth,
  UserPresence,
} from '../../types/realtime';

interface TestResult {
  id: string;
  testName: string;
  status: 'pending' | 'running' | 'passed' | 'failed';
  startTime?: Date;
  endTime?: Date;
  duration?: number;
  error?: Error;
  details?: any;
}

export const RealtimeTestSuite: React.FC = () => {
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedTest, setSelectedTest] = useState<string>('all');
  const [testLogs, setTestLogs] = useState<string[]>([]);

  // Real-time hooks for testing
  const bookmarkRealtime = useRealtime('bookmarks', { enabled: true });
  const collectionRealtime = useRealtime('collections', { enabled: true });
  const notificationRealtime = useRealtime('notifications', { enabled: true });
  
  const { isHealthy, metrics, health } = useRealtimeHealth();
  const { notifications } = useNotifications();
  
  const {
    presenceState,
    isOnline,
    onlineUsers,
    updatePresence,
  } = usePresence('test-room', {
    enabled: true,
    initialPresence: {
      user_id: 'test-user',
      username: 'Test User',
      current_page: 'test-suite',
      status: 'online',
      last_activity: new Date().toISOString(),
    },
  });

  const {
    pendingUpdates,
    performUpdate,
  } = useOptimisticUpdates('bookmarks', {
    enabled: true,
  });

  // Collaboration test
  const collaboration = useCollaboration('test-document', {
    enabled: true,
    initialPresence: {
      user_id: 'test-user',
      username: 'Test User',
      current_page: 'test-document',
      status: 'online',
      last_activity: new Date().toISOString(),
    },
  });

  // Test logging helper
  const log = useCallback((message: string) => {
    const timestamp = new Date().toISOString();
    setTestLogs(prev => [`[${timestamp}] ${message}`, ...prev.slice(0, 99)]);
    console.log(`[RealtimeTestSuite] ${message}`);
  }, []);

  // Test result helpers
  const createTestResult = (testName: string): TestResult => ({
    id: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    testName,
    status: 'pending',
  });

  const startTest = (testResult: TestResult): TestResult => ({
    ...testResult,
    status: 'running',
    startTime: new Date(),
  });

  const completeTest = (
    testResult: TestResult,
    status: 'passed' | 'failed',
    error?: Error,
    details?: any
  ): TestResult => {
    const endTime = new Date();
    const duration = testResult.startTime
      ? endTime.getTime() - testResult.startTime.getTime()
      : 0;

    return {
      ...testResult,
      status,
      endTime,
      duration,
      error,
      details,
    };
  };

  const updateTestResult = useCallback((testResult: TestResult) => {
    setTestResults(prev => prev.map(t => t.id === testResult.id ? testResult : t));
  }, []);

  // Individual test functions
  const testRealtimeConnection = async (): Promise<TestResult> => {
    const testResult = createTestResult('Real-time Connection');
    updateTestResult(startTest(testResult));
    log('Testing real-time connection...');

    try {
      // Test connection state
      const connectionState = realtimeService.getConnectionState();
      log(`Connection state: ${connectionState}`);

      if (connectionState === 'connected' || connectionState === 'connecting') {
        // Test service health
        const serviceHealth = realtimeService.getServiceHealth();
        log(`Service health: ${serviceHealth.status}`);

        if (serviceHealth.status === 'healthy' || serviceHealth.status === 'degraded') {
          return updateTestResult(completeTest(
            testResult,
            'passed',
            undefined,
            { connectionState, serviceHealth }
          ));
        } else {
          throw new Error(`Service unhealthy: ${serviceHealth.status}`);
        }
      } else {
        throw new Error(`Connection failed: ${connectionState}`);
      }
    } catch (error) {
      log(`Connection test failed: ${error}`);
      return updateTestResult(completeTest(testResult, 'failed', error as Error));
    }
  };

  const testSessionManagement = async (): Promise<TestResult> => {
    const testResult = createTestResult('Session Management');
    updateTestResult(startTest(testResult));
    log('Testing session management...');

    try {
      // Test session stats
      const sessionStats = sessionManager.getSessionStats();
      log(`Session stats: ${JSON.stringify(sessionStats)}`);

      // Test session health
      const sessionHealth = await sessionManager.checkSessionHealth();
      log(`Session health: ${sessionHealth.isHealthy ? 'healthy' : 'unhealthy'}`);

      // Test activity tracking
      sessionManager.updateActivity();
      log('Updated session activity');

      // Test session persistence
      await sessionManager.persistSession();
      log('Persisted session');

      return updateTestResult(completeTest(
        testResult,
        'passed',
        undefined,
        { sessionStats, sessionHealth }
      ));
    } catch (error) {
      log(`Session management test failed: ${error}`);
      return updateTestResult(completeTest(testResult, 'failed', error as Error));
    }
  };

  const testNotificationSystem = async (): Promise<TestResult> => {
    const testResult = createTestResult('Notification System');
    updateTestResult(startTest(testResult));
    log('Testing notification system...');

    try {
      // Send test notification
      const notificationId = await notificationService.sendLocalNotification({
        type: 'system',
        title: 'Test Notification',
        message: 'This is a test notification from the real-time test suite',
        priority: 'medium',
        data: { testId: testResult.id },
        actions: [
          {
            id: 'acknowledge',
            label: 'Acknowledge',
            action: 'dismiss',
          }
        ],
      });
      log(`Created test notification: ${notificationId}`);

      // Test notification stats
      const stats = notificationService.getStats();
      log(`Notification stats: ${JSON.stringify(stats)}`);

      // Test mark as read
      await notificationService.markAsRead(notificationId);
      log('Marked notification as read');

      return updateTestResult(completeTest(
        testResult,
        'passed',
        undefined,
        { notificationId, stats }
      ));
    } catch (error) {
      log(`Notification system test failed: ${error}`);
      return updateTestResult(completeTest(testResult, 'failed', error as Error));
    }
  };

  const testOptimisticUpdates = async (): Promise<TestResult> => {
    const testResult = createTestResult('Optimistic Updates');
    updateTestResult(startTest(testResult));
    log('Testing optimistic updates...');

    try {
      // Create test bookmark data
      const testBookmark = {
        id: `test_${Date.now()}`,
        user_id: 'test-user',
        title: 'Test Bookmark',
        url: 'https://example.com',
        description: 'Test bookmark for optimistic updates',
        tags: ['test'],
        collection_id: null,
        metadata: {},
        reading_status: 'unread' as const,
        is_favorite: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      // Perform optimistic update
      const update = await performUpdate('insert', testBookmark);
      log(`Created optimistic update: ${update.id}`);

      // Check pending updates
      log(`Pending updates: ${pendingUpdates.length}`);

      return updateTestResult(completeTest(
        testResult,
        'passed',
        undefined,
        { updateId: update.id, pendingCount: pendingUpdates.length }
      ));
    } catch (error) {
      log(`Optimistic updates test failed: ${error}`);
      return updateTestResult(completeTest(testResult, 'failed', error as Error));
    }
  };

  const testPresenceSystem = async (): Promise<TestResult> => {
    const testResult = createTestResult('Presence System');
    updateTestResult(startTest(testResult));
    log('Testing presence system...');

    try {
      // Test presence state
      log(`Presence state: ${Object.keys(presenceState).length} users`);
      log(`Online status: ${isOnline}`);
      log(`Online users: ${onlineUsers.length}`);

      // Update presence
      updatePresence({
        status: 'busy',
        current_page: 'test-suite-busy',
        last_activity: new Date().toISOString(),
      });
      log('Updated presence status to busy');

      // Wait a bit for presence to update
      await new Promise(resolve => setTimeout(resolve, 1000));

      return updateTestResult(completeTest(
        testResult,
        'passed',
        undefined,
        { 
          presenceUserCount: Object.keys(presenceState).length,
          isOnline,
          onlineUsers: onlineUsers.length 
        }
      ));
    } catch (error) {
      log(`Presence system test failed: ${error}`);
      return updateTestResult(completeTest(testResult, 'failed', error as Error));
    }
  };

  const testCollaboration = async (): Promise<TestResult> => {
    const testResult = createTestResult('Collaboration Features');
    updateTestResult(startTest(testResult));
    log('Testing collaboration features...');

    try {
      // Test collaboration presence
      log(`Active editors: ${collaboration.activeEditors.length}`);
      log(`Cursors: ${collaboration.cursors.size}`);

      // Update cursor position
      collaboration.updateCursor(100, 200);
      log('Updated cursor position to (100, 200)');

      // Test collaboration presence state
      const collabPresenceState = collaboration.presenceState;
      log(`Collaboration presence: ${Object.keys(collabPresenceState).length} users`);

      return updateTestResult(completeTest(
        testResult,
        'passed',
        undefined,
        {
          activeEditors: collaboration.activeEditors.length,
          cursors: collaboration.cursors.size,
          presenceCount: Object.keys(collabPresenceState).length,
        }
      ));
    } catch (error) {
      log(`Collaboration test failed: ${error}`);
      return updateTestResult(completeTest(testResult, 'failed', error as Error));
    }
  };

  const testRealTimeSubscriptions = async (): Promise<TestResult> => {
    const testResult = createTestResult('Real-time Subscriptions');
    updateTestResult(startTest(testResult));
    log('Testing real-time subscriptions...');

    try {
      // Test bookmark subscription
      const bookmarkSubscription = bookmarkRealtime.subscribe((payload, eventType) => {
        log(`Received bookmark event: ${eventType} for ${payload.title || 'unknown'}`);
      });
      log('Created bookmark subscription');

      // Test collection subscription
      const collectionSubscription = collectionRealtime.subscribe((payload, eventType) => {
        log(`Received collection event: ${eventType} for ${payload.name || 'unknown'}`);
      });
      log('Created collection subscription');

      // Test connection states
      log(`Bookmark connection: ${bookmarkRealtime.connectionState}`);
      log(`Collection connection: ${collectionRealtime.connectionState}`);

      // Clean up subscriptions
      bookmarkSubscription.unsubscribe();
      collectionSubscription.unsubscribe();
      log('Cleaned up subscriptions');

      return updateTestResult(completeTest(
        testResult,
        'passed',
        undefined,
        {
          bookmarkConnection: bookmarkRealtime.connectionState,
          collectionConnection: collectionRealtime.connectionState,
        }
      ));
    } catch (error) {
      log(`Real-time subscriptions test failed: ${error}`);
      return updateTestResult(completeTest(testResult, 'failed', error as Error));
    }
  };

  const testPerformanceMetrics = async (): Promise<TestResult> => {
    const testResult = createTestResult('Performance Metrics');
    updateTestResult(startTest(testResult));
    log('Testing performance metrics...');

    try {
      // Test real-time metrics
      const realtimeMetrics = realtimeService.getMetrics();
      log(`Real-time metrics: ${JSON.stringify(realtimeMetrics)}`);

      // Test service health
      const serviceHealth = realtimeService.getServiceHealth();
      log(`Service health: ${serviceHealth.status}`);

      // Test session metrics
      const sessionMetrics = sessionManager.getMetrics();
      log(`Session metrics: ${JSON.stringify(sessionMetrics)}`);

      return updateTestResult(completeTest(
        testResult,
        'passed',
        undefined,
        {
          realtimeMetrics,
          serviceHealth,
          sessionMetrics,
        }
      ));
    } catch (error) {
      log(`Performance metrics test failed: ${error}`);
      return updateTestResult(completeTest(testResult, 'failed', error as Error));
    }
  };

  // Test runner
  const runTests = async (testSelection: string) => {
    if (isRunning) return;

    setIsRunning(true);
    setTestResults([]);
    setTestLogs([]);
    log('Starting real-time test suite...');

    const tests = [
      { name: 'connection', fn: testRealtimeConnection },
      { name: 'session', fn: testSessionManagement },
      { name: 'notifications', fn: testNotificationSystem },
      { name: 'optimistic', fn: testOptimisticUpdates },
      { name: 'presence', fn: testPresenceSystem },
      { name: 'collaboration', fn: testCollaboration },
      { name: 'subscriptions', fn: testRealTimeSubscriptions },
      { name: 'metrics', fn: testPerformanceMetrics },
    ];

    const testsToRun = testSelection === 'all' 
      ? tests 
      : tests.filter(test => test.name === testSelection);

    for (const test of testsToRun) {
      try {
        await test.fn();
        await new Promise(resolve => setTimeout(resolve, 500)); // Small delay between tests
      } catch (error) {
        log(`Test ${test.name} crashed: ${error}`);
      }
    }

    setIsRunning(false);
    log('Test suite completed');
  };

  // Calculate test summary
  const testSummary = React.useMemo(() => {
    const total = testResults.length;
    const passed = testResults.filter(t => t.status === 'passed').length;
    const failed = testResults.filter(t => t.status === 'failed').length;
    const running = testResults.filter(t => t.status === 'running').length;
    const totalDuration = testResults.reduce((sum, t) => sum + (t.duration || 0), 0);

    return { total, passed, failed, running, totalDuration };
  }, [testResults]);

  return (
    <div className="p-6 max-w-6xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Real-time Test Suite
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Comprehensive testing interface for Brain Spark Platform real-time features
        </p>
      </div>

      {/* Test Controls */}
      <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg mb-6">
        <div className="flex items-center gap-4 mb-4">
          <select
            value={selectedTest}
            onChange={(e) => setSelectedTest(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            disabled={isRunning}
          >
            <option value="all">All Tests</option>
            <option value="connection">Connection Test</option>
            <option value="session">Session Management</option>
            <option value="notifications">Notifications</option>
            <option value="optimistic">Optimistic Updates</option>
            <option value="presence">Presence System</option>
            <option value="collaboration">Collaboration</option>
            <option value="subscriptions">Subscriptions</option>
            <option value="metrics">Performance Metrics</option>
          </select>

          <button
            onClick={() => runTests(selectedTest)}
            disabled={isRunning}
            className={`px-4 py-2 rounded-md font-medium ${
              isRunning
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {isRunning ? 'Running Tests...' : 'Run Tests'}
          </button>

          <button
            onClick={() => {
              setTestResults([]);
              setTestLogs([]);
            }}
            disabled={isRunning}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
          >
            Clear Results
          </button>
        </div>

        {/* Test Summary */}
        {testResults.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {testSummary.total}
              </div>
              <div className="text-gray-600 dark:text-gray-400">Total</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {testSummary.passed}
              </div>
              <div className="text-gray-600 dark:text-gray-400">Passed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {testSummary.failed}
              </div>
              <div className="text-gray-600 dark:text-gray-400">Failed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {testSummary.running}
              </div>
              <div className="text-gray-600 dark:text-gray-400">Running</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {testSummary.totalDuration}ms
              </div>
              <div className="text-gray-600 dark:text-gray-400">Duration</div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Test Results */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Test Results
          </h2>
          
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {testResults.map((result) => (
              <div
                key={result.id}
                className={`p-3 rounded border-l-4 ${
                  result.status === 'passed'
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                    : result.status === 'failed'
                    ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
                    : result.status === 'running'
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-500 bg-gray-50 dark:bg-gray-700'
                }`}
              >
                <div className="flex justify-between items-start">
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    {result.testName}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-1 text-xs rounded uppercase font-medium ${
                        result.status === 'passed'
                          ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100'
                          : result.status === 'failed'
                          ? 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100'
                          : result.status === 'running'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-100'
                      }`}
                    >
                      {result.status}
                    </span>
                    {result.duration && (
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {result.duration}ms
                      </span>
                    )}
                  </div>
                </div>
                
                {result.error && (
                  <div className="mt-2 text-sm text-red-600 dark:text-red-400">
                    {result.error.message}
                  </div>
                )}
                
                {result.details && (
                  <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                    <pre className="whitespace-pre-wrap">
                      {JSON.stringify(result.details, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Test Logs */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Test Logs
          </h2>
          
          <div className="bg-black text-green-400 p-4 rounded font-mono text-xs max-h-96 overflow-y-auto">
            {testLogs.length === 0 ? (
              <div className="text-gray-500">No logs yet. Run tests to see output.</div>
            ) : (
              testLogs.map((log, index) => (
                <div key={index} className="mb-1">
                  {log}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Current Status */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
            Real-time Health
          </h3>
          <div className={`text-sm ${isHealthy ? 'text-green-600' : 'text-red-600'}`}>
            Status: {isHealthy ? 'Healthy' : 'Unhealthy'}
          </div>
        </div>

        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
            Presence
          </h3>
          <div className="text-sm text-gray-600 dark:text-gray-300">
            Online: {isOnline ? 'Yes' : 'No'}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-300">
            Users: {onlineUsers.length}
          </div>
        </div>

        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
            Notifications
          </h3>
          <div className="text-sm text-gray-600 dark:text-gray-300">
            Total: {notifications?.getStats().total || 0}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-300">
            Unread: {notifications?.getUnreadCount() || 0}
          </div>
        </div>
      </div>
    </div>
  );
};