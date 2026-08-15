"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";

import { getAppointmentUrgency } from "@/lib/appointments";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UKDateInput } from "@/components/ui/uk-date-input";
import type { Appointment, AppointmentType, BookedStatus, Database } from "@/types/database";

type AppointmentsSectionProps = {
  serviceUserId: string;
  initialAppointments: Appointment[];
  appointmentTypes: AppointmentType[];
};

const ADD_NEW_TYPE = "__add_new_type__";
const NO_TYPE = "__no_appointment_type__";

function urgencyStyles(nextDue: string | null) {
  const urgency = getAppointmentUrgency(nextDue);
  if (urgency === "overdue") return { label: "Overdue", className: "border-l-4 border-l-red-600 bg-red-50/80 dark:bg-red-950/20" };
  if (urgency === "warning") return { label: "Due within 14 days", className: "border-l-4 border-l-amber-500 bg-amber-50/80 dark:bg-amber-950/20" };
  return { label: null, className: "border-l-4 border-l-transparent" };
}

export function AppointmentsSection({ serviceUserId, initialAppointments, appointmentTypes }: AppointmentsSectionProps) {
  const { user, profile } = useAuth();
  const [appointments, setAppointments] = useState(initialAppointments);
  const [types, setTypes] = useState(appointmentTypes);
  const [newTypeName, setNewTypeName] = useState("");
  const [newTypeForAppointment, setNewTypeForAppointment] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const actorUsername = profile?.display_name || profile?.username || "";

  function changeLocal(id: string, patch: Partial<Appointment>) {
    setAppointments((items) => items.map((item) => item.id === id ? { ...item, ...patch } : item));
  }

  async function saveAppointment(id: string, patch: Database["public"]["Tables"]["appointments"]["Update"]) {
    const supabase = createClient();
    const { error } = await supabase.from("appointments").update({ ...patch, updated_by: user?.id ?? null }).eq("id", id);
    if (error) setStatus(`Could not save appointment: ${error.message}`);
  }

  async function selectType(appointmentId: string, typeId: string | null) {
    if (typeId === ADD_NEW_TYPE) {
      setNewTypeForAppointment(appointmentId);
      return;
    }
    const type = types.find((item) => item.id === typeId);
    const patch = type ? { appointment_type_id: type.id, name: type.name } : { appointment_type_id: null, name: "" };
    changeLocal(appointmentId, patch);
    await saveAppointment(appointmentId, patch);
  }

  async function addAppointment() {
    setBusy(true);
    setStatus(null);
    const supabase = createClient();
    const { data, error } = await supabase.from("appointments").insert({
      service_user_id: serviceUserId,
      booked: "N/A",
      position: appointments.length,
      created_by: user?.id ?? null,
      updated_by: user?.id ?? null,
    }).select("*").single();
    if (error) {
      setStatus(`Could not add appointment: ${error.message}`);
    } else {
      setAppointments((items) => [...items, data]);
      const { error: logError } = await supabase.from("activity_log").insert({
        actor_id: user?.id ?? null,
        actor_username: actorUsername,
        action: "appointment_created",
        details: "Created an appointment row.",
        metadata: { appointment_id: data.id, service_user_id: serviceUserId },
      });
      if (logError) setStatus(`Appointment added, but activity logging failed: ${logError.message}`);
    }
    setBusy(false);
  }

  async function deleteAppointment(appointment: Appointment) {
    if (!window.confirm(`Delete the ${appointment.name || "blank"} appointment?`)) return;
    setBusy(true);
    setStatus(null);
    const supabase = createClient();
    const { error } = await supabase.from("appointments").delete().eq("id", appointment.id);
    if (error) {
      setStatus(`Could not delete appointment: ${error.message}`);
    } else {
      setAppointments((items) => items.filter((item) => item.id !== appointment.id));
      const { error: logError } = await supabase.from("activity_log").insert({
        actor_id: user?.id ?? null,
        actor_username: actorUsername,
        action: "appointment_deleted",
        details: `Deleted appointment${appointment.name ? `: ${appointment.name}` : ""}.`,
        metadata: { appointment_id: appointment.id, service_user_id: serviceUserId },
      });
      if (logError) setStatus(`Appointment deleted, but activity logging failed: ${logError.message}`);
    }
    setBusy(false);
  }

  async function createAppointmentType() {
    const name = newTypeName.trim();
    if (!name || !newTypeForAppointment) return;
    setBusy(true);
    setStatus(null);
    const supabase = createClient();
    let type: AppointmentType | null = null;
    const { data, error } = await supabase.from("appointment_types").insert({ name, created_by: user?.id ?? null }).select("*").single();
    if (error?.code === "23505") {
      const { data: existing, error: existingError } = await supabase.from("appointment_types").select("*").eq("name", name).single();
      if (existingError) setStatus(`Could not find the existing appointment type: ${existingError.message}`);
      else type = existing;
    } else if (error) {
      setStatus(`Could not add appointment type: ${error.message}`);
    } else {
      type = data;
      setTypes((items) => [...items, data].sort((a, b) => a.name.localeCompare(b.name)));
    }

    if (type) {
      const appointmentId = newTypeForAppointment;
      if (!types.some((item) => item.id === type!.id)) setTypes((items) => [...items, type!].sort((a, b) => a.name.localeCompare(b.name)));
      changeLocal(appointmentId, { appointment_type_id: type.id, name: type.name });
      await saveAppointment(appointmentId, { appointment_type_id: type.id, name: type.name });
      setNewTypeForAppointment(null);
      setNewTypeName("");
    }
    setBusy(false);
  }

  return (
    <section className="space-y-3">
      <div>
        <h2 className="font-medium">Appointments</h2>
        <p className="text-sm text-muted-foreground">Appointments belong to this service user and carry forward automatically every month.</p>
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-220 text-left text-sm">
          <thead className="bg-muted/60 text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">Appointment</th>
              <th className="px-3 py-2 font-medium">Last seen</th>
              <th className="px-3 py-2 font-medium">Next due</th>
              <th className="px-3 py-2 font-medium">Booked</th>
              <th className="w-20 px-3 py-2"><span className="sr-only">Delete</span></th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appointment) => {
              const urgency = urgencyStyles(appointment.next_due);

              return (
                <tr className={urgency.className} key={appointment.id}>
                  <td className="min-w-52 px-3 py-2">
                    <Select value={appointment.appointment_type_id ?? NO_TYPE} onValueChange={(value) => void selectType(appointment.id, value ?? null)}>
                      <SelectTrigger className="w-full">
                        <SelectValue>{(value: string) => value === ADD_NEW_TYPE ? "+ Add new type..." : (types.find((type) => type.id === value)?.name ?? "Select appointment")}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={NO_TYPE}>Select appointment</SelectItem>
                        {types.map((type) => <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>)}
                        <SelectItem value={ADD_NEW_TYPE}>+ Add new type...</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="px-3 py-2">
                    <UKDateInput
                      aria-label="Last seen"
                      onBlurCommit={(value) => void saveAppointment(appointment.id, { last_seen: value })}
                      onChange={(value) => changeLocal(appointment.id, { last_seen: value })}
                      value={appointment.last_seen}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <div className="space-y-1">
                      <UKDateInput
                        aria-label="Next due"
                        onBlurCommit={(value) => void saveAppointment(appointment.id, { next_due: value })}
                        onChange={(value) => changeLocal(appointment.id, { next_due: value })}
                        value={appointment.next_due}
                      />
                      {urgency.label && <span className={getAppointmentUrgency(appointment.next_due) === "overdue" ? "text-xs font-medium text-red-700 dark:text-red-300" : "text-xs font-medium text-amber-700 dark:text-amber-300"}>{urgency.label}</span>}
                    </div>
                  </td>
                  <td className="min-w-28 px-3 py-2">
                    <Select value={appointment.booked} onValueChange={(value) => { const booked = (value ?? "N/A") as BookedStatus; changeLocal(appointment.id, { booked }); void saveAppointment(appointment.id, { booked }); }}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="Yes">Yes</SelectItem><SelectItem value="No">No</SelectItem><SelectItem value="N/A">N/A</SelectItem></SelectContent>
                    </Select>
                  </td>
                  <td className="px-3 py-2"><Button aria-label="Delete appointment" disabled={busy} onClick={() => void deleteAppointment(appointment)} size="icon-sm" variant="ghost"><Trash2 /></Button></td>
                </tr>
              );
            })}
            {appointments.length === 0 && <tr><td className="px-3 py-5 text-center text-muted-foreground" colSpan={5}>No appointments recorded yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-3"><Button disabled={busy} onClick={() => void addAppointment()}>{busy ? "Working..." : "Add appointment"}</Button>{status && <span className="text-sm text-muted-foreground">{status}</span>}</div>
      <Dialog open={newTypeForAppointment !== null} onOpenChange={(open) => { if (!open && !busy) { setNewTypeForAppointment(null); setNewTypeName(""); } }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add appointment type</DialogTitle><DialogDescription>This type will be available for every service user.</DialogDescription></DialogHeader>
          <div className="space-y-2"><Label htmlFor="appointment_type_name">Appointment type name</Label><Input autoFocus id="appointment_type_name" value={newTypeName} onChange={(event) => setNewTypeName(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); void createAppointmentType(); } }} /></div>
          <DialogFooter><Button disabled={busy || !newTypeName.trim()} onClick={() => void createAppointmentType()}>{busy ? "Adding..." : "Add type"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
