"use client";

import { useState } from "react";

import { FamilyCommsTab } from "@/components/forms/FamilyCommsTab";
import { FinancesTab } from "@/components/forms/FinancesTab";
import { GoalsTab } from "@/components/forms/GoalsTab";
import { HealthTab } from "@/components/forms/HealthTab";
import { ShoppingTab } from "@/components/forms/ShoppingTab";
import { SupportPlanTab } from "@/components/forms/SupportPlanTab";
import { WellbeingTab } from "@/components/forms/WellbeingTab";
import type { FormField } from "@/components/forms/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase/client";
import type { Appointment, AppointmentType, Database, MonthlyForm, ServiceUser } from "@/types/database";

type FormTabsProps = {
  initialForm: MonthlyForm;
  serviceUser: ServiceUser;
  appointments: Appointment[];
  appointmentTypes: AppointmentType[];
};

const dateFields = new Set<FormField>(["nails_date", "hair_date", "support_plan_actions_date"]);

export function FormTabs({ initialForm, serviceUser, appointments, appointmentTypes }: FormTabsProps) {
  const { user, profile } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [sharedSaving, setSharedSaving] = useState(false);
  const [sharedMessage, setSharedMessage] = useState<string | null>(null);

  function updateField(field: FormField, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function logAction(action: string, details: string, metadata: Record<string, unknown>) {
    const { error } = await createClient().from("activity_log").insert({
      actor_id: user?.id ?? null,
      actor_username: profile?.display_name || profile?.username || "",
      action,
      details,
      metadata,
    });
    return error;
  }

  async function saveTab(section: string, fields: FormField[]) {
    if (!user) {
      setMessage("Your session is still loading. Please try again.");
      return;
    }
    setSaving(true);
    setMessage(null);
    const payload = Object.fromEntries(fields.map((field) => [field, dateFields.has(field) && !form[field] ? null : form[field]])) as Database["public"]["Tables"]["monthly_forms"]["Update"];
    const { error } = await createClient().from("monthly_forms").update({ ...payload, updated_by: user.id }).eq("id", form.id);
    if (error) {
      setMessage(`Could not save ${section.toLowerCase()}: ${error.message}`);
    } else {
      const logError = await logAction("form_updated", `Saved ${section} section.`, { form_id: form.id, service_user_id: serviceUser.id, section });
      setMessage(logError ? `${section} saved, but activity logging failed: ${logError.message}` : `${section} saved.`);
    }
    setSaving(false);
  }

  async function saveSharedDetails() {
    if (!user) {
      setSharedMessage("Your session is still loading. Please try again.");
      return;
    }
    setSharedSaving(true);
    setSharedMessage(null);
    const { error } = await createClient().from("monthly_forms").update({ key_worker_name: form.key_worker_name, session_datetime: form.session_datetime, updated_by: user.id }).eq("id", form.id);
    if (error) {
      setSharedMessage(`Could not save session details: ${error.message}`);
    } else {
      const logError = await logAction("form_updated", "Saved key worker and session details.", { form_id: form.id, service_user_id: serviceUser.id, section: "Session details" });
      setSharedMessage(logError ? `Details saved, but activity logging failed: ${logError.message}` : "Session details saved.");
    }
    setSharedSaving(false);
  }

  const tabProps = { form, onChange: updateField, onSave: saveTab, saving, message };

  return <div className="space-y-6"><section className="grid gap-4 rounded-xl border bg-card p-4 md:grid-cols-[1fr_1fr_auto] md:items-end"><div><Label htmlFor="key_worker_name">Key worker name</Label><Input id="key_worker_name" value={form.key_worker_name} onBlur={() => void saveSharedDetails()} onChange={(event) => updateField("key_worker_name", event.target.value)} /></div><div><Label htmlFor="session_datetime">Session date and time</Label><Input id="session_datetime" type="datetime-local" value={form.session_datetime} onBlur={() => void saveSharedDetails()} onChange={(event) => updateField("session_datetime", event.target.value)} /></div><div className="pb-0.5"><Button disabled={sharedSaving} onClick={() => void saveSharedDetails()} variant="outline">{sharedSaving ? "Saving..." : "Save session details"}</Button></div>{sharedMessage && <p className="text-sm text-muted-foreground md:col-span-3">{sharedMessage}</p>}</section><Tabs defaultValue="health"><TabsList className="h-auto w-full flex-wrap justify-start"><TabsTrigger value="health">Health</TabsTrigger><TabsTrigger value="finances">Finances</TabsTrigger><TabsTrigger value="shopping">Shopping</TabsTrigger><TabsTrigger value="support-plan">Support plan</TabsTrigger><TabsTrigger value="family-comms">Family comms</TabsTrigger><TabsTrigger value="goals">Goals</TabsTrigger><TabsTrigger value="wellbeing">Wellbeing</TabsTrigger></TabsList><TabsContent className="pt-4" value="health"><HealthTab {...tabProps} appointmentTypes={appointmentTypes} appointments={appointments} serviceUserId={serviceUser.id} /></TabsContent><TabsContent className="pt-4" value="finances"><FinancesTab {...tabProps} /></TabsContent><TabsContent className="pt-4" value="shopping"><ShoppingTab {...tabProps} /></TabsContent><TabsContent className="pt-4" value="support-plan"><SupportPlanTab {...tabProps} /></TabsContent><TabsContent className="pt-4" value="family-comms"><FamilyCommsTab {...tabProps} /></TabsContent><TabsContent className="pt-4" value="goals"><GoalsTab {...tabProps} /></TabsContent><TabsContent className="pt-4" value="wellbeing"><WellbeingTab {...tabProps} /></TabsContent></Tabs></div>;
}
