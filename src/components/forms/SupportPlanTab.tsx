"use client";

import type { MonthlyFormTabProps } from "@/components/forms/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { UKDateInput } from "@/components/ui/uk-date-input";

const careDocsChecks = [
  ["caredocs_contacts", "Contacts"],
  ["caredocs_careplan", "Care Plan"],
  ["caredocs_meds", "Medication"],
  ["caredocs_bodymap", "Body Map"],
  ["caredocs_charts", "Charts"],
  ["caredocs_health_action_plan", "Health Action Plan"],
] as const;
const fields = [...careDocsChecks.map(([field]) => field), "support_plan_actions", "support_plan_actions_date", "support_plan_actions_signed"] as const;

export function SupportPlanTab({ form, onChange, onSave, saving, message }: MonthlyFormTabProps) {
  return <div className="space-y-6"><p className="text-sm text-muted-foreground">These CareDocs checks carry forward from the prior monthly form until you change them.</p><section className="grid gap-4 md:grid-cols-2">{careDocsChecks.map(([field, label]) => <div key={field}><Label>{label}</Label><Select value={form[field]} onValueChange={(value) => onChange(field, value ?? "Yes")}><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Yes">Yes</SelectItem><SelectItem value="No">No</SelectItem></SelectContent></Select></div>)}</section><section className="grid gap-4 md:grid-cols-2"><div className="md:col-span-2"><Label htmlFor="support_plan_actions">If NO to any of the above, what actions are required?</Label><Textarea id="support_plan_actions" value={form.support_plan_actions} onChange={(event) => onChange("support_plan_actions", event.target.value)} /></div><div><Label htmlFor="support_plan_actions_date">Actions date</Label><UKDateInput id="support_plan_actions_date" value={form.support_plan_actions_date} onChange={(value) => onChange("support_plan_actions_date", value ?? "")} /></div><div><Label htmlFor="support_plan_actions_signed">Signed</Label><Input id="support_plan_actions_signed" value={form.support_plan_actions_signed} onChange={(event) => onChange("support_plan_actions_signed", event.target.value)} /></div></section><div className="flex items-center gap-3"><Button disabled={saving} onClick={() => void onSave("Support plan", [...fields])}>{saving ? "Saving..." : "Save support plan"}</Button>{message && <span className="text-sm text-muted-foreground">{message}</span>}</div></div>;
}
