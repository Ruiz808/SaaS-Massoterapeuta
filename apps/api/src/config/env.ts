import { z } from "zod";

const envSchema = z.object({
  API_URL: z.string().url().optional(),
  APP_ENV: z.enum(["development", "staging", "production"]).default("development"),
  APP_URL: z.string().url().optional(),
  CORS_ORIGIN: z.string().optional(),
  DATABASE_URL: z.string().min(1).optional(),
  DIRECT_URL: z.string().min(1).optional(),
  HOST: z.string().default("0.0.0.0"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PAGARME_API_KEY: z.string().optional(),
  PAGARME_WEBHOOK_SECRET: z.string().optional(),
  PORT: z.coerce.number().int().positive().default(4000)
});

export type AppEnv = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): AppEnv {
  return envSchema.parse(config);
}
