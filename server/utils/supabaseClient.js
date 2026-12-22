/**
 * Supabase Client (Server-side only)
 * Menggunakan service_role / secret key untuk operasi penuh database & storage
 */

const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const isSupabaseEnabled = Boolean(supabaseUrl && supabaseKey);

const supabase = isSupabaseEnabled
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

const STORAGE_BUCKET = process.env.SUPABASE_BUCKET || "catalog-images";

module.exports = {
  supabase,
  isSupabaseEnabled,
  STORAGE_BUCKET,
};
