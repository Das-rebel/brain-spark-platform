// Brain Spark Performance Monitor
// Tracks Core Web Vitals, application performance, and user experience metrics
class PerformanceMonitor {
    config;
    metrics;
    observers;
    batchQueue = [];
    isFlushing = false;
    constructor(config) {
        this.config = config;
        this.metrics = this.initializeMetrics();
        this.observers = [];
        if (this.config.enabled && Math.random() < this.config.sampleRate) {
            this.initializeMonitoring();
        }
    }
    initializeMetrics() {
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
    initializeMonitoring() {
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
    observeLCP() {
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
    observeFID() {
        if ('PerformanceObserver' in window) {
            const observer = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                entries.forEach((entry) => {
                    // First Input Delay calculation
                    const fidEntry = entry; // Type assertion for PerformanceEventTiming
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
    observeCLS() {
        if ('PerformanceObserver' in window) {
            let clsValue = 0;
            const observer = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                entries.forEach((entry) => {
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
    observeFCP() {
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
    observePageLoad() {
        window.addEventListener('load', () => {
            const navigation = performance.getEntriesByType('navigation')[0];
            if (navigation) {
                this.metrics.ttfb = navigation.responseStart - navigation.requestStart;
                this.metrics.pageLoadTime = navigation.loadEventEnd - navigation.loadEventStart;
                this.recordMetric('ttfb', this.metrics.ttfb);
                this.recordMetric('pageLoadTime', this.metrics.pageLoadTime);
            }
        });
    }
    // Memory Usage Monitoring
    observeMemoryUsage() {
        if ('memory' in performance) {
            const memory = performance.memory;
            this.metrics.memoryUsage = memory.usedJSHeapSize;
            setInterval(() => {
                this.metrics.memoryUsage = memory.usedJSHeapSize;
                this.recordMetric('memoryUsage', memory.usedJSHeapSize);
            }, 30000); // Every 30 seconds
        }
    }
    // API Performance Interception
    interceptAPICalls() {
        const originalFetch = window.fetch;
        window.fetch = async (...args) => {
            const startTime = performance.now();
            const url = args[0];
            try {
                const response = await originalFetch(...args);
                const endTime = performance.now();
                const duration = endTime - startTime;
                this.metrics.apiResponseTime[url] = duration;
                this.recordMetric('apiResponseTime', { url, duration });
                return response;
            }
            catch (error) {
                const endTime = performance.now();
                const duration = endTime - startTime;
                this.recordMetric('apiError', { url, duration, error: error instanceof Error ? error.message : 'Unknown error' });
                throw error;
            }
        };
    }
    // Component Render Time Monitoring
    trackComponentRender(componentName, renderTime) {
        this.metrics.componentRenderTime[componentName] = renderTime;
        this.recordMetric('componentRender', { component: componentName, time: renderTime });
    }
    // User Interaction Tracking
    trackUserInteraction(interactionType, duration) {
        this.metrics.interactionTime = duration;
        this.recordMetric('userInteraction', { type: interactionType, duration });
    }
    // Error Rate Tracking
    trackError(error, context) {
        this.metrics.errorRate += 1;
        this.recordMetric('error', {
            message: error.message,
            stack: error.stack,
            context
        });
    }
    // Bundle Size Tracking
    trackBundleSize(size) {
        this.metrics.bundleSize = size;
        this.recordMetric('bundleSize', size);
    }
    // Record individual metric
    recordMetric(type, value) {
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
    getSessionId() {
        let sessionId = sessionStorage.getItem('brain-spark-session-id');
        if (!sessionId) {
            sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            sessionStorage.setItem('brain-spark-session-id', sessionId);
        }
        return sessionId;
    }
    // Flush metrics to server
    async flushMetrics() {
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
        }
        catch (error) {
            console.error('Failed to send performance metrics:', error);
            // Re-add metrics to queue for retry
            this.batchQueue.unshift(...metrics);
        }
        finally {
            this.isFlushing = false;
        }
    }
    // Start periodic flushing
    startPeriodicFlush() {
        setInterval(() => {
            this.flushMetrics();
        }, this.config.flushInterval);
    }
    // Get current metrics
    getMetrics() {
        return { ...this.metrics };
    }
    // Get Core Web Vitals score
    getCoreWebVitalsScore() {
        const getLCPScore = (lcp) => {
            if (lcp <= 2500)
                return 'good';
            if (lcp <= 4000)
                return 'needs-improvement';
            return 'poor';
        };
        const getFIDScore = (fid) => {
            if (fid <= 100)
                return 'good';
            if (fid <= 300)
                return 'needs-improvement';
            return 'poor';
        };
        const getCLSScore = (cls) => {
            if (cls <= 0.1)
                return 'good';
            if (cls <= 0.25)
                return 'needs-improvement';
            return 'poor';
        };
        return {
            lcp: getLCPScore(this.metrics.lcp),
            fid: getFIDScore(this.metrics.fid),
            cls: getCLSScore(this.metrics.cls),
        };
    }
    // Generate performance report
    generateReport() {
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
    destroy() {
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
