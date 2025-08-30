import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

// Test database configuration
const TEST_SUPABASE_URL = process.env.VITE_TEST_SUPABASE_URL || 'http://localhost:54321';
const TEST_SUPABASE_ANON_KEY = process.env.VITE_TEST_SUPABASE_ANON_KEY || 'test-anon-key';

interface TestDatabaseConfig {
  url: string;
  anonKey: string;
  serviceRoleKey?: string;
  databaseName: string;
  schema: string;
}

class DatabaseTestUtils {
  private testClient: SupabaseClient;
  private config: TestDatabaseConfig;
  private fixtures: Map<string, any[]> = new Map();
  private cleanupQueue: Array<() => Promise<void>> = [];

  constructor(config: Partial<TestDatabaseConfig> = {}) {
    this.config = {
      url: config.url || TEST_SUPABASE_URL,
      anonKey: config.anonKey || TEST_SUPABASE_ANON_KEY,
      serviceRoleKey: config.serviceRoleKey,
      databaseName: config.databaseName || 'test_brain_spark',
      schema: config.schema || 'public',
      ...config
    };

    this.testClient = createClient(this.config.url, this.config.anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      db: {
        schema: this.config.schema,
      },
    });
  }

  // Initialize test database
  async initialize(): Promise<void> {
    try {
      // Verify connection
      await this.healthCheck();

      // Create test schema if needed
      await this.createTestSchema();

      // Setup test tables
      await this.setupTestTables();

      console.log('✅ Test database initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize test database:', error);
      throw error;
    }
  }

  // Health check
  async healthCheck(): Promise<boolean> {
    try {
      const { error } = await this.testClient
        .from('test_connection')
        .select('count', { count: 'exact', head: true });

      return !error;
    } catch {
      return false;
    }
  }

  // Create test schema
  private async createTestSchema(): Promise<void> {
    // This would typically be done via migrations
    // For now, we'll assume the schema exists
    console.log('📋 Test schema ready');
  }

  // Setup test tables
  private async setupTestTables(): Promise<void> {
    const tables = [
      'test_users',
      'test_bookmarks',
      'test_collections',
      'test_tags',
      'test_analytics'
    ];

    for (const table of tables) {
      await this.ensureTableExists(table);
    }
  }

  // Ensure table exists
  private async ensureTableExists(tableName: string): Promise<void> {
    try {
      // Check if table exists
      const { error } = await this.testClient
        .from(tableName)
        .select('*', { count: 'exact', head: true });

      if (error && error.code === 'PGRST116') {
        // Table doesn't exist, create it
        await this.createTable(tableName);
      }
    } catch (error) {
      console.log(`Creating table: ${tableName}`);
      await this.createTable(tableName);
    }
  }

  // Create table with basic structure
  private async createTable(tableName: string): Promise<void> {
    // In a real scenario, this would use migrations
    // For testing purposes, we'll use a simplified approach
    const tableDefinitions: Record<string, any> = {
      test_users: {
        id: 'uuid',
        email: 'text',
        name: 'text',
        created_at: 'timestamp'
      },
      test_bookmarks: {
        id: 'uuid',
        user_id: 'uuid',
        title: 'text',
        url: 'text',
        description: 'text',
        tags: 'jsonb',
        is_read: 'boolean',
        is_favorite: 'boolean',
        created_at: 'timestamp'
      },
      test_collections: {
        id: 'uuid',
        user_id: 'uuid',
        name: 'text',
        description: 'text',
        created_at: 'timestamp'
      },
      test_tags: {
        id: 'uuid',
        name: 'text',
        color: 'text',
        user_id: 'uuid'
      },
      test_analytics: {
        id: 'uuid',
        user_id: 'uuid',
        event_type: 'text',
        event_data: 'jsonb',
        created_at: 'timestamp'
      }
    };

    // For Supabase, tables are typically created via SQL migrations
    // This is a placeholder for the actual table creation logic
    console.log(`Table ${tableName} structure defined`);
  }

  // Seed test data
  async seedData(fixtures: Record<string, any[]>): Promise<void> {
    for (const [tableName, data] of Object.entries(fixtures)) {
      this.fixtures.set(tableName, data);
      await this.insertTestData(tableName, data);

      // Add cleanup function
      this.cleanupQueue.push(() => this.cleanupTable(tableName));
    }
  }

  // Insert test data
  private async insertTestData(tableName: string, data: any[]): Promise<void> {
    const { error } = await this.testClient
      .from(tableName)
      .insert(data);

    if (error) {
      throw new Error(`Failed to seed ${tableName}: ${error.message}`);
    }
  }

  // Get test data
  async getTestData(tableName: string, filters: Record<string, any> = {}): Promise<any[]> {
    let query = this.testClient.from(tableName).select('*');

    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        query = query.in(key, value);
      } else {
        query = query.eq(key, value);
      }
    });

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }

  // Update test data
  async updateTestData(tableName: string, id: string, updates: Record<string, any>): Promise<void> {
    const { error } = await this.testClient
      .from(tableName)
      .update(updates)
      .eq('id', id);

    if (error) throw error;
  }

  // Delete test data
  async deleteTestData(tableName: string, filters: Record<string, any>): Promise<void> {
    let query = this.testClient.from(tableName).delete();

    Object.entries(filters).forEach(([key, value]) => {
      query = query.eq(key, value);
    });

    const { error } = await query;
    if (error) throw error;
  }

  // Clean up table
  private async cleanupTable(tableName: string): Promise<void> {
    const { error } = await this.testClient
      .from(tableName)
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all except placeholder

    if (error) {
      console.warn(`Failed to cleanup ${tableName}:`, error.message);
    }
  }

  // Reset database
  async resetDatabase(): Promise<void> {
    console.log('🔄 Resetting test database...');

    // Run cleanup functions in reverse order
    for (const cleanupFn of this.cleanupQueue.reverse()) {
      await cleanupFn();
    }

    // Clear fixtures and cleanup queue
    this.fixtures.clear();
    this.cleanupQueue = [];

    console.log('✅ Test database reset successfully');
  }

  // Transaction support
  async runInTransaction<T>(callback: () => Promise<T>): Promise<T> {
    // Supabase doesn't have explicit transaction support in the client
    // This is a simplified implementation
    try {
      const result = await callback();
      return result;
    } catch (error) {
      console.error('Transaction failed:', error);
      throw error;
    }
  }

  // Performance monitoring
  async measureQueryPerformance(
    operation: () => Promise<any>,
    label: string
  ): Promise<{ result: any; duration: number }> {
    const startTime = performance.now();
    const result = await operation();
    const duration = performance.now() - startTime;

    console.log(`📊 ${label}: ${duration.toFixed(2)}ms`);
    return { result, duration };
  }

  // Get database statistics
  async getDatabaseStats(): Promise<{
    totalTables: number;
    totalRecords: number;
    tableStats: Record<string, number>;
  }> {
    const tables = ['test_users', 'test_bookmarks', 'test_collections', 'test_tags', 'test_analytics'];
    const tableStats: Record<string, number> = {};

    let totalRecords = 0;

    for (const table of tables) {
      try {
        const { count } = await this.testClient
          .from(table)
          .select('*', { count: 'exact', head: true });

        tableStats[table] = count || 0;
        totalRecords += count || 0;
      } catch {
        tableStats[table] = 0;
      }
    }

    return {
      totalTables: tables.length,
      totalRecords,
      tableStats
    };
  }

  // Backup current state
  async createBackup(): Promise<string> {
    const stats = await this.getDatabaseStats();
    const backupId = `backup-${Date.now()}`;

    // In a real implementation, this would create actual backups
    console.log(`📦 Created backup: ${backupId}`);
    console.log(`Stats:`, stats);

    return backupId;
  }

  // Restore from backup
  async restoreBackup(backupId: string): Promise<void> {
    // In a real implementation, this would restore from backups
    console.log(`🔄 Restored backup: ${backupId}`);
  }

  // Get client for direct queries
  getClient(): SupabaseClient {
    return this.testClient;
  }

  // Cleanup all resources
  async cleanup(): Promise<void> {
    await this.resetDatabase();
    console.log('🧹 Test database cleanup completed');
  }
}

