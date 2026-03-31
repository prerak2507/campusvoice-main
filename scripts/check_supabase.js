import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing SUPABASE URL or KEY in ENV");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  const { data: logs, error: lError } = await supabase.from('audit_logs').select('*');
  console.log('--- AUDIT LOGS ---');
  console.log('Count:', logs?.length || 0);
  if (logs && logs.length > 0) console.log('Sample Log:', logs[0]);
  if (lError) console.error('Audit Log Error:', lError);

  const { data: settings, error: sError } = await supabase.from('settings').select('*');
  console.log('--- SETTINGS ---');
  console.log('Settings Records count:', settings?.length || 0);
  if (settings && settings.length > 0) console.log('Settings 0:', settings[0]);
  if (sError) console.error('Settings Error:', sError);
}

check();
