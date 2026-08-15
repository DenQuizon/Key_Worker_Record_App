"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CreateAppUserForm() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ display_name: displayName, email, password }),
      });
      const result = await response.json() as { error?: string; warning?: string };
      if (!response.ok) {
        setError(result.error || "Could not create the app user.");
        return;
      }

      setDisplayName("");
      setEmail("");
      setPassword("");
      setSuccess(result.warning || "App user created. They will be asked to set a new password when they first sign in.");
      router.refresh();
    } catch {
      setError("Could not contact the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="grid gap-4 rounded-xl border bg-card p-4 md:grid-cols-3" onSubmit={(event) => void handleSubmit(event)}>
      <div className="space-y-2"><Label htmlFor="new-user-display-name">Display Name</Label><Input id="new-user-display-name" onChange={(event) => setDisplayName(event.target.value)} required value={displayName} /></div>
      <div className="space-y-2"><Label htmlFor="new-user-email">Email</Label><Input autoComplete="email" id="new-user-email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} /></div>
      <div className="space-y-2"><Label htmlFor="new-user-password">Temporary Password</Label><Input autoComplete="new-password" id="new-user-password" minLength={8} onChange={(event) => setPassword(event.target.value)} required type="password" value={password} /></div>
      <div className="md:col-span-3"><Button disabled={submitting} type="submit">{submitting ? "Creating..." : "Create app user"}</Button></div>
      {error && <p className="text-sm text-destructive md:col-span-3">{error}</p>}
      {success && <p className="text-sm text-muted-foreground md:col-span-3">{success}</p>}
    </form>
  );
}