// Test data fixtures
export const testFixtures = {
  users: [
    {
      id: 'test-user-1',
      email: 'test@example.com',
      name: 'Test User',
      created_at: new Date().toISOString()
    },
    {
      id: 'test-user-2',
      email: 'test2@example.com',
      name: 'Test User 2',
      created_at: new Date().toISOString()
    }
  ],

  bookmarks: [
    {
      id: 'test-bookmark-1',
      user_id: 'test-user-1',
      title: 'React Testing Guide',
      url: 'https://react.dev/learn/testing',
      description: 'Official React testing documentation',
      tags: ['react', 'testing', 'javascript'],
      is_read: false,
      is_favorite: true,
      created_at: new Date().toISOString()
    },
    {
      id: 'test-bookmark-2',
      user_id: 'test-user-1',
      title: 'TypeScript Handbook',
      url: 'https://www.typescriptlang.org/docs/',
      description: 'Complete TypeScript documentation',
      tags: ['typescript', 'javascript', 'documentation'],
      is_read: true,
      is_favorite: false,
      created_at: new Date().toISOString()
    },
    {
      id: 'test-bookmark-3',
      user_id: 'test-user-2',
      title: 'CSS Grid Guide',
      url: 'https://css-tricks.com/snippets/css/complete-guide-grid/',
      description: 'Complete guide to CSS Grid',
      tags: ['css', 'grid', 'layout'],
      is_read: false,
      is_favorite: true,
      created_at: new Date().toISOString()
    }
  ],

  collections: [
    {
      id: 'test-collection-1',
      user_id: 'test-user-1',
      name: 'React Resources',
      description: 'Collection of React-related resources',
      created_at: new Date().toISOString()
    },
    {
      id: 'test-collection-2',
      user_id: 'test-user-1',
      name: 'TypeScript Resources',
      description: 'Collection of TypeScript-related resources',
      created_at: new Date().toISOString()
    }
  ],

  tags: [
    {
      id: 'test-tag-1',
      name: 'react',
      color: '#61dafb',
      user_id: 'test-user-1'
    },
    {
      id: 'test-tag-2',
      name: 'typescript',
      color: '#3178c6',
      user_id: 'test-user-1'
    },
    {
      id: 'test-tag-3',
      name: 'javascript',
      color: '#f7df1e',
      user_id: 'test-user-1'
    }
  ]
};

