import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Every environment variable the backend depends on is validated here,
 * once, at process startup. If a required variable is missing or
 * malformed, the process fails immediately with a readable error instead
 * of surfacing a cryptic runtime failure later.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),

  DATABASE_URL: z.string().url({ message: 'DATABASE_URL must be a valid connection string' }),

  BOT_TOKEN: z
    .string()
    .min(1, 'BOT_TOKEN is required for Telegram initData verification'),

  // Comma-separated list of allowed origins, e.g.
  // "https://mathrush.vercel.app,https://web.telegram.org"
  CORS_ORIGIN: z.string().min(1, 'CORS_ORIGIN is required'),

  JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET must be at least 32 characters long'),

  JWT_EXPIRES_IN: z.string().default('1h'),

  QUESTION_TOKEN_SECRET: z
    .string()
    .min(32, 'QUESTION_TOKEN_SECRET must be at least 32 characters long'),
});

type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');

    // eslint-disable-next-line no-console
    console.error(`❌ Invalid environment configuration:\n${formatted}`);
    process.exit(1);
  }

  return parsed.data;
}

export const env = loadEnv();

export const isProduction = env.NODE_ENV === 'production';
export const isDevelopment = env.NODE_ENV === 'development';
export const isTest = env.NODE_ENV === 'test';