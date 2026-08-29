export const env = {
  apiBaseUrl: 'https://api.amrutam.mock/v1',
  apiTimeoutMs: 8000,
  simulateFailures: __DEV__,
  failureRate: 0.08,
  slowNetworkMs: 1200,
  sessionToken: 'mock-session-token',
  dataCounts: {
    doctors: 5000,
    products: 20000,
    healthRecords: 10000,
  },
} as const;

export type Env = typeof env;
