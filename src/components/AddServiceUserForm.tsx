"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UKDateInput } from "@/components/ui/uk-date-input";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase/client";

export function AddServiceUserForm() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const [name, setName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();

    if (!user) {
      setMessage("Your session is still loading. Please try again.");
      return;
    }
    if (!trimmedName) {
      setMessage("Enter the service user's name.");
      return;
    }

    setSubmitting(true);
    setMessage(null);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("service_users")
      .insert({ name: trimmedName, date_of_birth: dateOfBirth || null, created_by: user.id })
      .select("*")
      .single();

    if (error) {
      setMessage(`Could not add service user: ${error.message}`);
      setSubmitting(false);
      return;
    }

    const { error: logError } = await supabase.from("activity_log").insert({
      actor_id: user.id,
      actor_username: profile?.display_name || profile?.username || "",
      action: "service_user_created",
      details: `Created service user: ${data.name}.`,
      metadata: { service_user_id: data.id },
    });

    setName("");
    setDateOfBirth("");
    setSubmitting(false);
    setMessage(logError ? `Service user added, but activity logging failed: ${logError.message}` : "Service user added.");
    router.refresh();
  }

  return (
    <form className="grid gap-4 rounded-xl border bg-card p-4 md:grid-cols-[1fr_14rem_auto] md:items-end" onSubmit={(event) => void handleSubmit(event)}>
      <div className="space-y-2">
        <Label htmlFor="service-user-name">Name</Label>
        <Input id="service-user-name" onChange={(event) => setName(event.target.value)} required value={name} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="service-user-dob">DOB</Label>
        <UKDateInput id="service-user-dob" onChange={(value) => setDateOfBirth(value ?? "")} value={dateOfBirth || null} />
      </div>
      <Button disabled={submitting} type="submit">{submitting ? "Adding..." : "Add service user"}</Button>
      {message && <p className="text-sm text-muted-foreground md:col-span-3">{message}</p>}
    </form>
  );
}
