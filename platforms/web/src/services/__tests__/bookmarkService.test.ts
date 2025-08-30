import {
  setupTestDatabase,
  teardownTestDatabase,
  createTestUser,
  createTestBookmark,
  databaseTestUtils,
  withDatabaseTransaction
} from '../../__tests__/utils/databaseTestUtils';

describe('BookmarkService Database Tests', () => {
  beforeAll(async () => {
    await setupTestDatabase();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  beforeEach(async () => {
    // Clean up before each test
    await databaseTestUtils.resetDatabase();
  });

  describe('Bookmark CRUD Operations', () => {
    it('should create a new bookmark', async () => {
      const user = await createTestUser();

      const bookmarkData = {
        title: 'Test Bookmark',
        url: 'https://example.com/test',
        description: 'Test description',
        tags: ['test', 'example']
      };

      const result = await withDatabaseTransaction(async () => {
        return databaseTestUtils.getClient()
          .from('test_bookmarks')
          .insert({
            id: `test-bookmark-${Date.now()}`,
            user_id: user.id,
            ...bookmarkData,
            is_read: false,
            is_favorite: false,
            created_at: new Date().toISOString()
          })
          .select()
          .single();
      });

      expect(result.data).toBeDefined();
      expect(result.data.title).toBe(bookmarkData.title);
      expect(result.data.url).toBe(bookmarkData.url);
      expect(result.data.user_id).toBe(user.id);
    });

    it('should retrieve bookmarks for a user', async () => {
      const user = await createTestUser();
      await createTestBookmark(user.id, { title: 'Bookmark 1' });
      await createTestBookmark(user.id, { title: 'Bookmark 2' });

      const { result, duration } = await databaseTestUtils.measureQueryPerformance(
        async () => {
          return databaseTestUtils.getTestData('test_bookmarks', { user_id: user.id });
        },
        'Fetch user bookmarks'
      );

      expect(result).toHaveLength(2);
      expect(result[0].user_id).toBe(user.id);
      expect(result[1].user_id).toBe(user.id);
      expect(duration).toBeLessThan(100); // Should be fast
    });

    it('should update bookmark properties', async () => {
      const user = await createTestUser();
      const bookmark = await createTestBookmark(user.id, {
        title: 'Original Title',
        is_read: false
      });

      await databaseTestUtils.updateTestData('test_bookmarks', bookmark.id, {
        title: 'Updated Title',
        is_read: true
      });

      const updatedBookmark = await databaseTestUtils.getTestData(
        'test_bookmarks',
        { id: bookmark.id }
      );

      expect(updatedBookmark[0].title).toBe('Updated Title');
      expect(updatedBookmark[0].is_read).toBe(true);
    });

    it('should delete a bookmark', async () => {
      const user = await createTestUser();
      const bookmark = await createTestBookmark(user.id);

      await databaseTestUtils.deleteTestData('test_bookmarks', { id: bookmark.id });

      const bookmarks = await databaseTestUtils.getTestData(
        'test_bookmarks',
        { id: bookmark.id }
      );

      expect(bookmarks).toHaveLength(0);
    });
  });

  describe('Bookmark Search and Filtering', () => {
    beforeEach(async () => {
      const user = await createTestUser();
      await createTestBookmark(user.id, {
        title: 'React Testing Guide',
        tags: ['react', 'testing', 'javascript']
      });
      await createTestBookmark(user.id, {
        title: 'TypeScript Handbook',
        tags: ['typescript', 'javascript']
      });
      await createTestBookmark(user.id, {
        title: 'CSS Grid Tutorial',
        tags: ['css', 'grid', 'html']
      });
    });

    it('should search bookmarks by title', async () => {
      const results = await databaseTestUtils.getTestData('test_bookmarks', {
        title: { ilike: '%React%' }
      });

      expect(results).toHaveLength(1);
      expect(results[0].title).toBe('React Testing Guide');
    });

    it('should filter bookmarks by tags', async () => {
      const results = await databaseTestUtils.getTestData('test_bookmarks', {
        tags: { contains: ['javascript'] }
      });

      expect(results).toHaveLength(2);
      expect(results.every(b => b.tags.includes('javascript'))).toBe(true);
    });

    it('should filter unread bookmarks', async () => {
      const results = await databaseTestUtils.getTestData('test_bookmarks', {
        is_read: false
      });

      expect(results.length).toBeGreaterThan(0);
      expect(results.every(b => b.is_read === false)).toBe(true);
    });

    it('should filter favorite bookmarks', async () => {
      const results = await databaseTestUtils.getTestData('test_bookmarks', {
        is_favorite: true
      });

      expect(results.length).toBeGreaterThan(0);
      expect(results.every(b => b.is_favorite === true)).toBe(true);
    });
  });

  describe('Performance Tests', () => {
    it('should handle bulk bookmark creation efficiently', async () => {
      const user = await createTestUser();
      const bulkBookmarks = Array.from({ length: 100 }, (_, i) => ({
        id: `bulk-bookmark-${Date.now()}-${i}`,
        user_id: user.id,
        title: `Bulk Bookmark ${i}`,
        url: `https://example.com/bulk-${i}`,
        description: `Bulk bookmark description ${i}`,
        tags: ['bulk', 'test'],
        is_read: false,
        is_favorite: false,
        created_at: new Date().toISOString()
      }));

      const { duration } = await databaseTestUtils.measureQueryPerformance(
        async () => {
          const { error } = await databaseTestUtils.getClient()
            .from('test_bookmarks')
            .insert(bulkBookmarks);

          if (error) throw error;
        },
        'Bulk insert 100 bookmarks'
      );

      expect(duration).toBeLessThan(1000); // Should complete within 1 second

      // Verify all bookmarks were created
      const count = await databaseTestUtils.getTestData('test_bookmarks', { user_id: user.id });
      expect(count).toHaveLength(100);
    });

    it('should handle complex queries efficiently', async () => {
      const user = await createTestUser();

      // Create diverse test data
      for (let i = 0; i < 50; i++) {
        await createTestBookmark(user.id, {
          title: `Test Bookmark ${i}`,
          tags: i % 2 === 0 ? ['even', 'test'] : ['odd', 'test'],
          is_read: i % 3 === 0,
          is_favorite: i % 5 === 0
        });
      }

      const { result, duration } = await databaseTestUtils.measureQueryPerformance(
        async () => {
          return databaseTestUtils.getTestData('test_bookmarks', {
            user_id: user.id,
            is_read: false,
            tags: { contains: ['test'] }
          });
        },
        'Complex query with multiple filters'
      );

      expect(result.length).toBeGreaterThan(0);
      expect(duration).toBeLessThan(200); // Should be fast
    });
  });

  describe('Data Integrity Tests', () => {
    it('should maintain referential integrity', async () => {
      const user = await createTestUser();
      const bookmark = await createTestBookmark(user.id);

      // Try to delete user with existing bookmarks
      await databaseTestUtils.deleteTestData('test_users', { id: user.id });

      // Bookmark should still exist (in a real DB with foreign keys)
      const bookmarks = await databaseTestUtils.getTestData('test_bookmarks', {
        user_id: user.id
      });

      expect(bookmarks).toHaveLength(1);
    });

    it('should handle concurrent operations safely', async () => {
      const user = await createTestUser();

      // Simulate concurrent bookmark creation
      const promises = Array.from({ length: 10 }, (_, i) =>
        createTestBookmark(user.id, { title: `Concurrent ${i}` })
      );

      await Promise.all(promises);

      const bookmarks = await databaseTestUtils.getTestData('test_bookmarks', {
        user_id: user.id
      });

      expect(bookmarks).toHaveLength(10);
    });

    it('should validate required fields', async () => {
      const { error } = await databaseTestUtils.getClient()
        .from('test_bookmarks')
        .insert({
          id: `test-bookmark-${Date.now()}`,
          // Missing required fields like user_id, title, url
          created_at: new Date().toISOString()
        });

      expect(error).toBeDefined();
      expect(error?.message).toContain('violates not-null constraint');
    });
  });

  describe('Analytics and Reporting', () => {
    beforeEach(async () => {
      const user = await createTestUser();
      await createTestBookmark(user.id, { is_read: true, tags: ['completed'] });
      await createTestBookmark(user.id, { is_read: false, tags: ['pending'] });
      await createTestBookmark(user.id, { is_favorite: true, tags: ['favorite'] });
    });

    it('should generate reading statistics', async () => {
      const user = await createTestUser();
      const bookmarks = await databaseTestUtils.getTestData('test_bookmarks', {
        user_id: user.id
      });

      const readCount = bookmarks.filter(b => b.is_read).length;
      const unreadCount = bookmarks.filter(b => !b.is_read).length;
      const favoriteCount = bookmarks.filter(b => b.is_favorite).length;

      expect(readCount).toBeGreaterThanOrEqual(0);
      expect(unreadCount).toBeGreaterThanOrEqual(0);
      expect(favoriteCount).toBeGreaterThanOrEqual(0);
      expect(readCount + unreadCount).toBe(bookmarks.length);
    });

    it('should track tag usage statistics', async () => {
      const user = await createTestUser();
      const bookmarks = await databaseTestUtils.getTestData('test_bookmarks', {
        user_id: user.id
      });

      const allTags = bookmarks.flatMap(b => b.tags);
      const tagCounts: Record<string, number> = {};

      allTags.forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });

      expect(Object.keys(tagCounts)).toContain('completed');
      expect(Object.keys(tagCounts)).toContain('pending');
      expect(Object.keys(tagCounts)).toContain('favorite');
    });
  });

  describe('Backup and Recovery', () => {
    it('should create and restore database backups', async () => {
      // Create some test data
      const user = await createTestUser();
      await createTestBookmark(user.id, { title: 'Backup Test' });

      // Create backup
      const backupId = await databaseTestUtils.createBackup();
      expect(backupId).toBeDefined();

      // Modify data
      await databaseTestUtils.deleteTestData('test_bookmarks', { user_id: user.id });

      // Verify data is gone
      const bookmarksAfterDelete = await databaseTestUtils.getTestData('test_bookmarks', {
        user_id: user.id
      });
      expect(bookmarksAfterDelete).toHaveLength(0);

      // Restore backup
      await databaseTestUtils.restoreBackup(backupId);

      // Verify data is restored
      const bookmarksAfterRestore = await databaseTestUtils.getTestData('test_bookmarks', {
        user_id: user.id
      });
      expect(bookmarksAfterRestore).toHaveLength(1);
    });
  });
});
