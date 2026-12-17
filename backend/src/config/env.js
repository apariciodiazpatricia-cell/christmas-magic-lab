/**
 * Central place for runtime configuration.
 * Environment variables are read once here so the rest of the
 * application never touches `process.env` directly.
 */
export const config = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  // The frontend dev server origin; kept explicit so CORS stays strict.
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
}
