import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getAppointmentUrgency } from "@/lib/appointments";
import { formatDateUK } from "@/lib/date";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const [{ data: serviceUsers, error: serviceUsersError }, { data: appointments, error: appointmentsError }] = await Promise.all([
    supabase.from("service_users").select("*").order("name"),
    supabase.from("appointments").select("*"),
  ]);
  if (serviceUsersError) throw serviceUsersError;
  if (appointmentsError) throw appointmentsError;

  const namesById = new Map(serviceUsers.map((serviceUser) => [serviceUser.id, serviceUser.name]));
  const urgentAppointments = appointments
    .map((appointment) => ({ appointment, urgency: getAppointmentUrgency(appointment.next_due) }))
    .filter(({ urgency }) => urgency === "overdue" || urgency === "warning")
    .sort((left, right) => (left.appointment.next_due ?? "9999-12-31").localeCompare(right.appointment.next_due ?? "9999-12-31"));
  const overdueCount = urgentAppointments.filter(({ urgency }) => urgency === "overdue").length;
  const warningCount = urgentAppointments.filter(({ urgency }) => urgency === "warning").length;
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle>Appointment overview</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className={`rounded-lg border p-4 ${overdueCount > 0 ? "border-red-200 bg-red-50/80 dark:border-red-900 dark:bg-red-950/20" : "bg-muted/40"}`}><p className="text-sm font-medium text-muted-foreground">Overdue appointments</p><p className={`mt-1 text-3xl font-semibold ${overdueCount > 0 ? "text-red-700 dark:text-red-300" : ""}`}>{overdueCount}</p></div>
          <div className={`rounded-lg border p-4 ${warningCount > 0 ? "border-amber-200 bg-amber-50/80 dark:border-amber-900 dark:bg-amber-950/20" : "bg-muted/40"}`}><p className="text-sm font-medium text-muted-foreground">Due within 14 days</p><p className={`mt-1 text-3xl font-semibold ${warningCount > 0 ? "text-amber-700 dark:text-amber-300" : ""}`}>{warningCount}</p></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Appointments needing attention</CardTitle></CardHeader>
        <CardContent>
          {urgentAppointments.length === 0 ? <p className="text-sm text-muted-foreground">No upcoming or overdue appointments.</p> : <div className="overflow-x-auto rounded-lg border"><table className="w-full min-w-160 text-left text-sm"><thead className="bg-muted/60 text-muted-foreground"><tr><th className="px-3 py-2 font-medium">Service user</th><th className="px-3 py-2 font-medium">Appointment</th><th className="px-3 py-2 font-medium">Next due</th><th className="px-3 py-2 font-medium">Status</th></tr></thead><tbody>{urgentAppointments.map(({ appointment, urgency }) => <tr className={urgency === "overdue" ? "border-t border-l-4 border-l-red-600 bg-red-50/80 dark:bg-red-950/20" : "border-t border-l-4 border-l-amber-500 bg-amber-50/80 dark:bg-amber-950/20"} key={appointment.id}><td className="px-3 py-3 font-medium">{namesById.get(appointment.service_user_id) ?? "Unknown service user"}</td><td className="px-3 py-3">{appointment.name || "Unnamed appointment"}</td><td className="px-3 py-3">{formatDateUK(appointment.next_due)}</td><td className="px-3 py-3"><Badge className={urgency === "overdue" ? "border-red-200 bg-red-100 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300" : "border-amber-200 bg-amber-100 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300"} variant="outline">{urgency === "overdue" ? "Overdue" : "Due within 14 days"}</Badge></td></tr>)}</tbody></table></div>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Service users</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {serviceUsers.map((serviceUser) => <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3" key={serviceUser.id}><span className="font-medium">{serviceUser.name}</span><Button nativeButton={false} render={<Link href={`/forms/${serviceUser.id}/${currentYear}/${currentMonth}`} />} size="sm" variant="outline">Open this month&apos;s form</Button></div>)}
          {serviceUsers.length === 0 && <p className="text-sm text-muted-foreground">No service users have been added yet.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
