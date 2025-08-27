// Brain Spark Performance Monitor
// Tracks Core Web Vitals, application performance, and user experience metrics

interface PerformanceMetrics {
  // Core Web Vitals
  lcp: number; // Largest Contentful Paint
  fid: number; // First Input Delay
  cls: number; // Cumulative Layout Shift
  ttfb: number; // Time to First Byte
  fcp: number; // First Contentful Paint
  
  // Application Metrics
  componentRenderTime: { [component: string]: number };
  apiResponseTime: { [endpoint: string]: number };
  memoryUsage: number;
  bundleSize: number;
  
  // User Experience Metrics
  pageLoadTime: number;
  interactionTime: number;
  errorRate: number;
  userSessions: number;
}

interface PerformanceConfig {
  enabled: boolean;
  sampleRate: number; // 0-1, percentage of users to track
  endpoint: string;
  batchSize: number;
  flushInterval: number;
}

class PerformanceMonitor {
  private config: PerformanceConfig;
  private metrics: PerformanceMetrics;
  private observers: PerformanceObserver[];
  private batchQueue: any[] = [];
  private isFlushing = false;

  constructor(config: PerformanceConfig) {
    this.config = config;
    this.metrics = this.initializeMetrics();
    this.observers = [];
    
    if (this.config.enabled && Math.random() < this.config.sampleRate) {
      this.initializeMonitoring();
    }
  }

  private initializeMetrics(): PerformanceMetrics {
    return {
      lcp: 0,
      fid: 0,
      cls: 0,
      ttfb: 0,
      fcp: 0,
      componentRenderTime: {},
      apiResponseTime: {},
      memoryUsage: 0,
      bundleSize: 0,
      pageLoadTime: 0,
      interactionTime: 0,
      errorRate: 0,
      userSessions: 0,
    };
  }

  private initializeMonitoring(): void {
    // Monitor Core Web Vitals
    this.observeLCP();
    this.observeFID();
    this.observeCLS();
    this.observeFCP();
    
    // Monitor page load performance
    this.observePageLoad();
    
    // Monitor memory usage
    this.observeMemoryUsage();
    
    // Monitor API performance
    this.interceptAPICalls();
    
    // Monitor component render times
    // Component rendering will be tracked manually via trackComponentRender method
    
    // Start periodic flushing
    this.startPeriodicFlush();
  }

