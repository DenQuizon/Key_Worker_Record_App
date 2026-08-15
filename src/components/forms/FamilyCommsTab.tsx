"use client";

import type { MonthlyFormTabProps } from "@/components/forms/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const fields = ["family_comm_made", "family_comm_datetime", "family_comm_reason", "family_comm_issues"] as const;

export function FamilyCommsTab({ form, onChange, onSave, saving, message }: MonthlyFormTabProps) {
  return <div className="space-y-5"><div className="grid gap-4 md:grid-cols-2"><div><Label>Family communication made?</Label><Select value={form.family_comm_made || "__empty__"} onValueChange={(value) => onChange("family_comm_made", value === "__empty__" ? "" : value ?? "")}><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="__empty__">Select</SelectItem><SelectItem value="Yes">Yes</SelectItem><SelectItem value="No">No</SelectItem></SelectContent></Select></div><div><Label htmlFor="family_comm_datetime">Date and time</Label><Input id="family_comm_datetime" type="datetime-local" value={form.family_comm_datetime} onChange={(event) => onChange("family_comm_datetime", event.target.value)} /></div><div><Label htmlFor="family_comm_reason">If no, reason</Label><Textarea id="family_comm_reason" value={form.family_comm_reason} onChange={(event) => onChange("family_comm_reason", event.target.value)} /></div><div><Label htmlFor="family_comm_issues">Issues, concerns or actions</Label><Textarea id="family_comm_issues" value={form.family_comm_issues} onChange={(event) => onChange("family_comm_issues", event.target.value)} /></div></div><div className="flex items-center gap-3"><Button disabled={saving} onClick={() => void onSave("Family communications", [...fields])}>{saving ? "Saving..." : "Save family communications"}</Button>{message && <span className="text-sm text-muted-foreground">{message}</span>}</div></div>;
}
