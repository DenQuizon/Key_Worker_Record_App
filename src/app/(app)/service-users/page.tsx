import Link from "next/link";

import { AddServiceUserForm } from "@/components/AddServiceUserForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateUK } from "@/lib/date";
import { createClient } from "@/lib/supabase/server";

export default async function ServiceUsersPage() {
  const supabase = await createClient();
  const { data: serviceUsers, error } = await supabase.from("service_users").select("*").order("name");
  if (error) throw error;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Service Users</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-160 text-left text-sm">
              <thead className="bg-muted/60 text-muted-foreground"><tr><th className="px-3 py-2 font-medium">Name</th><th className="px-3 py-2 font-medium">DOB</th><th className="px-3 py-2 font-medium"><span className="sr-only">Open monthly form</span></th></tr></thead>
              <tbody>
                {serviceUsers.map((serviceUser) => <tr className="border-t" key={serviceUser.id}><td className="px-3 py-3 font-medium">{serviceUser.name}</td><td className="px-3 py-3">{formatDateUK(serviceUser.date_of_birth) || "—"}</td><td className="px-3 py-3 text-right"><Button nativeButton={false} render={<Link href={`/forms/${serviceUser.id}/${currentYear}/${currentMonth}`} />} size="sm" variant="outline">Open this month&apos;s form</Button></td></tr>)}
                {serviceUsers.length === 0 && <tr><td className="px-3 py-6 text-center text-muted-foreground" colSpan={3}>No service users have been added yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      <section className="space-y-3">
        <div><h2 className="font-semibold">Add service user</h2><p className="text-sm text-muted-foreground">Create a shared record for the care team.</p></div>
        <AddServiceUserForm />
      </section>
    </div>
  );
}
