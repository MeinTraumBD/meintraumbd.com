/* ==========================================================================
   MEIN TRAUM German Language Centre — Supabase Frontend Configuration
   --------------------------------------------------------------------------
   Paste your Supabase Project URL and PUBLIC Anon/Publishable Key below.
   SECURITY NOTE:
   - Only the PUBLIC anon/publishable key belongs here (safe in browser code).
   - NEVER paste your Supabase service_role / secret key into any frontend file.
   - All student/batch data access is enforced server-side via PostgreSQL RLS
     (see supabase/schema.sql).
   ========================================================================== */

(function () {
  'use strict';

  const CONFIG = {
    SUPABASE_URL: 'https://dcbveecntaxzrwsmagwx.supabase.co',
    SUPABASE_ANON_KEY:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRjYnZlZWNudGF4enJ3c21hZ3d4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2NzcwMTUsImV4cCI6MjExNDI1MzAxNX0.Rxu4Mzad81zT1VXtMl42g-OVMLa1TekdfYZObFooVog',
    ADMIN_EMAIL: 'meintraumbd@gmail.com'
  };

  let cachedClient = null;

  function isConfigured() {
    return (
      typeof CONFIG.SUPABASE_URL === 'string' &&
      CONFIG.SUPABASE_URL.startsWith('https://') &&
      CONFIG.SUPABASE_URL.includes('.supabase.co') &&
      typeof CONFIG.SUPABASE_ANON_KEY === 'string' &&
      CONFIG.SUPABASE_ANON_KEY.trim().length > 20
    );
  }

  function getClient() {
    if (!isConfigured()) return null;
    if (cachedClient) return cachedClient;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      return null;
    }
    cachedClient = window.supabase.createClient(
      CONFIG.SUPABASE_URL.trim(),
      CONFIG.SUPABASE_ANON_KEY.trim(),
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          storageKey: 'mt_supabase_auth'
        }
      }
    );
    return cachedClient;
  }

  async function getSessionWithProfile() {
    const client = getClient();
    if (!client) return { configured: false, session: null, user: null, profile: null };
    try {
      const { data: sessData, error: sessErr } = await client.auth.getSession();
      if (sessErr || !sessData || !sessData.session) {
        return { configured: true, session: null, user: null, profile: null };
      }
      const user = sessData.session.user;
      const { data: profile, error: profErr } = await client
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();
      if (profErr) {
        return { configured: true, session: sessData.session, user, profile: null, error: profErr };
      }
      return { configured: true, session: sessData.session, user, profile: profile || null };
    } catch (err) {
      return { configured: true, session: null, user: null, profile: null, error: err };
    }
  }

  window.MT_SUPABASE = {
    CONFIG,
    isConfigured,
    getClient,
    getSessionWithProfile
  };
})();
