import { notFound } from "next/navigation";

import { FormTabs } from "@/components/forms/FormTabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateUK } from "@/lib/date";
import { getOrCreateMonthlyForm } from "@/lib/forms";
import { createClient } from "@/lib/supabase/server";

type FormPageProps = {
  params: Promise<{ serviceUserId: string; year: string; month: string }>;
};

export default async function MonthlyFormPage({ params }: FormPageProps) {
  const { serviceUserId, year: yearParam, month: monthParam } = await params;
  const year = Number(yearParam);
  const month = Number(monthParam);
  if (!Number.isInteger(year) || year < 2020 || year > 2100 || !Number.isInteger(month) || month < 1 || month > 12) notFound();

  const supabase = await createClient();
  const { data: serviceUser, error: serviceUserError } = await supabase.from("service_users").select("*").eq("id", serviceUserId).maybeSingle();
  if (serviceUserError) throw serviceUserError;
  if (!serviceUser) notFound();

  const form = await getOrCreateMonthlyForm(supabase, serviceUserId, year, month);
  const [{ data: appointmentTypes, error: appointmentTypesError }, { data: appointments, error: appointmentsError }] = await Promise.all([
    supabase.from("appointment_types").select("*").order("name"),
    supabase.from("appointments").select("*").eq("service_user_id", serviceUserId).order("position").order("created_at"),
  ]);
  if (appointmentTypesError) throw appointmentTypesError;
  if (appointmentsError) throw appointmentsError;

  const period = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(new Date(year, month - 1, 1));

  return <div className="space-y-6"><Card><CardHeader className="gap-4 sm:flex-row sm:items-start sm:justify-between"><div><CardTitle>{serviceUser.name}</CardTitle><CardDescription>DOB: {formatDateUK(serviceUser.date_of_birth)} · {period}</CardDescription></div><Button nativeButton={false} render={<a href={`/api/pdf/${serviceUser.id}/${year}/${month}`} target="_blank" rel="noreferrer" />} variant="outline">Export PDF</Button></CardHeader><CardContent><p className="text-sm text-muted-foreground">Monthly key worker record</p></CardContent></Card><FormTabs appointmentTypes={appointmentTypes} appointments={appointments} initialForm={form} serviceUser={serviceUser} /></div>;
}
