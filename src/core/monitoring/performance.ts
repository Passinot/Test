import { logger } from '@/core/logging/logger';

export type PerformanceMetric = {
  name: string;
  durationMs: number;
  timestamp: number;
  metadata?: Record<string, unknown>;
};

type MetricSubscriber = (metric: PerformanceMetric) => void;

class PerformanceMonitor {
  private marks = new Map<string, number>();
  private metrics: PerformanceMetric[] = [];
  private subscribers = new Set<MetricSubscriber>();

  startTrace(traceName: string): void {
    this.marks.set(traceName, Date.now());
  }

  stopTrace(traceName: string, metadata?: Record<string, unknown>): number | null {
    const startTime = this.marks.get(traceName);
    if (!startTime) {
      logger.warn('Performance', `Trace "${traceName}" was never started`);
      return null;
    }

    this.marks.delete(traceName);
    const durationMs = Date.now() - startTime;
    const metric: PerformanceMetric = {
      name: traceName,
      durationMs,
      timestamp: Date.now(),
      metadata,
    };

    this.metrics.push(metric);
    if (this.metrics.length > 200) {
      this.metrics.shift();
    }

    logger.debug('Performance', `${traceName} completed in ${durationMs}ms`, metadata);
    this.subscribers.forEach(sub => sub(metric));
    return durationMs;
  }

  async measureAsync<T>(
    operationName: string,
    operation: () => Promise<T>,
    metadata?: Record<string, unknown>,
  ): Promise<T> {
    this.startTrace(operationName);
    try {
      return await operation();
    } finally {
      this.stopTrace(operationName, metadata);
    }
  }

  subscribe(subscriber: MetricSubscriber): () => void {
    this.subscribers.add(subscriber);
    return () => this.subscribers.delete(subscriber);
  }

  getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  clearMetrics(): void {
    this.metrics = [];
    this.marks.clear();
  }
}

export const performanceMonitor = new PerformanceMonitor();
