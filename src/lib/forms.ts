import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database, MonthlyForm } from "@/types/database";

const carryForwardColumns = [
  "caredocs_contacts",
  "caredocs_careplan",
  "caredocs_meds",
  "caredocs_bodymap",
  "caredocs_charts",
  "caredocs_health_action_plan",
] as const;

export async function getOrCreateMonthlyForm(
  supabase: SupabaseClient<Database>,
  serviceUserId: string,
  year: number,
  month: number,
): Promise<MonthlyForm> {
  const { data: existing, error: existingError } = await supabase
    .from("monthly_forms")
    .select("*")
    .eq("service_user_id", serviceUserId)
    .eq("form_year", year)
    .eq("form_month", month)
    .maybeSingle();

  if (existingError) throw existingError;
  if (existing) return existing;

  const { data: prior, error: priorError } = await supabase
    .from("monthly_forms")
    .select("*")
    .eq("service_user_id", serviceUserId)
    .or(`form_year.lt.${year},and(form_year.eq.${year},form_month.lt.${month})`)
    .order("form_year", { ascending: false })
    .order("form_month", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (priorError) throw priorError;

  const carriedValues = prior
    ? Object.fromEntries(carryForwardColumns.map((column) => [column, prior[column]]))
    : {};

  const { data: form, error: insertError } = await supabase
    .from("monthly_forms")
    .insert({
      service_user_id: serviceUserId,
      form_year: year,
      form_month: month,
      ...carriedValues,
    })
    .select("*")
    .single();

  if (insertError) {
    if (insertError.code === "23505") {
      const { data: concurrentForm, error: concurrentError } = await supabase
        .from("monthly_forms")
        .select("*")
        .eq("service_user_id", serviceUserId)
        .eq("form_year", year)
        .eq("form_month", month)
        .single();
      if (concurrentError) throw concurrentError;
      return concurrentForm;
    }
    throw insertError;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  let actorUsername = "";
  if (user) {
    const { data: actorProfile } = await supabase
      .from("profiles")
      .select("display_name, username")
      .eq("id", user.id)
      .maybeSingle();
    actorUsername = actorProfile?.display_name || actorProfile?.username || "";
  }
  await supabase.from("activity_log").insert({
    actor_id: user?.id ?? null,
    actor_username: actorUsername,
    action: "form_created",
    details: prior
      ? "Created monthly form with CareDocs checks carried forward from the prior form."
      : "Created the first monthly form for this service user.",
    metadata: { service_user_id: serviceUserId, form_year: year, form_month: month },
  });

  return form;
}
