import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { createElement, type ReactElement } from "react";

import { KeyWorkerRecordDocument } from "@/lib/pdf/KeyWorkerRecordDocument";
import { createClient } from "@/lib/supabase/server";

type RouteProps = {
  params: Promise<{ serviceUserId: string; year: string; month: string }>;
};

export async function GET(_request: Request, { params }: RouteProps) {
  const { serviceUserId, year: yearParam, month: monthParam } = await params;
  const year = Number(yearParam);
  const month = Number(monthParam);

  if (!Number.isInteger(year) || year < 2020 || year > 2100 || !Number.isInteger(month) || month < 1 || month > 12) {
    return Response.json({ error: "Please provide a valid form year and month." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    return Response.json({ error: "You must be signed in to export a PDF." }, { status: 401 });
  }

  const [{ data: serviceUser, error: serviceUserError }, { data: form, error: formError }, { data: appointments, error: appointmentsError }] = await Promise.all([
    supabase.from("service_users").select("*").eq("id", serviceUserId).maybeSingle(),
    supabase.from("monthly_forms").select("*").eq("service_user_id", serviceUserId).eq("form_year", year).eq("form_month", month).maybeSingle(),
    supabase.from("appointments").select("*").eq("service_user_id", serviceUserId).order("position").order("created_at"),
  ]);

  if (serviceUserError) throw serviceUserError;
  if (formError) throw formError;
  if (appointmentsError) throw appointmentsError;
  if (!serviceUser) return Response.json({ error: "Service user not found." }, { status: 404 });
  if (!form) return Response.json({ error: "No form exists yet for this period." }, { status: 404 });

  const periodLabel = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(new Date(year, month - 1, 1));
  const document = createElement(KeyWorkerRecordDocument, { serviceUser, form, appointments, periodLabel }) as ReactElement<DocumentProps>;
  const pdf = await renderToBuffer(document);
  const filename = `key-worker-record-${year}-${String(month).padStart(2, "0")}.pdf`;

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename=\"${filename}\"`,
      "Cache-Control": "private, no-store",
    },
  });
}
