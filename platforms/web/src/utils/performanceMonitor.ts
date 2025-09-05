import React from 'react';

interface PerformanceMetrics {
  fps: number;
  memoryUsage?: number;
  renderTime: number;
  frameTime: number;
  timestamp: number;
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics[] = [];
  private maxMetrics = 60; // Keep 60 seconds of data
  private fpsHistory: number[] = [];
  private frameCount = 0;
  private lastTime = 0;
  private isMonitoring = false;
  private callbacks: ((metrics: PerformanceMetrics) => void)[] = [];

  start() {
    if (this.isMonitoring) return;
    this.isMonitoring = true;
    this.lastTime = performance.now();
    this.monitor();
  }

  stop() {
    this.isMonitoring = false;
  }

  private monitor = () => {
    if (!this.isMonitoring) return;

    const now = performance.now();
    const delta = now - this.lastTime;
    this.lastTime = now;

    // Calculate FPS
    const fps = 1000 / delta;
    this.fpsHistory.push(fps);

    if (this.fpsHistory.length > 60) {
      this.fpsHistory.shift();
    }

    const avgFps = this.fpsHistory.reduce((a, b) => a + b, 0) / this.fpsHistory.length;

    // Get memory usage if available
    const memory = (performance as any).memory;

    const metrics: PerformanceMetrics = {
      fps: Math.round(avgFps),
      memoryUsage: memory ? Math.round(memory.usedJSHeapSize / 1024 / 1024) : undefined,
      renderTime: delta,
      frameTime: delta,
      timestamp: now
    };

    this.metrics.push(metrics);
    if (this.metrics.length > this.maxMetrics) {
      this.metrics.shift();
    }

    this.callbacks.forEach(callback => callback(metrics));

    requestAnimationFrame(this.monitor);
  };

  onMetricsUpdate(callback: (metrics: PerformanceMetrics) => void) {
    this.callbacks.push(callback);
    return () => {
      const index = this.callbacks.indexOf(callback);
      if (index > -1) {
        this.callbacks.splice(index, 1);
      }
    };
  }

  getCurrentMetrics(): PerformanceMetrics | null {
    return this.metrics[this.metrics.length - 1] || null;
  }

  getAverageMetrics(seconds: number = 10): Partial<PerformanceMetrics> {
    const recentMetrics = this.metrics.slice(-seconds);
    if (recentMetrics.length === 0) return {};

    const avgFps = recentMetrics.reduce((sum, m) => sum + m.fps, 0) / recentMetrics.length;
    const avgRenderTime = recentMetrics.reduce((sum, m) => sum + m.renderTime, 0) / recentMetrics.length;
    const avgMemory = recentMetrics
      .filter(m => m.memoryUsage !== undefined)
      .reduce((sum, m) => sum + (m.memoryUsage || 0), 0) / recentMetrics.length;

    return {
      fps: Math.round(avgFps),
      renderTime: Math.round(avgRenderTime * 100) / 100,
      memoryUsage: avgMemory ? Math.round(avgMemory) : undefined
    };
  }

  getPerformanceGrade(): 'excellent' | 'good' | 'fair' | 'poor' {
    const metrics = this.getCurrentMetrics();
    if (!metrics) return 'fair';

    const { fps, renderTime } = metrics;

    if (fps >= 55 && renderTime <= 18) return 'excellent';
    if (fps >= 45 && renderTime <= 22) return 'good';
    if (fps >= 30 && renderTime <= 33) return 'fair';
    return 'poor';
  }
}

export const performanceMonitor = new PerformanceMonitor();

// React hook for performance monitoring
export const usePerformanceMonitor = () => {
  const [metrics, setMetrics] = React.useState<PerformanceMetrics | null>(null);
  const [isActive, setIsActive] = React.useState(false);

  React.useEffect(() => {
    const unsubscribe = performanceMonitor.onMetricsUpdate((newMetrics) => {
      setMetrics(newMetrics);
    });

    return unsubscribe;
  }, []);

  const startMonitoring = React.useCallback(() => {
    performanceMonitor.start();
    setIsActive(true);
  }, []);

  const stopMonitoring = React.useCallback(() => {
    performanceMonitor.stop();
    setIsActive(false);
  }, []);

  const getAverageMetrics = React.useCallback((seconds?: number) => {
    return performanceMonitor.getAverageMetrics(seconds);
  }, []);

  const getPerformanceGrade = React.useCallback(() => {
    return performanceMonitor.getPerformanceGrade();
  }, []);

  return {
    metrics,
    isActive,
    startMonitoring,
    stopMonitoring,
    getAverageMetrics,
    getPerformanceGrade
  };
};

// Utility functions for performance optimization
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  immediate?: boolean
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;

  return (...args: Parameters<T>) => {
    const later = () => {
      timeout = undefined;
      if (!immediate) func(...args);
    };

    const callNow = immediate && !timeout;

    clearTimeout(timeout);
    timeout = setTimeout(later, wait);

    if (callNow) func(...args);
  };
};

export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Preload critical resources
export const preloadCriticalResources = () => {
  const criticalImages = [
    // Add critical image URLs here
  ];

  const criticalFonts = [
    // Add critical font URLs here
  ];

  // Preload images
  criticalImages.forEach(src => {
    const img = new Image();
    img.src = src;
  });

  // Preload fonts
  criticalFonts.forEach(href => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = href;
    link.as = 'font';
    link.crossOrigin = 'anonymous';
    document.head.appendChild(link);
  });
};

export default performanceMonitor;
