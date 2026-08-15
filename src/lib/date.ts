/** UK date formatting used everywhere in the app — dd/mm/yyyy, never the US format. */
export function formatDateUK(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

/** Parses a UK dd/mm/yyyy string into an ISO yyyy-mm-dd string for storage/comparison. */
export function parseUKDateToISO(ukDate: string): string | null {
  const match = ukDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const [, dd, mm, yyyy] = match;
  return `${yyyy}-${mm}-${dd}`;
}
