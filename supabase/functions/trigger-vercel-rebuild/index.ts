import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return jsonResponse({ error: 'Missing Authorization header' }, 401);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
  if (!supabaseUrl || !supabaseAnonKey) {
    return jsonResponse({ error: 'Supabase environment not configured' }, 500);
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  const { data: staff, error: staffError } = await supabase
    .from('staff_profiles')
    .select('id, role')
    .eq('id', user.id)
    .maybeSingle();

  if (staffError || !staff) {
    return jsonResponse({ error: 'Staff access required' }, 403);
  }

  const hookUrl = Deno.env.get('VERCEL_DEPLOY_HOOK');
  if (!hookUrl || !hookUrl.startsWith('https://')) {
    return jsonResponse(
      { error: 'VERCEL_DEPLOY_HOOK secret is not configured in Supabase Edge Function secrets.' },
      500
    );
  }

  let payload: { action?: string; slug?: string } = {};
  try {
    payload = await req.json();
  } catch {
    payload = {};
  }

  const vercelRes = await fetch(hookUrl, { method: 'POST' });
  const vercelText = await vercelRes.text().catch(() => '');

  if (!vercelRes.ok) {
    return jsonResponse(
      {
        error: `Vercel deploy hook failed with status ${vercelRes.status}`,
      },
      502
    );
  }

  let vercelJob: unknown = null;
  try {
    vercelJob = vercelText ? JSON.parse(vercelText) : null;
  } catch {
    vercelJob = null;
  }

  return jsonResponse({
    ok: true,
    triggered: true,
    action: payload.action || null,
    slug: payload.slug || null,
    job: vercelJob,
  });
});
