import type { MonthlyForm } from "@/types/database";

export type FormField = Exclude<
  keyof MonthlyForm,
  "id" | "service_user_id" | "form_month" | "form_year" | "created_at" | "updated_at" | "created_by" | "updated_by"
>;

export type MonthlyFormTabProps = {
  form: MonthlyForm;
  onChange: (field: FormField, value: string) => void;
  onSave: (section: string, fields: FormField[]) => Promise<void>;
  saving: boolean;
  message: string | null;
};