  // Largest Contentful Paint
  private observeLCP(): void {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        this.metrics.lcp = lastEntry.startTime;
        this.recordMetric('lcp', lastEntry.startTime);
      });
      
      observer.observe({ entryTypes: ['largest-contentful-paint'] });
      this.observers.push(observer);
    }
  }

  // First Input Delay
  private observeFID(): void {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          // First Input Delay calculation
          const fidEntry = entry as any; // Type assertion for PerformanceEventTiming
          if (fidEntry.processingStart) {
            this.metrics.fid = fidEntry.processingStart - entry.startTime;
            this.recordMetric('fid', this.metrics.fid);
          }
        });
      });
      
      observer.observe({ entryTypes: ['first-input'] });
      this.observers.push(observer);
    }
  }

  // Cumulative Layout Shift
  private observeCLS(): void {
    if ('PerformanceObserver' in window) {
      let clsValue = 0;
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        });
        this.metrics.cls = clsValue;
        this.recordMetric('cls', clsValue);
      });
      
      observer.observe({ entryTypes: ['layout-shift'] });
      this.observers.push(observer);
    }
  }

  // First Contentful Paint
  private observeFCP(): void {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const firstEntry = entries[0];
        this.metrics.fcp = firstEntry.startTime;
        this.recordMetric('fcp', firstEntry.startTime);
      });
      
      observer.observe({ entryTypes: ['paint'] });
      this.observers.push(observer);
    }
  }

  // Page Load Performance
  private observePageLoad(): void {
    window.addEventListener('load', () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      if (navigation) {
        this.metrics.ttfb = navigation.responseStart - navigation.requestStart;
        this.metrics.pageLoadTime = navigation.loadEventEnd - navigation.loadEventStart;
        
        this.recordMetric('ttfb', this.metrics.ttfb);
        this.recordMetric('pageLoadTime', this.metrics.pageLoadTime);
      }
    });
  }

  // Memory Usage Monitoring
  private observeMemoryUsage(): void {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      this.metrics.memoryUsage = memory.usedJSHeapSize;
      
      setInterval(() => {
        this.metrics.memoryUsage = memory.usedJSHeapSize;
        this.recordMetric('memoryUsage', memory.usedJSHeapSize);
      }, 30000); // Every 30 seconds
    }
  }

  // API Performance Interception
  private interceptAPICalls(): void {
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const startTime = performance.now();
      const url = args[0] as string;
      
      try {
        const response = await originalFetch(...args);
        const endTime = performance.now();
        const duration = endTime - startTime;
        
        this.metrics.apiResponseTime[url] = duration;
        this.recordMetric('apiResponseTime', { url, duration });
        
        return response;
      } catch (error) {
        const endTime = performance.now();
        const duration = endTime - startTime;
        
        this.recordMetric('apiError', { url, duration, error: error instanceof Error ? error.message : 'Unknown error' });
        throw error;
      }
    };
  }

  // Component Render Time Monitoring
  public trackComponentRender(componentName: string, renderTime: number): void {
    this.metrics.componentRenderTime[componentName] = renderTime;
    this.recordMetric('componentRender', { component: componentName, time: renderTime });
  }

  // User Interaction Tracking
  public trackUserInteraction(interactionType: string, duration: number): void {
    this.metrics.interactionTime = duration;
    this.recordMetric('userInteraction', { type: interactionType, duration });
  }

  // Error Rate Tracking
  public trackError(error: Error, context?: string): void {
    this.metrics.errorRate += 1;
    this.recordMetric('error', { 
      message: error.message, 
      stack: error.stack, 
      context 
    });
  }

  // Bundle Size Tracking
  public trackBundleSize(size: number): void {
    this.metrics.bundleSize = size;
    this.recordMetric('bundleSize', size);
  }

  // Record individual metric
  private recordMetric(type: string, value: any): void {
    const metric = {
      type,
      value,
      timestamp: Date.now(),
      url: window.location.href,
      userAgent: navigator.userAgent,
      sessionId: this.getSessionId(),
    };

    this.batchQueue.push(metric);

    if (this.batchQueue.length >= this.config.batchSize) {
      this.flushMetrics();
    }
  }

  // Get or create session ID
  private getSessionId(): string {
    let sessionId = sessionStorage.getItem('brain-spark-session-id');
    if (!sessionId) {
      sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem('brain-spark-session-id', sessionId);
    }
    return sessionId;
  }

  // Flush metrics to server
  private async flushMetrics(): Promise<void> {
    if (this.isFlushing || this.batchQueue.length === 0) {
      return;
    }

    this.isFlushing = true;
    const metrics = [...this.batchQueue];
    this.batchQueue = [];

    try {
      await fetch(this.config.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          metrics,
          timestamp: Date.now(),
          sessionId: this.getSessionId(),
        }),
      });
    } catch (error) {
      console.error('Failed to send performance metrics:', error);
      // Re-add metrics to queue for retry
      this.batchQueue.unshift(...metrics);
    } finally {
      this.isFlushing = false;
    }
  }

  // Start periodic flushing
  private startPeriodicFlush(): void {
    setInterval(() => {
      this.flushMetrics();
    }, this.config.flushInterval);
  }

  // Get current metrics
  public getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  // Get Core Web Vitals score
  public getCoreWebVitalsScore(): { lcp: string; fid: string; cls: string } {
    const getLCPScore = (lcp: number) => {
      if (lcp <= 2500) return 'good';
      if (lcp <= 4000) return 'needs-improvement';
      return 'poor';
    };

    const getFIDScore = (fid: number) => {
      if (fid <= 100) return 'good';
      if (fid <= 300) return 'needs-improvement';
      return 'poor';
    };

    const getCLSScore = (cls: number) => {
      if (cls <= 0.1) return 'good';
      if (cls <= 0.25) return 'needs-improvement';
      return 'poor';
    };

    return {
      lcp: getLCPScore(this.metrics.lcp),
      fid: getFIDScore(this.metrics.fid),
      cls: getCLSScore(this.metrics.cls),
    };
  }

  // Generate performance report
  public generateReport(): any {
    const scores = this.getCoreWebVitalsScore();
    const totalErrors = this.metrics.errorRate;
    const avgApiResponseTime = Object.values(this.metrics.apiResponseTime).reduce((a, b) => a + b, 0) / 
                              Object.keys(this.metrics.apiResponseTime).length || 0;

    return {
      coreWebVitals: {
        lcp: { value: this.metrics.lcp, score: scores.lcp },
        fid: { value: this.metrics.fid, score: scores.fid },
        cls: { value: this.metrics.cls, score: scores.cls },
        fcp: { value: this.metrics.fcp },
        ttfb: { value: this.metrics.ttfb },
      },
      applicationMetrics: {
        pageLoadTime: this.metrics.pageLoadTime,
        memoryUsage: this.metrics.memoryUsage,
        bundleSize: this.metrics.bundleSize,
        errorRate: totalErrors,
        avgApiResponseTime,
        componentRenderTimes: this.metrics.componentRenderTime,
      },
      userExperience: {
        interactionTime: this.metrics.interactionTime,
        userSessions: this.metrics.userSessions,
      },
      timestamp: Date.now(),
    };
  }

  // Cleanup observers
  public destroy(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.flushMetrics();
  }
}

// Create global instance
const performanceMonitor = new PerformanceMonitor({
  enabled: process.env.NODE_ENV === 'production',
  sampleRate: 0.1, // Track 10% of users
  endpoint: '/api/performance',
  batchSize: 10,
  flushInterval: 30000, // 30 seconds
});

export default performanceMonitor;