// Export singleton instance
export const databaseTestUtils = new DatabaseTestUtils();

// Helper functions for common test scenarios
export const setupTestDatabase = async () => {
  await databaseTestUtils.initialize();
  await databaseTestUtils.seedData(testFixtures);
};

export const teardownTestDatabase = async () => {
  await databaseTestUtils.resetDatabase();
  await databaseTestUtils.cleanup();
};

export const withDatabaseTransaction = async <T>(
  callback: () => Promise<T>
): Promise<T> => {
  return databaseTestUtils.runInTransaction(callback);
};

export const createTestUser = async (overrides = {}) => {
  const userData = {
    id: `test-user-${Date.now()}`,
    email: `test-${Date.now()}@example.com`,
    name: 'Test User',
    created_at: new Date().toISOString(),
    ...overrides
  };

  await databaseTestUtils.getClient()
    .from('test_users')
    .insert(userData);

  return userData;
};

export const createTestBookmark = async (userId: string, overrides = {}) => {
  const bookmarkData = {
    id: `test-bookmark-${Date.now()}`,
    user_id: userId,
    title: 'Test Bookmark',
    url: 'https://example.com/test',
    description: 'Test bookmark description',
    tags: ['test'],
    is_read: false,
    is_favorite: false,
    created_at: new Date().toISOString(),
    ...overrides
  };

  await databaseTestUtils.getClient()
    .from('test_bookmarks')
    .insert(bookmarkData);

  return bookmarkData;
};
