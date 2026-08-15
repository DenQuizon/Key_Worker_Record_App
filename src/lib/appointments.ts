export function getAppointmentUrgency(
  nextDue: string | null,
): "overdue" | "warning" | "ok" | "none" {
  if (!nextDue) return "none";

  const due = new Date(`${nextDue.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(due.getTime())) return "none";

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const warningEnd = new Date(today);
  warningEnd.setDate(warningEnd.getDate() + 14);

  if (due < today) return "overdue";
  if (due <= warningEnd) return "warning";
  return "ok";
}
