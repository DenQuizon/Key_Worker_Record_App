"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase/client";
import type { AppRole, Profile } from "@/types/database";

export function AppUserRoleSelect({ profile: targetProfile }: { profile: Profile }) {
  const router = useRouter();
  const { user, profile: actorProfile } = useAuth();
  const [role, setRole] = useState<AppRole>(targetProfile.role);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function changeRole(nextRole: string | null) {
    if (!nextRole || nextRole === role || saving) return;
    if (!user) {
      setMessage("Your session is still loading.");
      return;
    }

    const newRole = nextRole as AppRole;
    const previousRole = role;
    setRole(newRole);
    setSaving(true);
    setMessage(null);
    const supabase = createClient();
    const { error } = await supabase.from("profiles").update({ role: newRole }).eq("id", targetProfile.id);
    if (error) {
      setRole(previousRole);
      setMessage(error.message);
      setSaving(false);
      return;
    }

    const { error: logError } = await supabase.from("activity_log").insert({
      actor_id: user.id,
      actor_username: actorProfile?.display_name || actorProfile?.username || "",
      action: "app_user_role_changed",
      details: `Changed ${targetProfile.display_name || targetProfile.username || "user"} from ${previousRole} to ${newRole}.`,
      metadata: { profile_id: targetProfile.id, previous_role: previousRole, new_role: newRole },
    });
    setMessage(logError ? `Role updated, but activity logging failed: ${logError.message}` : "Role updated.");
    setSaving(false);
    router.refresh();
  }

  return (
    <div className="space-y-1">
      <Select disabled={saving} onValueChange={(value) => void changeRole(value)} value={role}>
        <SelectTrigger className="w-32"><SelectValue>{(value: AppRole) => value === "supervisor" ? "Supervisor" : "Staff"}</SelectValue></SelectTrigger>
        <SelectContent><SelectItem value="staff">Staff</SelectItem><SelectItem value="supervisor">Supervisor</SelectItem></SelectContent>
      </Select>
      {message && <p className="max-w-48 text-xs text-muted-foreground">{message}</p>}
    </div>
  );
}
