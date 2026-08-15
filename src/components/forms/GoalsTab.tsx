"use client";

import type { MonthlyFormTabProps } from "@/components/forms/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const fields = ["current_goal", "last_goal_progress"] as const;

export function GoalsTab({ form, onChange, onSave, saving, message }: MonthlyFormTabProps) {
  return <div className="space-y-5"><div><Label htmlFor="current_goal">Current goal: what is it?</Label><Textarea id="current_goal" value={form.current_goal} onChange={(event) => onChange("current_goal", event.target.value)} /></div><div><Label htmlFor="last_goal_progress">Was last month&apos;s goal accomplished?</Label><Textarea id="last_goal_progress" value={form.last_goal_progress} onChange={(event) => onChange("last_goal_progress", event.target.value)} /></div><div className="flex items-center gap-3"><Button disabled={saving} onClick={() => void onSave("Goals", [...fields])}>{saving ? "Saving..." : "Save goals"}</Button>{message && <span className="text-sm text-muted-foreground">{message}</span>}</div></div>;
}
