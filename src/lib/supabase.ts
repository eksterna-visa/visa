import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const VISA_APPLICATIONS_TABLE = 'visa_applications';
export const VISA_DOCUMENTS_BUCKET = 'visa-documents';

function stripSurroundingQuotes(value: string): string {
  return value.trim().replace(/^(['"])(.*)\1$/, '$2').trim();
}

function normalizeSupabaseUrl(raw: string): string {
  const cleaned = stripSurroundingQuotes(raw);
  if (!cleaned) return '';
  if (!/^https?:\/\//i.test(cleaned) && /^[a-z0-9-]+\.supabase\.co/i.test(cleaned)) {
    return `https://${cleaned}`;
  }
  return cleaned;
}

const supabaseUrl = normalizeSupabaseUrl(
  (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? '',
);
const supabaseAnonKey = stripSurroundingQuotes(
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? '',
);

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSupabaseConfigured(): boolean {
  return isValidHttpUrl(supabaseUrl) && Boolean(supabaseAnonKey);
}

export const supabase: SupabaseClient | null = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

export function requireSupabaseClient(): SupabaseClient {
  if (!supabase) {
    if (!supabaseUrl && !supabaseAnonKey) {
      throw new Error(
        'Supabase env variables were empty at build time. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env (local) or GitHub Repository Secrets/Variables (GitHub Pages).',
      );
    }
    if (!isValidHttpUrl(supabaseUrl)) {
      throw new Error(
        'VITE_SUPABASE_URL is missing or invalid. Expected https://<project-id>.supabase.co.',
      );
    }
    throw new Error('VITE_SUPABASE_ANON_KEY is missing.');
  }
  return supabase;
}
