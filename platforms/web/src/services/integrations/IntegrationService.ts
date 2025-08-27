// Brain Spark Integration Service
// Handles third-party service integrations, webhooks, and API endpoints

import type { Bookmark, Collection, WebhookEvent, RSSFeed } from '../../types';

interface IntegrationServiceConfig {
  pocket: {
    consumerKey: string;
    accessToken?: string;
  };
  instapaper: {
    username: string;
    password: string;
  };
  raindrop: {
    token: string;
  };
  webhooks: {
    enabled: boolean;
    endpoints: string[];
  };
  rss: {
    enabled: boolean;
    feeds: RSSFeed[];
  };
}

class IntegrationService {
  private config: IntegrationServiceConfig;
  private webhookQueue: WebhookEvent[] = [];
  private isProcessingWebhooks = false;

  constructor(config: IntegrationServiceConfig) {
    this.config = config;
    this.startWebhookProcessor();
  }

  // Pocket Integration
  async syncFromPocket(): Promise<Bookmark[]> {
    if (!this.config.pocket.consumerKey || !this.config.pocket.accessToken) {
      throw new Error('Pocket integration not configured');
    }

    try {
      const response = await fetch('https://getpocket.com/v3/get', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Accept': 'application/json'
        },
        body: JSON.stringify({
          consumer_key: this.config.pocket.consumerKey,
          access_token: this.config.pocket.accessToken,
          state: 'all',
          sort: 'newest',
          detailType: 'complete'
        })
      });

      if (!response.ok) {
        throw new Error('Failed to fetch from Pocket');
      }

      const data = await response.json();
      const bookmarks: Bookmark[] = [];

      for (const [id, item] of Object.entries(data.list)) {
        const pocketItem = item as any;
        if (pocketItem.status === '0') continue; // Skip deleted items

        bookmarks.push({
          id: `pocket-${id}`,
          user_id: '',
          url: pocketItem.given_url || pocketItem.resolved_url,
          title: pocketItem.given_title || pocketItem.resolved_title,
          description: pocketItem.excerpt || '',
          tags: pocketItem.tags ? Object.keys(pocketItem.tags) : [],
          is_thread: false,
          created_at: new Date(parseInt(pocketItem.time_added) * 1000).toISOString(),
          updated_at: new Date(parseInt(pocketItem.time_added) * 1000).toISOString(),
          metadata: {
            word_count: pocketItem.word_count,
            domain: pocketItem.domain_metadata?.name
          }
        });
      }

