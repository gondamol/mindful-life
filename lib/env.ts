/**
 * Safe environment-variable getters.
 *
 * Conventions:
 * - Helpers return `null` when the related feature is unconfigured. They
 *   do not throw on import, because the app is designed to degrade
 *   gracefully when keys are missing.
 * - Use these instead of `process.env.X` directly when you want a clean
 *   "is this feature enabled?" check.
 */

import { describeAIConfig, readAIConfig } from "./ai/provider";

export function getAIConfig() {
  return readAIConfig();
}

export function describeAI() {
  return describeAIConfig();
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  serviceRoleKey?: string;
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return {
    url,
    anonKey,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || undefined,
  };
}

export interface ResendConfig {
  apiKey: string;
  fromEmail: string;
}

export function getResendConfig(): ResendConfig | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  return {
    apiKey,
    fromEmail:
      process.env.RESEND_FROM_EMAIL?.trim() ||
      process.env.FROM_EMAIL?.trim() ||
      "onboarding@resend.dev",
  };
}

export interface NextAuthConfig {
  url: string;
  secret: string;
  google?: { clientId: string; clientSecret: string };
  emailServer?: {
    host: string;
    port: number;
    user?: string;
    password?: string;
    from: string;
  };
}

export function getNextAuthConfig(): NextAuthConfig | null {
  const url = process.env.NEXTAUTH_URL?.trim();
  const secret = process.env.NEXTAUTH_SECRET?.trim();
  if (!url || !secret) return null;

  const googleId = process.env.GOOGLE_CLIENT_ID?.trim();
  const googleSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

  const emailHost = process.env.EMAIL_SERVER_HOST?.trim();
  const emailPort = process.env.EMAIL_SERVER_PORT?.trim();
  const emailFrom = process.env.EMAIL_FROM?.trim();

  return {
    url,
    secret,
    google: googleId && googleSecret ? { clientId: googleId, clientSecret: googleSecret } : undefined,
    emailServer:
      emailHost && emailPort && emailFrom
        ? {
            host: emailHost,
            port: parseInt(emailPort, 10),
            user: process.env.EMAIL_SERVER_USER?.trim(),
            password: process.env.EMAIL_SERVER_PASSWORD?.trim(),
            from: emailFrom,
          }
        : undefined,
  };
}
