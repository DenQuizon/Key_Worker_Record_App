import { redirect } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateUK } from "@/lib/date";
import { createClient } from "@/lib/supabase/server";

function formatTimestampUK(timestamp: string) {
  return `${formatDateUK(timestamp)}, ${new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(timestamp))}`;
}

export default async function ActivityLogPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "supervisor") redirect("/dashboard");

  const { data: activityLog, error } = await supabase
    .from("activity_log")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;

  return (
    <Card>
      <CardHeader><CardTitle>Activity Log</CardTitle></CardHeader>
      <CardContent><div className="overflow-x-auto rounded-lg border"><table className="w-full min-w-200 text-left text-sm"><thead className="bg-muted/60 text-muted-foreground"><tr><th className="px-3 py-2 font-medium">Timestamp</th><th className="px-3 py-2 font-medium">Actor</th><th className="px-3 py-2 font-medium">Action</th><th className="px-3 py-2 font-medium">Details</th></tr></thead><tbody>{activityLog.map((entry) => <tr className="border-t" key={entry.id}><td className="whitespace-nowrap px-3 py-3">{formatTimestampUK(entry.created_at)}</td><td className="px-3 py-3">{entry.actor_username || "—"}</td><td className="px-3 py-3 font-medium">{entry.action}</td><td className="px-3 py-3">{entry.details}</td></tr>)}{activityLog.length === 0 && <tr><td className="px-3 py-6 text-center text-muted-foreground" colSpan={4}>No activity has been logged yet.</td></tr>}</tbody></table></div></CardContent>
    </Card>
  );
}
