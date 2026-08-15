"use client";

import type { MonthlyFormTabProps } from "@/components/forms/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const fields = ["finance_cash_box", "finance_top_up", "finance_take_out", "finance_diary_datetime", "finance_diary_staff"] as const;

export function FinancesTab({ form, onChange, onSave, saving, message }: MonthlyFormTabProps) {
  return <div className="space-y-5"><div className="grid gap-4 md:grid-cols-2">
    <div><Label htmlFor="cash_box">Cash box</Label><div className="relative"><span className="absolute top-2 left-3 text-sm text-muted-foreground">£</span><Input className="pl-7" id="cash_box" inputMode="decimal" value={form.finance_cash_box} onChange={(event) => onChange("finance_cash_box", event.target.value)} /></div></div>
    <div><Label>Top up needed?</Label><Select value={form.finance_top_up || "__empty__"} onValueChange={(value) => onChange("finance_top_up", value === "__empty__" ? "" : value ?? "")}><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="__empty__">Select</SelectItem><SelectItem value="Yes">Yes</SelectItem><SelectItem value="No">No</SelectItem></SelectContent></Select></div>
    <div><Label htmlFor="finance_take_out">Money taken out</Label><Input id="finance_take_out" value={form.finance_take_out} onChange={(event) => onChange("finance_take_out", event.target.value)} /></div>
    <div><Label htmlFor="finance_diary_datetime">Finance diary date and time</Label><Input id="finance_diary_datetime" type="datetime-local" value={form.finance_diary_datetime} onChange={(event) => onChange("finance_diary_datetime", event.target.value)} /></div>
    <div><Label htmlFor="finance_diary_staff">Finance diary staff</Label><Input id="finance_diary_staff" value={form.finance_diary_staff} onChange={(event) => onChange("finance_diary_staff", event.target.value)} /></div>
  </div><div className="flex items-center gap-3"><Button disabled={saving} onClick={() => void onSave("Finances", [...fields])}>{saving ? "Saving..." : "Save finances"}</Button>{message && <span className="text-sm text-muted-foreground">{message}</span>}</div></div>;
}
