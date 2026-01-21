import { createBrowserClient as createBrowserClientFromSSR } from "@supabase/ssr"

export function createClient() {
  return createBrowserClientFromSSR(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
}

// Keep createBrowserClient for compatibility with existing imports
export const createBrowserClient = createClient
