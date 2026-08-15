import { redirect } from "next/navigation";

import { AppUserRoleSelect } from "@/components/AppUserRoleSelect";
import { CreateAppUserForm } from "@/components/CreateAppUserForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export default async function UsersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "supervisor") redirect("/dashboard");

  const { data: profiles, error } = await supabase
    .from("profiles")
    .select("id, username, display_name, role, first_login")
    .order("display_name");
  if (error) throw error;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle>Manage App Users</CardTitle></CardHeader>
        <CardContent><div className="overflow-x-auto rounded-lg border"><table className="w-full min-w-180 text-left text-sm"><thead className="bg-muted/60 text-muted-foreground"><tr><th className="px-3 py-2 font-medium">Username</th><th className="px-3 py-2 font-medium">Display name</th><th className="px-3 py-2 font-medium">Role</th><th className="px-3 py-2 font-medium">First login</th></tr></thead><tbody>{profiles.map((appProfile) => <tr className="border-t" key={appProfile.id}><td className="px-3 py-3">{appProfile.username || "—"}</td><td className="px-3 py-3 font-medium">{appProfile.display_name || "—"}</td><td className="px-3 py-3"><AppUserRoleSelect profile={appProfile} /></td><td className="px-3 py-3">{appProfile.first_login ? "Yes" : "No"}</td></tr>)}{profiles.length === 0 && <tr><td className="px-3 py-6 text-center text-muted-foreground" colSpan={4}>No app user profiles found.</td></tr>}</tbody></table></div></CardContent>
      </Card>
      <section className="space-y-3"><div><h2 className="font-semibold">Create app user</h2><p className="text-sm text-muted-foreground">New users start as staff and will be prompted to set a new password.</p></div><CreateAppUserForm /></section>
    </div>
  );
}
