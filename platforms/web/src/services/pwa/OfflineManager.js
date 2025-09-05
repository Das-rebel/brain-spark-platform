import { optimizedSupabaseClient } from '../api/optimizedSupabaseClient';
export class OfflineManager {
    dbName = 'brain-spark-offline-db';
    dbVersion = 1;
    db = null;
    syncStatus = {
        isOnline: navigator.onLine,
        lastSyncTime: null,
        pendingActions: 0,
        syncInProgress: false,
        errors: []
    };
    syncCallbacks = [];
    constructor() {
        this.initializeDatabase();
        this.setupNetworkListeners();
        this.setupPeriodicSync();
    }
    // Initialize IndexedDB for offline storage
    async initializeDatabase() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);
            request.onerror = () => {
                console.error('❌ Failed to open offline database');
                reject(request.error);
            };
            request.onsuccess = () => {
                this.db = request.result;
                console.log('✅ Offline database initialized');
                resolve();
            };
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                // Create offline actions store
                if (!db.objectStoreNames.contains('offlineActions')) {
                    const actionsStore = db.createObjectStore('offlineActions', { keyPath: 'id' });
                    actionsStore.createIndex('timestamp', 'timestamp', { unique: false });
                    actionsStore.createIndex('type', 'type', { unique: false });
                }
                // Create cached data store
                if (!db.objectStoreNames.contains('cachedData')) {
                    const cacheStore = db.createObjectStore('cachedData', { keyPath: 'key' });
                    cacheStore.createIndex('timestamp', 'timestamp', { unique: false });
                }
                // Create bookmarks cache
                if (!db.objectStoreNames.contains('bookmarks')) {
                    const bookmarksStore = db.createObjectStore('bookmarks', { keyPath: 'id' });
                    bookmarksStore.createIndex('user_id', 'user_id', { unique: false });
                    bookmarksStore.createIndex('collection_id', 'collection_id', { unique: false });
                    bookmarksStore.createIndex('tags', 'tags', { unique: false, multiEntry: true });
                }
            };
        });
    }
    // Setup network status listeners
    setupNetworkListeners() {
        window.addEventListener('online', () => {
            console.log('🌐 Network connection restored');
            this.syncStatus.isOnline = true;
            this.notifySyncCallbacks();
            this.performSync();
        });
        window.addEventListener('offline', () => {
            console.log('📴 Network connection lost');
            this.syncStatus.isOnline = false;
            this.notifySyncCallbacks();
        });
    }
    // Setup periodic sync
    setupPeriodicSync() {
        // Sync every 30 seconds when online
        setInterval(() => {
            if (this.syncStatus.isOnline && !this.syncStatus.syncInProgress) {
                this.performSync();
            }
        }, 30000);
    }
    // Register sync callback
    onSyncStatusChange(callback) {
        this.syncCallbacks.push(callback);
        // Return unsubscribe function
        return () => {
            const index = this.syncCallbacks.indexOf(callback);
            if (index > -1) {
                this.syncCallbacks.splice(index, 1);
            }
        };
    }
    // Get current sync status
    getSyncStatus() {
        return { ...this.syncStatus };
    }
    // Queue offline action
    async queueOfflineAction(action) {
        if (!this.db)
            await this.initializeDatabase();
        const offlineAction = {
            id: `offline-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            timestamp: Date.now(),
            retryCount: 0,
            maxRetries: 3,
            ...action
        };
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['offlineActions'], 'readwrite');
            const store = transaction.objectStore('offlineActions');
            const request = store.add(offlineAction);
            request.onsuccess = () => {
                this.syncStatus.pendingActions++;
                this.notifySyncCallbacks();
                console.log('📝 Offline action queued:', offlineAction.id);
                resolve();
            };
            request.onerror = () => {
                console.error('❌ Failed to queue offline action:', request.error);
                reject(request.error);
            };
        });
    }
    // Perform synchronization
    async performSync() {
        if (!this.syncStatus.isOnline || this.syncStatus.syncInProgress || !this.db) {
            return;
        }
        this.syncStatus.syncInProgress = true;
        this.syncStatus.errors = [];
        this.notifySyncCallbacks();
        try {
            console.log('🔄 Starting synchronization...');
            // Get pending actions
            const pendingActions = await this.getPendingActions();
            for (const action of pendingActions) {
                try {
                    await this.executeOfflineAction(action);
                    await this.removeOfflineAction(action.id);
                    this.syncStatus.pendingActions--;
                }
                catch (error) {
                    console.error(`❌ Failed to sync action ${action.id}:`, error);
                    action.retryCount++;
                    if (action.retryCount >= action.maxRetries) {
                        await this.removeOfflineAction(action.id);
                        this.syncStatus.errors.push(`Action ${action.id} failed after ${action.maxRetries} retries`);
                    }
                    else {
                        await this.updateOfflineAction(action);
                    }
                }
            }
            // Sync cached data
            await this.syncCachedData();
            this.syncStatus.lastSyncTime = Date.now();
            console.log('✅ Synchronization completed');
        }
        catch (error) {
            console.error('❌ Synchronization failed:', error);
            this.syncStatus.errors.push('Synchronization failed');
        }
        finally {
            this.syncStatus.syncInProgress = false;
            this.notifySyncCallbacks();
        }
    }
    // Execute offline action
    async executeOfflineAction(action) {
        const { type, table, data } = action;
        switch (type) {
            case 'create':
                await optimizedSupabaseClient.getClient()
                    .from(table)
                    .insert(data);
                break;
            case 'update':
                await optimizedSupabaseClient.getClient()
                    .from(table)
                    .update(data)
                    .eq('id', data.id);
                break;
            case 'delete':
                await optimizedSupabaseClient.getClient()
                    .from(table)
                    .delete()
                    .eq('id', data.id);
                break;
            default:
                throw new Error(`Unknown action type: ${type}`);
        }
    }
    // Get pending actions
    async getPendingActions() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['offlineActions'], 'readonly');
            const store = transaction.objectStore('offlineActions');
            const index = store.index('timestamp');
            const request = index.getAll();
            request.onsuccess = () => {
                resolve(request.result);
            };
            request.onerror = () => {
                reject(request.error);
            };
        });
    }
    // Remove offline action
    async removeOfflineAction(actionId) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['offlineActions'], 'readwrite');
            const store = transaction.objectStore('offlineActions');
            const request = store.delete(actionId);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }
    // Update offline action
    async updateOfflineAction(action) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['offlineActions'], 'readwrite');
            const store = transaction.objectStore('offlineActions');
            const request = store.put(action);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }
    // Sync cached data
    async syncCachedData() {
        try {
            // Sync bookmarks
            const cachedBookmarks = await this.getCachedBookmarks();
            if (cachedBookmarks.length > 0) {
                await optimizedSupabaseClient.batchInsert('bookmarks', cachedBookmarks);
                await this.clearCachedBookmarks();
            }
            // Add more cached data sync logic here
        }
        catch (error) {
            console.error('❌ Failed to sync cached data:', error);
        }
    }
    // Cache data for offline use
    async cacheData(key, data, ttl = 3600000) {
        if (!this.db)
            await this.initializeDatabase();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['cachedData'], 'readwrite');
            const store = transaction.objectStore('cachedData');
            const cacheEntry = {
                key,
                data,
                timestamp: Date.now(),
                ttl
            };
            const request = store.put(cacheEntry);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }
    // Get cached data
    async getCachedData(key) {
        if (!this.db)
            await this.initializeDatabase();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['cachedData'], 'readonly');
            const store = transaction.objectStore('cachedData');
            const request = store.get(key);
            request.onsuccess = () => {
                const result = request.result;
                if (!result) {
                    resolve(null);
                    return;
                }
                // Check if data is expired
                if (Date.now() - result.timestamp > result.ttl) {
                    // Remove expired data
                    const deleteTransaction = this.db.transaction(['cachedData'], 'readwrite');
                    const deleteStore = deleteTransaction.objectStore('cachedData');
                    deleteStore.delete(key);
                    resolve(null);
                    return;
                }
                resolve(result.data);
            };
            request.onerror = () => reject(request.error);
        });
    }
    // Cache bookmarks for offline access
    async cacheBookmarks(bookmarks) {
        if (!this.db)
            await this.initializeDatabase();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['bookmarks'], 'readwrite');
            const store = transaction.objectStore('bookmarks');
            const requests = bookmarks.map(bookmark => store.put(bookmark));
            Promise.all(requests.map(req => new Promise((res, rej) => {
                req.onsuccess = () => res(undefined);
                req.onerror = () => rej(req.error);
            }))).then(() => resolve()).catch(reject);
        });
    }
    // Get cached bookmarks
    async getCachedBookmarks() {
        if (!this.db)
            await this.initializeDatabase();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['bookmarks'], 'readonly');
            const store = transaction.objectStore('bookmarks');
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
    // Clear cached bookmarks
    async clearCachedBookmarks() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['bookmarks'], 'readwrite');
            const store = transaction.objectStore('bookmarks');
            const request = store.clear();
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }
    // Check if we're online
    isOnline() {
        return this.syncStatus.isOnline;
    }
    // Force sync
    async forceSync() {
        await this.performSync();
    }
    // Clear all cached data
    async clearCache() {
        if (!this.db)
            return;
        const stores = ['cachedData', 'bookmarks'];
        for (const storeName of stores) {
            await new Promise((resolve, reject) => {
                const transaction = this.db.transaction([storeName], 'readwrite');
                const store = transaction.objectStore(storeName);
                const request = store.clear();
                request.onsuccess = () => resolve();
                request.onerror = () => reject(request.error);
            });
        }
        console.log('🗑️ Cache cleared');
    }
    // Notify sync callbacks
    notifySyncCallbacks() {
        this.syncCallbacks.forEach(callback => {
            try {
                callback(this.getSyncStatus());
            }
            catch (error) {
                console.error('❌ Sync callback failed:', error);
            }
        });
    }
    // Cleanup
    destroy() {
        if (this.db) {
            this.db.close();
            this.db = null;
        }
        this.syncCallbacks = [];
    }
}
// Export singleton instance
export const offlineManager = new OfflineManager();
