import { checkDatabaseConnection } from '@/lib/prisma';

interface StatusReport {
  status: 'ok' | 'degraded';
  environment: string;
  uptimeSeconds: number;
  timestamp: string;
  database: 'connected' | 'unreachable';
}

const processStartTime = Date.now();

export async function getStatusReport(environment: string): Promise<StatusReport> {
  const isDatabaseConnected = await checkDatabaseConnection();

  return {
    status: isDatabaseConnected ? 'ok' : 'degraded',
    environment,
    uptimeSeconds: Math.floor((Date.now() - processStartTime) / 1000),
    timestamp: new Date().toISOString(),
    database: isDatabaseConnected ? 'connected' : 'unreachable',
  };
}