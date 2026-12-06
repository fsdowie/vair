import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { listAllUsers } from '../_shared/email.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const BOOTSTRAP_ADMIN_EMAIL = 'fsdowie@yahoo.com';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Verify user is authenticated
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create admin client with service role
    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    // Admins only: this returns every account's email. The function runs with
    // --no-verify-jwt, so verify the caller's token and admin status here.
    const { data: { user: caller }, error: callerErr } =
      await supabaseAdmin.auth.getUser(authHeader.replace('Bearer ', ''));
    if (callerErr || !caller) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    let callerIsAdmin = caller.email === BOOTSTRAP_ADMIN_EMAIL;
    if (!callerIsAdmin) {
      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('is_admin')
        .eq('id', caller.id)
        .single();
      callerIsAdmin = profile?.is_admin === true;
    }
    if (!callerIsAdmin) {
      return new Response(
        JSON.stringify({ error: 'Forbidden — admin only' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // List all users (requires service role)
    // Guests (anonymous sign-ins from the free questions) aren't accounts —
    // keep them out of the Users list; get-usage-stats reports them as one row.
    let users;
    let error = null;
    try {
      users = (await listAllUsers(supabaseAdmin)).filter((u) => !u.is_anonymous);
    } catch (e) {
      error = e;
    }

    if (error) {
      console.error('Error listing users:', error);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch users' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch all profiles to merge is_admin flag
    const { data: profiles } = await supabaseAdmin
      .from('profiles')
      .select('id, is_admin');
    const profileMap: Record<string, boolean> = {};
    (profiles ?? []).forEach((p: { id: string; is_admin: boolean }) => {
      profileMap[p.id] = p.is_admin;
    });

    // Return user list with basic info
    const userList = users.map(user => ({
      id: user.id,
      email: user.email,
      created_at: user.created_at,
      last_sign_in_at: user.last_sign_in_at,
      email_confirmed_at: user.email_confirmed_at,
      is_admin: profileMap[user.id] ?? false,
      is_ended: !!user.banned_until && new Date(user.banned_until) > new Date(),
    }));

    return new Response(
      JSON.stringify({ users: userList, count: userList.length }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
