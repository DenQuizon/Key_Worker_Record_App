"use client";

import { AppointmentsSection } from "@/components/forms/AppointmentsSection";
import type { MonthlyFormTabProps } from "@/components/forms/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { UKDateInput } from "@/components/ui/uk-date-input";
import type { Appointment, AppointmentType } from "@/types/database";

type HealthTabProps = MonthlyFormTabProps & {
  serviceUserId: string;
  appointments: Appointment[];
  appointmentTypes: AppointmentType[];
};

const yesNoOptions = ["Yes", "No"];
const fields = [
  "weight", "bp", "weight_bp_comments", "health_concerns", "health_concerns_comments",
  "nails_check", "nails_date", "nails_comments", "hair_check", "hair_date", "hair_comments",
  "mar_sheets_check", "mar_sheets_comments",
] as const;

function YesNoSelect({ value, onValueChange }: { value: string; onValueChange: (value: string) => void }) {
  return (
    <Select value={value || "__empty__"} onValueChange={(value) => onValueChange(value === "__empty__" ? "" : value ?? "")}>
      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="__empty__">Select</SelectItem>
        {yesNoOptions.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

export function HealthTab({ form, onChange, onSave, saving, message, serviceUserId, appointments, appointmentTypes }: HealthTabProps) {
  return (
    <div className="space-y-8">
      <AppointmentsSection serviceUserId={serviceUserId} initialAppointments={appointments} appointmentTypes={appointmentTypes} />

      <section className="grid gap-4 md:grid-cols-2">
        <div><Label htmlFor="weight">Weight</Label><Input id="weight" value={form.weight} onChange={(event) => onChange("weight", event.target.value)} /></div>
        <div><Label htmlFor="bp">Blood pressure</Label><Input id="bp" value={form.bp} onChange={(event) => onChange("bp", event.target.value)} /></div>
        <div className="md:col-span-2"><Label htmlFor="weight_bp_comments">Weight and blood pressure comments</Label><Textarea id="weight_bp_comments" value={form.weight_bp_comments} onChange={(event) => onChange("weight_bp_comments", event.target.value)} /></div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div><Label>Any health concerns?</Label><YesNoSelect value={form.health_concerns} onValueChange={(value) => onChange("health_concerns", value)} /></div>
        <div><Label htmlFor="health_concerns_comments">Health concerns comments</Label><Textarea id="health_concerns_comments" value={form.health_concerns_comments} onChange={(event) => onChange("health_concerns_comments", event.target.value)} /></div>
      </section>

      <section className="grid gap-4 rounded-lg border p-4 md:grid-cols-3">
        <div><Label>Nails checked?</Label><YesNoSelect value={form.nails_check} onValueChange={(value) => onChange("nails_check", value)} /></div>
        <div><Label htmlFor="nails_date">Nails check date</Label><UKDateInput id="nails_date" value={form.nails_date} onChange={(value) => onChange("nails_date", value ?? "")} /></div>
        <div><Label htmlFor="nails_comments">Nails comments</Label><Textarea id="nails_comments" value={form.nails_comments} onChange={(event) => onChange("nails_comments", event.target.value)} /></div>
      </section>

      <section className="grid gap-4 rounded-lg border p-4 md:grid-cols-3">
        <div><Label>Hair checked?</Label><YesNoSelect value={form.hair_check} onValueChange={(value) => onChange("hair_check", value)} /></div>
        <div><Label htmlFor="hair_date">Hair check date</Label><UKDateInput id="hair_date" value={form.hair_date} onChange={(value) => onChange("hair_date", value ?? "")} /></div>
        <div><Label htmlFor="hair_comments">Hair comments</Label><Textarea id="hair_comments" value={form.hair_comments} onChange={(event) => onChange("hair_comments", event.target.value)} /></div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div><Label>MAR sheets checked?</Label><YesNoSelect value={form.mar_sheets_check} onValueChange={(value) => onChange("mar_sheets_check", value)} /></div>
        <div><Label htmlFor="mar_sheets_comments">MAR sheets comments</Label><Textarea id="mar_sheets_comments" value={form.mar_sheets_comments} onChange={(event) => onChange("mar_sheets_comments", event.target.value)} /></div>
      </section>

      <div className="flex items-center gap-3"><Button disabled={saving} onClick={() => void onSave("Health", [...fields])}>{saving ? "Saving..." : "Save health"}</Button>{message && <span className="text-sm text-muted-foreground">{message}</span>}</div>
    </div>
  );
}
