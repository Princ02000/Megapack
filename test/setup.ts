/**
 * Test setup file for vitest
 * Configures environment variables and global test utilities
 */

// Mock environment variables for testing
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co'
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key'
process.env.ADMIN_CONTACT_EMAIL = 'admin@test.com'