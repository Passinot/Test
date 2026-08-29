import { logger } from '@/core/logging/logger';

export type Breadcrumb = {
  category: string;
  message: string;
  level: 'info' | 'warn' | 'error';
  timestamp: number;
  data?: Record<string, unknown>;
};

export interface CrashReportAdapter {
  recordError(error: Error, context?: Record<string, unknown>): void;
  addBreadcrumb(breadcrumb: Breadcrumb): void;
  setUser(userId: string | null): void;
}

class ConsoleCrashAdapter implements CrashReportAdapter {
  recordError(error: Error, context?: Record<string, unknown>): void {
    logger.error('CrashReporter', error.message, {
      stack: error.stack,
      ...context,
    });
  }

  addBreadcrumb(breadcrumb: Breadcrumb): void {
    logger.debug('Breadcrumb', `${breadcrumb.category}: ${breadcrumb.message}`, breadcrumb.data);
  }

  setUser(userId: string | null): void {
    logger.info('CrashReporter', `User set to ${userId ?? 'anonymous'}`);
  }
}

class CrashReporter {
  private adapter: CrashReportAdapter = new ConsoleCrashAdapter();
  private breadcrumbs: Breadcrumb[] = [];

  setAdapter(adapter: CrashReportAdapter): void {
    this.adapter = adapter;
  }

  addBreadcrumb(category: string, message: string, data?: Record<string, unknown>, level: Breadcrumb['level'] = 'info'): void {
    const breadcrumb: Breadcrumb = {
      category,
      message,
      level,
      timestamp: Date.now(),
      data,
    };
    this.breadcrumbs.push(breadcrumb);
    if (this.breadcrumbs.length > 50) {
      this.breadcrumbs.shift();
    }
    this.adapter.addBreadcrumb(breadcrumb);
  }

  captureException(error: Error, context?: Record<string, unknown>): void {
    this.adapter.recordError(error, {
      ...context,
      recentBreadcrumbs: this.breadcrumbs.slice(-10),
    });
  }

  setUser(userId: string | null): void {
    this.adapter.setUser(userId);
  }

  getBreadcrumbs(): Breadcrumb[] {
    return [...this.breadcrumbs];
  }
}

export const crashReporter = new CrashReporter();
