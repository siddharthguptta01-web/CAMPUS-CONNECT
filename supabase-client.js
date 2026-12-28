/* ==========================================================================
   CampusSphere — Supabase Client Configuration
   Project ID: jsrevuulznvqpsgmrlmm
   ========================================================================== */
(function (global) {
  const SUPABASE_URL = 'https://jsrevuulznvqpsgmrlmm.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_y3VvBur81iv00wv_XhPoyw_Ky3rVGvd';

  let client = null;
  if (global.supabase && typeof global.supabase.createClient === 'function') {
    client = global.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  }

  global.CampusSupabase = {
    url: SUPABASE_URL,
    publishableKey: SUPABASE_PUBLISHABLE_KEY,
    client,
    isConnected: function () {
      return Boolean(client);
    }
  };
})(window);
