// Supabase Edge Function: Secure Initial Owner Bootstrap
// Verifies:
// 1. Caller is authenticated with a valid Supabase JWT and verified email.
// 2. Zero admin accounts currently exist in public.user_roles.
// 3. Caller's verified email matches the deployment-configured LEVELUP_OWNER_EMAIL secret
//    (or optional LEVELUP_BOOTSTRAP_SECRET header if configured).
//
// Deploy with:
//   supabase secrets set LEVELUP_OWNER_EMAIL=owner@yourdomain.com
//   supabase functions deploy bootstrap-owner

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-bootstrap-secret',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const configuredOwnerEmail = Deno.env.get('LEVELUP_OWNER_EMAIL')?.trim().toLowerCase();
    const bootstrapSecret = Deno.env.get('LEVELUP_BOOTSTRAP_SECRET')?.trim();

    if (!supabaseUrl || !serviceRoleKey) {
      return new Response(JSON.stringify({ error: 'Server configuration missing' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!configuredOwnerEmail) {
      return new Response(
        JSON.stringify({ error: 'LEVELUP_OWNER_EMAIL secret is not configured on the server.' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (bootstrapSecret) {
      const providedSecret = req.headers.get('x-bootstrap-secret')?.trim();
      if (providedSecret !== bootstrapSecret) {
        return new Response(JSON.stringify({ error: 'Invalid bootstrap secret' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const token = authHeader.replace('Bearer ', '');
    const {
      data: { user },
      error: userErr,
    } = await adminClient.auth.getUser(token);

    if (userErr || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!user.email_confirmed_at) {
      return new Response(JSON.stringify({ error: 'Email must be verified first' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if ((user.email ?? '').toLowerCase() !== configuredOwnerEmail) {
      return new Response(
        JSON.stringify({ error: 'This account does not match the configured deployment owner.' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Only allow bootstrapping if no admin exists yet
    const { count, error: countErr } = await adminClient
      .from('user_roles')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'admin');

    if (countErr) {
      return new Response(JSON.stringify({ error: countErr.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if ((count ?? 0) > 0) {
      return new Response(
        JSON.stringify({ error: 'An owner/admin already exists. Bootstrap is locked.' }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { error: upsertErr } = await adminClient
      .from('user_roles')
      .upsert({ user_id: user.id, role: 'admin' }, { onConflict: 'user_id' });

    if (upsertErr) {
      return new Response(JSON.stringify({ error: upsertErr.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ ok: true, role: 'admin' }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
