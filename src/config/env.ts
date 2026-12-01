import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const envPath = resolve(process.cwd(), '.env');
if (existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

export interface EnvConfig {
  nodeEnv: 'development' | 'production' | 'test';
  port: number;
  mongodbUrl: string;
  dbName: string;
  corsOrigin: string;
}

const rawNodeEnv = process.env.NODE_ENV;
const nodeEnv: EnvConfig['nodeEnv'] =
  rawNodeEnv === 'production' || rawNodeEnv === 'test' ? rawNodeEnv : 'development';

const rawPort = Number(process.env.PORT ?? 5000);

function resolveMongoUrl(): string {
  const directUrl =
    process.env.MONGODB_URL?.trim() ||
    process.env.MONGO_URI?.trim() ||
    process.env.DATABASE_URL?.trim();

  if (directUrl) {
    return directUrl;
  }

  const user = (process.env.DB_USER ?? process.env.DB_USE)?.trim();
  const pass = process.env.DB_PASS?.trim();
  const host = process.env.MONGODB_HOST?.trim();

  if (user && pass && host) {
    return `mongodb+srv://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}/?retryWrites=true&w=majority`;
  }

  return '';
}

export const env: EnvConfig = {
  nodeEnv,
  port: Number.isInteger(rawPort) && rawPort > 0 ? rawPort : 5000,
  mongodbUrl: resolveMongoUrl(),
  dbName: process.env.MONGODB_DB_NAME?.trim() || 'railway_express',
  corsOrigin: process.env.CORS_ORIGIN?.trim() || 'http://localhost:3000',
};