      return bookmarks;
    } catch (error) {
      console.error('Pocket sync failed:', error);
      throw error;
    }
  }

  // Instapaper Integration
  async syncFromInstapaper(): Promise<Bookmark[]> {
    if (!this.config.instapaper.username || !this.config.instapaper.password) {
      throw new Error('Instapaper integration not configured');
    }

    try {
      const credentials = btoa(`${this.config.instapaper.username}:${this.config.instapaper.password}`);
      
      const response = await fetch('https://www.instapaper.com/api/1/bookmarks/list', {
        headers: {
          'Authorization': `Basic ${credentials}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch from Instapaper');
      }

      const data = await response.json();
      const bookmarks: Bookmark[] = [];

      data.forEach((item: any) => {
        bookmarks.push({
          id: `instapaper-${item.bookmark_id}`,
          user_id: '',
          url: item.url,
          title: item.title,
          description: item.description || '',
          tags: [],
          is_thread: false,
          created_at: new Date(item.time * 1000).toISOString(),
          updated_at: new Date(item.time * 1000).toISOString(),
          metadata: {
            word_count: undefined,
            reading_time: undefined
          }
        });
      });

      return bookmarks;
    } catch (error) {
      console.error('Instapaper sync failed:', error);
      throw error;
    }
  }

  // Raindrop.io Integration
  async syncFromRaindrop(): Promise<Bookmark[]> {
    if (!this.config.raindrop.token) {
      throw new Error('Raindrop integration not configured');
    }

    try {
      const response = await fetch('https://api.raindrop.io/rest/v1/raindrops', {
        headers: {
          'Authorization': `Bearer ${this.config.raindrop.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch from Raindrop');
      }

      const data = await response.json();
      const bookmarks: Bookmark[] = [];

      data.items.forEach((item: any) => {
        bookmarks.push({
          id: `raindrop-${item._id}`,
          user_id: '',
          url: item.link,
          title: item.title,
          description: item.excerpt || '',
          tags: item.tags || [],
          is_thread: false,
          created_at: new Date(item.created).toISOString(),
          updated_at: new Date(item.created).toISOString(),
          metadata: {
            domain: item.domain
          }
        });
      });

      return bookmarks;
    } catch (error) {
      console.error('Raindrop sync failed:', error);
      throw error;
    }
  }

  // RSS Feed Monitoring
  async monitorRSSFeeds(): Promise<Bookmark[]> {
    if (!this.config.rss.enabled || !this.config.rss.feeds.length) {
      return [];
    }

    const bookmarks: Bookmark[] = [];

    for (const feed of this.config.rss.feeds) {
      try {
        const response = await fetch(feed.url);
        if (!response.ok) continue;

        const text = await response.text();
        const parser = new DOMParser();
        const xml = parser.parseFromString(text, 'text/xml');
        
        const items = xml.querySelectorAll('item');
        
        items.forEach((item, index) => {
          const title = item.querySelector('title')?.textContent || '';
          const link = item.querySelector('link')?.textContent || '';
          const description = item.querySelector('description')?.textContent || '';
          const pubDate = item.querySelector('pubDate')?.textContent || '';
          
          if (link && title) {
            bookmarks.push({
              id: `rss-${feed.id}-${index}`,
              user_id: '',
              url: link,
              title: title,
              description: description,
              tags: [],
              is_thread: false,
              created_at: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
              updated_at: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
              metadata: {}
            });
          }
        });
      } catch (error) {
        console.error(`RSS feed monitoring failed for ${feed.url}:`, error);
      }
    }

    return bookmarks;
  }

  // Webhook Management
  async sendWebhook(event: WebhookEvent): Promise<void> {
    if (!this.config.webhooks.enabled || !this.config.webhooks.endpoints.length) {
      return;
    }

    this.webhookQueue.push(event);
    this.processWebhookQueue();
  }

  private async processWebhookQueue(): Promise<void> {
    if (this.isProcessingWebhooks || this.webhookQueue.length === 0) {
      return;
    }

    this.isProcessingWebhooks = true;

    while (this.webhookQueue.length > 0) {
      const event = this.webhookQueue.shift();
      if (!event) continue;

      const promises = this.config.webhooks.endpoints.map(async (endpoint) => {
        try {
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Brain-Spark-Event': event.type,
              'X-Brain-Spark-Timestamp': new Date().toISOString()
            },
            body: JSON.stringify(event)
          });

          if (!response.ok) {
            console.error(`Webhook failed for ${endpoint}:`, response.status);
          }
        } catch (error) {
          console.error(`Webhook error for ${endpoint}:`, error);
        }
      });

      await Promise.allSettled(promises);
    }

    this.isProcessingWebhooks = false;
  }

  private startWebhookProcessor(): void {
    // Process webhook queue every 5 seconds
    setInterval(() => {
      this.processWebhookQueue();
    }, 5000);
  }

  // Browser Bookmark Import
  async importBrowserBookmarks(file: File): Promise<Bookmark[]> {
    const text = await file.text();
    const bookmarks: Bookmark[] = [];

    try {
      if (file.name.endsWith('.html')) {
        // Chrome/Firefox bookmark export format
        const parser = new DOMParser();
        const doc = parser.parseFromString(text, 'text/html');
        const links = doc.querySelectorAll('a');

        links.forEach((link, index) => {
          const href = link.getAttribute('href');
          const title = link.textContent?.trim();
          const addDate = link.getAttribute('add_date');
          const tags = link.getAttribute('tags');

          if (href && title) {
            bookmarks.push({
              id: `browser-${index}`,
              user_id: '',
              url: href,
              title: title,
              description: '',
              tags: tags ? tags.split(',') : [],
              is_thread: false,
              created_at: addDate ? new Date(parseInt(addDate) * 1000).toISOString() : new Date().toISOString(),
              updated_at: addDate ? new Date(parseInt(addDate) * 1000).toISOString() : new Date().toISOString(),
              metadata: {}
            });
          }
        });
      } else if (file.name.endsWith('.json')) {
        // JSON format
        const data = JSON.parse(text);
        const items = Array.isArray(data) ? data : data.bookmarks || [];

        items.forEach((item: any, index: number) => {
          bookmarks.push({
            id: `import-${index}`,
            user_id: '',
            url: item.url || item.href,
            title: item.title || item.name || 'Untitled',
            description: item.description || item.notes || '',
            tags: item.tags || [],
            is_thread: false,
            created_at: item.created_at || new Date().toISOString(),
            updated_at: item.updated_at || item.created_at || new Date().toISOString(),
            metadata: {}
          });
        });
      }
    } catch (error) {
      console.error('Browser bookmark import failed:', error);
      throw error;
    }

    return bookmarks;
  }

  private getBookmarkFolder(link: Element): string {
    let parent = link.parentElement;
    const folders: string[] = [];

    while (parent) {
      if (parent.tagName === 'H3') {
        folders.unshift(parent.textContent?.trim() || '');
      }
      parent = parent.parentElement;
    }

    return folders.join(' > ');
  }

  // API Rate Limiting
  private rateLimitMap = new Map<string, { count: number; resetTime: number }>();

  private async checkRateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
    const now = Date.now();
    const record = this.rateLimitMap.get(key);

    if (!record || now > record.resetTime) {
      this.rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
      return true;
    }

    if (record.count >= limit) {
      return false;
    }

    record.count++;
    return true;
  }

  // Public API endpoints for external integrations
  async handleExternalAPIRequest(endpoint: string, method: string, data?: any): Promise<any> {
    const rateLimitKey = `api-${endpoint}`;
    const allowed = await this.checkRateLimit(rateLimitKey, 100, 60000); // 100 requests per minute

    if (!allowed) {
      throw new Error('Rate limit exceeded');
    }

    switch (endpoint) {
      case '/bookmarks':
        if (method === 'POST') {
          return this.createBookmarkFromExternal(data);
        } else if (method === 'GET') {
          return this.getBookmarksForExternal(data);
        }
        break;

      case '/collections':
        if (method === 'GET') {
          return this.getCollectionsForExternal();
        }
        break;

      case '/webhook':
        if (method === 'POST') {
          return this.handleIncomingWebhook(data);
        }
        break;

      default:
        throw new Error('Unknown endpoint');
    }
  }

  private async createBookmarkFromExternal(data: any): Promise<Bookmark> {
    // Validate and create bookmark from external source
    const bookmark: Bookmark = {
      id: `external-${Date.now()}`,
      user_id: '',
      url: data.url,
      title: data.title || 'Untitled',
      description: data.description || '',
      tags: data.tags || [],
      is_thread: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      metadata: {}
    };

    // Send webhook notification
    await this.sendWebhook({
      id: `webhook-${Date.now()}`,
      type: 'bookmark.created',
      payload: { bookmark },
      timestamp: new Date().toISOString(),
      processed: false
    });

    return bookmark;
  }

  private async getBookmarksForExternal(_filters: any): Promise<Bookmark[]> {
    // Return bookmarks with optional filtering
    return []; // Implementation would fetch from database
  }

  private async getCollectionsForExternal(): Promise<Collection[]> {
    // Return collections for external integrations
    return []; // Implementation would fetch from database
  }

  private async handleIncomingWebhook(data: any): Promise<void> {
    // Handle incoming webhooks from external services
    console.log('Incoming webhook:', data);
    
    // Process webhook based on type
    switch (data.type) {
      case 'bookmark.created':
        // Handle bookmark creation from external service
        break;
      case 'collection.updated':
        // Handle collection updates from external service
        break;
      default:
        console.log('Unknown webhook type:', data.type);
    }
  }

  // Configuration management
  updateConfig(newConfig: Partial<IntegrationServiceConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  getConfig(): IntegrationServiceConfig {
    return this.config;
  }
}

export default IntegrationService;
