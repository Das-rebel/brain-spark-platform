import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - Real-time Synchronization */
import { useState, useEffect, createContext, useContext, useRef } from 'react';
import { cn } from '../../lib/utils';
const RealtimeSyncContext = createContext(null);
export const useRealtimeSync = () => {
    const context = useContext(RealtimeSyncContext);
    if (!context) {
        throw new Error('useRealtimeSync must be used within RealtimeSyncProvider');
    }
    return context;
};
export const RealtimeSyncProvider = ({ children, userId, websocketUrl = 'ws://localhost:3001/sync' }) => {
    const [status, setStatus] = useState({
        connected: false,
        lastSync: null,
        queuedEvents: 0,
        syncErrors: 0
    });
    const [isConnecting, setIsConnecting] = useState(false);
    const [events, setEvents] = useState([]);
    const [eventQueue, setEventQueue] = useState([]);
    const wsRef = useRef(null);
    const reconnectTimeoutRef = useRef(null);
    const heartbeatIntervalRef = useRef(null);
    // Auto-connect on mount
    useEffect(() => {
        connect();
        return () => {
            disconnect();
        };
    }, [userId]);
    // Process queued events when connected
    useEffect(() => {
        if (status.connected && eventQueue.length > 0) {
            processQueuedEvents();
        }
    }, [status.connected, eventQueue.length]);
    const connect = () => {
        if (isConnecting || status.connected)
            return;
        setIsConnecting(true);
        console.log('🔄 Connecting to real-time sync...');
        try {
            const ws = new WebSocket(`${websocketUrl}?userId=${userId}`);
            wsRef.current = ws;
            ws.onopen = () => {
                console.log('✅ Real-time sync connected');
                setIsConnecting(false);
                setStatus(prev => ({
                    ...prev,
                    connected: true,
                    connectionId: `conn_${Date.now()}`
                }));
                // Start heartbeat
                startHeartbeat();
                // Send initial sync message
                ws.send(JSON.stringify({
                    type: 'sync_init',
                    userId,
                    timestamp: new Date().toISOString()
                }));
            };
            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    handleIncomingEvent(data);
                }
                catch (error) {
                    console.error('Failed to parse sync message:', error);
                }
            };
            ws.onclose = () => {
                console.log('🔌 Real-time sync disconnected');
                setStatus(prev => ({
                    ...prev,
                    connected: false,
                    connectionId: undefined
                }));
                setIsConnecting(false);
                stopHeartbeat();
                // Auto-reconnect after 3 seconds
                if (!reconnectTimeoutRef.current) {
                    reconnectTimeoutRef.current = setTimeout(() => {
                        reconnectTimeoutRef.current = null;
                        connect();
                    }, 3000);
                }
            };
            ws.onerror = (error) => {
                console.error('❌ Real-time sync error:', error);
                setStatus(prev => ({
                    ...prev,
                    syncErrors: prev.syncErrors + 1
                }));
                setIsConnecting(false);
            };
        }
        catch (error) {
            console.error('Failed to create WebSocket connection:', error);
            setIsConnecting(false);
        }
    };
    const disconnect = () => {
        if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
            reconnectTimeoutRef.current = null;
        }
        stopHeartbeat();
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
        }
        setStatus(prev => ({
            ...prev,
            connected: false,
            connectionId: undefined
        }));
    };
    const startHeartbeat = () => {
        heartbeatIntervalRef.current = setInterval(() => {
            if (wsRef.current?.readyState === WebSocket.OPEN) {
                wsRef.current.send(JSON.stringify({
                    type: 'ping',
                    timestamp: new Date().toISOString()
                }));
            }
        }, 30000); // Send ping every 30 seconds
    };
    const stopHeartbeat = () => {
        if (heartbeatIntervalRef.current) {
            clearInterval(heartbeatIntervalRef.current);
            heartbeatIntervalRef.current = null;
        }
    };
    const handleIncomingEvent = (data) => {
        switch (data.type) {
            case 'pong':
                // Heartbeat response
                break;
            case 'sync_event':
                // Incoming sync event from other users
                const syncEvent = data.event;
                setEvents(prev => [syncEvent, ...prev.slice(0, 49)]); // Keep last 50 events
                console.log('📥 Received sync event:', syncEvent.type);
                break;
            case 'sync_ack':
                // Acknowledgment of sent event
                const eventId = data.eventId;
                setEventQueue(prev => prev.filter(e => e.id !== eventId));
                setStatus(prev => ({
                    ...prev,
                    lastSync: new Date().toISOString(),
                    queuedEvents: Math.max(0, prev.queuedEvents - 1)
                }));
                break;
            case 'sync_error':
                console.error('Sync error:', data.error);
                setStatus(prev => ({
                    ...prev,
                    syncErrors: prev.syncErrors + 1
                }));
                break;
            default:
                console.log('Unknown sync message type:', data.type);
        }
    };
    const sendEvent = (eventData) => {
        const event = {
            ...eventData,
            id: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            timestamp: new Date().toISOString()
        };
        if (status.connected && wsRef.current?.readyState === WebSocket.OPEN) {
            // Send immediately if connected
            wsRef.current.send(JSON.stringify({
                type: 'sync_event',
                event
            }));
            console.log('📤 Sent sync event:', event.type);
        }
        else {
            // Queue for later if not connected
            setEventQueue(prev => [...prev, event]);
            setStatus(prev => ({
                ...prev,
                queuedEvents: prev.queuedEvents + 1
            }));
            console.log('📋 Queued sync event:', event.type);
        }
        // Add to local events list
        setEvents(prev => [event, ...prev.slice(0, 49)]);
    };
    const processQueuedEvents = () => {
        if (!status.connected || !wsRef.current || eventQueue.length === 0)
            return;
        console.log(`📤 Processing ${eventQueue.length} queued events...`);
        eventQueue.forEach(event => {
            if (wsRef.current?.readyState === WebSocket.OPEN) {
                wsRef.current.send(JSON.stringify({
                    type: 'sync_event',
                    event
                }));
            }
        });
    };
    const retryFailedEvents = () => {
        if (eventQueue.length > 0) {
            processQueuedEvents();
        }
    };
    const clearEvents = () => {
        setEvents([]);
    };
    const contextValue = {
        status,
        isConnecting,
        events,
        sendEvent,
        connect,
        disconnect,
        clearEvents,
        retryFailedEvents
    };
    return (_jsx(RealtimeSyncContext.Provider, { value: contextValue, children: children }));
};
export const RealtimeSyncStatus = ({ className, showEvents = false }) => {
    const { status, isConnecting, events, connect, disconnect, clearEvents, retryFailedEvents, sendEvent } = useRealtimeSync();
    const [showDetails, setShowDetails] = useState(false);
    const getStatusColor = () => {
        if (isConnecting)
            return 'text-yellow-600 bg-yellow-100';
        if (status.connected)
            return 'text-green-600 bg-green-100';
        return 'text-red-600 bg-red-100';
    };
    const getStatusIcon = () => {
        if (isConnecting)
            return '🔄';
        if (status.connected)
            return '🟢';
        return '🔴';
    };
    const formatEventType = (type) => {
        return type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    };
    const formatTimeAgo = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
        if (diffInSeconds < 60)
            return `${diffInSeconds}s ago`;
        const diffInMinutes = Math.floor(diffInSeconds / 60);
        if (diffInMinutes < 60)
            return `${diffInMinutes}m ago`;
        const diffInHours = Math.floor(diffInMinutes / 60);
        if (diffInHours < 24)
            return `${diffInHours}h ago`;
        return date.toLocaleDateString();
    };
    // Demo function to test sync
    const testSync = () => {
        sendEvent({
            type: 'bookmark_created',
            entityId: `test_${Date.now()}`,
            data: { title: 'Test Bookmark', url: 'https://example.com' },
            userId: 'current_user'
        });
    };
    return (_jsxs("div", { className: cn("glassmorphism p-4 rounded-xl", className), children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsxs("div", { className: "flex items-center space-x-3", children: [_jsx("span", { className: "text-xl", children: getStatusIcon() }), _jsxs("div", { children: [_jsx("h3", { className: "font-semibold text-gray-800", children: "Real-time Sync" }), _jsx("p", { className: cn("text-xs px-2 py-1 rounded font-medium", getStatusColor()), children: isConnecting ? 'Connecting...' : status.connected ? 'Connected' : 'Disconnected' })] })] }), _jsx("button", { onClick: () => setShowDetails(!showDetails), className: "text-gray-500 hover:text-gray-700 transition-colors", children: showDetails ? '▼' : '▶' })] }), _jsxs("div", { className: "grid grid-cols-3 gap-3 text-sm mb-4", children: [_jsxs("div", { className: "text-center p-3 bg-white rounded-lg border border-gray-200", children: [_jsx("div", { className: "font-semibold text-gray-800", children: events.length }), _jsx("div", { className: "text-gray-500", children: "Events" })] }), _jsxs("div", { className: "text-center p-3 bg-white rounded-lg border border-gray-200", children: [_jsx("div", { className: "font-semibold text-gray-800", children: status.queuedEvents }), _jsx("div", { className: "text-gray-500", children: "Queued" })] }), _jsxs("div", { className: "text-center p-3 bg-white rounded-lg border border-gray-200", children: [_jsx("div", { className: "font-semibold text-gray-800", children: status.syncErrors }), _jsx("div", { className: "text-gray-500", children: "Errors" })] })] }), _jsxs("div", { className: "flex justify-between items-center mb-4", children: [_jsxs("div", { className: "flex space-x-2", children: [status.connected ? (_jsx("button", { onClick: disconnect, className: "px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition-colors", children: "Disconnect" })) : (_jsx("button", { onClick: connect, disabled: isConnecting, className: cn("px-3 py-1 text-xs rounded transition-colors", isConnecting
                                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                    : "bg-actionable text-white hover:bg-actionable-hover"), children: isConnecting ? 'Connecting...' : 'Connect' })), status.queuedEvents > 0 && (_jsx("button", { onClick: retryFailedEvents, className: "px-3 py-1 text-xs bg-yellow-500 text-white rounded hover:bg-yellow-600 transition-colors", children: "Retry Queue" }))] }), _jsx("button", { onClick: testSync, disabled: !status.connected, className: cn("px-3 py-1 text-xs rounded transition-colors", status.connected
                            ? "bg-blue-500 text-white hover:bg-blue-600"
                            : "bg-gray-300 text-gray-500 cursor-not-allowed"), children: "Test Sync" })] }), showDetails && (_jsxs("div", { className: "space-y-4 pt-4 border-t border-gray-200", children: [_jsxs("div", { className: "text-xs space-y-2", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-gray-600", children: "Connection ID:" }), _jsx("span", { className: "text-gray-800 font-mono", children: status.connectionId || 'Not connected' })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-gray-600", children: "Last Sync:" }), _jsx("span", { className: "text-gray-800", children: status.lastSync ? formatTimeAgo(status.lastSync) : 'Never' })] })] }), showEvents && events.length > 0 && (_jsxs("div", { children: [_jsxs("div", { className: "flex justify-between items-center mb-2", children: [_jsx("h4", { className: "text-sm font-medium text-gray-700", children: "Recent Events" }), _jsx("button", { onClick: clearEvents, className: "text-xs text-gray-500 hover:text-gray-700", children: "Clear" })] }), _jsx("div", { className: "space-y-1 max-h-32 overflow-y-auto", children: events.slice(0, 10).map(event => (_jsxs("div", { className: "flex items-center justify-between text-xs p-2 bg-gray-50 rounded", children: [_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("span", { className: "w-2 h-2 bg-green-500 rounded-full" }), _jsx("span", { className: "font-medium", children: formatEventType(event.type) }), _jsxs("span", { className: "text-gray-500", children: ["(", event.entityId.slice(0, 8), "...)"] })] }), _jsx("span", { className: "text-gray-500", children: formatTimeAgo(event.timestamp) })] }, event.id))) }), events.length > 10 && (_jsxs("div", { className: "text-xs text-gray-500 text-center mt-2", children: ["+", events.length - 10, " more events"] }))] })), status.queuedEvents > 0 && (_jsxs("div", { className: "p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-700", children: ["\u26A0\uFE0F ", status.queuedEvents, " events queued for sync"] })), status.syncErrors > 0 && (_jsxs("div", { className: "p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700", children: ["\u274C ", status.syncErrors, " sync errors encountered"] }))] }))] }));
};
export default RealtimeSyncStatus;
