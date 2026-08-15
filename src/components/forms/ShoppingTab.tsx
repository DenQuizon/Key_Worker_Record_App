"use client";

import type { MonthlyFormTabProps } from "@/components/forms/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const blocks = [
  ["shop_toiletries", "shop_toiletries_comments", "Are toiletries needed?"],
  ["shop_clothes", "shop_clothes_comments", "Are clothes and shoes in good repair?"],
  ["shop_personal_items", "shop_personal_items_comments", "Are personal items needed?"],
] as const;
const fields = blocks.flatMap(([answer, comments]) => [answer, comments]);

export function ShoppingTab({ form, onChange, onSave, saving, message }: MonthlyFormTabProps) {
  return <div className="space-y-5">{blocks.map(([answer, comments, label]) => <section className="grid gap-4 rounded-lg border p-4 md:grid-cols-2" key={answer}><div><Label>{label}</Label><Select value={form[answer] || "__empty__"} onValueChange={(value) => onChange(answer, value === "__empty__" ? "" : value ?? "")}><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="__empty__">Select</SelectItem><SelectItem value="Yes">Yes</SelectItem><SelectItem value="No">No</SelectItem></SelectContent></Select></div><div><Label htmlFor={comments}>Comments</Label><Textarea id={comments} value={form[comments]} onChange={(event) => onChange(comments, event.target.value)} /></div></section>)}<div className="flex items-center gap-3"><Button disabled={saving} onClick={() => void onSave("Shopping", fields)}>{saving ? "Saving..." : "Save shopping"}</Button>{message && <span className="text-sm text-muted-foreground">{message}</span>}</div></div>;
}
