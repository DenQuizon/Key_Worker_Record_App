import { createClient as createAdminClient } from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

type CreateUserPayload = {
  display_name?: unknown;
  email?: unknown;
  password?: unknown;
};

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user: caller },
    error: callerError,
  } = await supabase.auth.getUser();

  if (callerError || !caller) {
    return Response.json({ error: "You must be signed in to create app users." }, { status: 401 });
  }

  const { data: callerProfile, error: profileError } = await supabase
    .from("profiles")
    .select("role, username, display_name")
    .eq("id", caller.id)
    .maybeSingle();

  if (profileError || callerProfile?.role !== "supervisor") {
    return Response.json({ error: "Only supervisors can create app users." }, { status: 403 });
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    return Response.json({ error: "SUPABASE_SERVICE_ROLE_KEY is not configured on the server." }, { status: 500 });
  }

  let payload: CreateUserPayload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Please provide valid user details." }, { status: 400 });
  }

  const displayName = typeof payload.display_name === "string" ? payload.display_name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const password = typeof payload.password === "string" ? payload.password : "";

  if (!displayName || !email || !password) {
    return Response.json({ error: "Display name, email, and temporary password are required." }, { status: 400 });
  }
  if (password.length < 8) {
    return Response.json({ error: "The temporary password must be at least 8 characters long." }, { status: 400 });
  }

  const admin = createAdminClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceRoleKey,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { display_name: displayName },
  });

  if (error || !data.user) {
    return Response.json({ error: error?.message || "Could not create the app user." }, { status: 400 });
  }

  const { error: logError } = await supabase.from("activity_log").insert({
    actor_id: caller.id,
    actor_username: callerProfile.display_name || callerProfile.username || "",
    action: "app_user_created",
    details: `Created app user: ${displayName}.`,
    metadata: { created_user_id: data.user.id, email },
  });

  return Response.json({
    user: { id: data.user.id, email: data.user.email },
    warning: logError ? "The app user was created, but activity logging failed." : undefined,
  }, { status: 201 });
}
