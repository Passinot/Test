type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const currentLevel: LogLevel = __DEV__ ? 'debug' : 'info';

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] >= LOG_LEVELS[currentLevel];
}

function formatMessage(scope: string, message: string, meta?: unknown): string {
  const base = `[${scope}] ${message}`;
  return meta !== undefined ? `${base} ${JSON.stringify(meta)}` : base;
}

export const logger = {
  debug(scope: string, message: string, meta?: unknown) {
    if (shouldLog('debug')) {
      console.debug(formatMessage(scope, message, meta));
    }
  },
  info(scope: string, message: string, meta?: unknown) {
    if (shouldLog('info')) {
      console.info(formatMessage(scope, message, meta));
    }
  },
  warn(scope: string, message: string, meta?: unknown) {
    if (shouldLog('warn')) {
      console.warn(formatMessage(scope, message, meta));
    }
  },
  error(scope: string, message: string, meta?: unknown) {
    if (shouldLog('error')) {
      console.error(formatMessage(scope, message, meta));
    }
  },
};
