import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: '../.env' });
dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1).default('postgresql://postgres:postgres@localhost:5432/christmas_tech_quest?schema=public'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  SESSION_SECRET: z.string().min(16).default('dev-christmas-tech-quest-secret-key-2026'),
  COOKIE_SECURE: z.coerce.boolean().default(false),
  ADMIN_EMAIL: z.string().email().default('admin@christmastechquest.org'),
  ADMIN_PASSWORD: z.string().min(8).default('ChangeMe!2026'),
  EMAILJS_SERVICE_ID: z.string().optional().default(''),
  EMAILJS_TEMPLATE_ID: z.string().optional().default(''),
  EMAILJS_PUBLIC_KEY: z.string().optional().default(''),
  EMAILJS_PRIVATE_KEY: z.string().optional().default(''),
  EMAIL_FROM_NAME: z.string().optional().default('GDGoC KCE x TechXmas 2026'),
  PUBLIC_API_URL: z.string().optional().default(''),
});

export const env = envSchema.parse(process.env);
