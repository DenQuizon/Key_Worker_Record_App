export type AppRole = "staff" | "supervisor";
export type YesNo = "Yes" | "No";
export type BookedStatus = YesNo | "N/A";

export type Profile = {
  id: string;
  username: string | null;
  display_name: string | null;
  role: AppRole;
  first_login: boolean;
};

export type ServiceUser = {
  id: string;
  name: string;
  date_of_birth: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type AppointmentType = {
  id: string;
  name: string;
  created_by: string | null;
  created_at: string;
};

export type Appointment = {
  id: string;
  service_user_id: string;
  appointment_type_id: string | null;
  name: string;
  last_seen: string | null;
  next_due: string | null;
  booked: BookedStatus;
  position: number;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
};

export type MonthlyForm = {
  id: string;
  service_user_id: string;
  form_month: number;
  form_year: number;
  key_worker_name: string;
  session_datetime: string;
  session_multi_dates: string;
  caredocs_contacts: YesNo;
  caredocs_careplan: YesNo;
  caredocs_meds: YesNo;
  caredocs_bodymap: YesNo;
  caredocs_charts: YesNo;
  caredocs_health_action_plan: YesNo;
  weight: string;
  bp: string;
  weight_bp_comments: string;
  health_concerns: string;
  health_concerns_comments: string;
  nails_check: string;
  nails_date: string | null;
  nails_comments: string;
  hair_check: string;
  hair_date: string | null;
  hair_comments: string;
  mar_sheets_check: string;
  mar_sheets_comments: string;
  finance_cash_box: string;
  finance_top_up: string;
  finance_take_out: string;
  finance_diary_datetime: string;
  finance_diary_staff: string;
  shop_toiletries: string;
  shop_toiletries_comments: string;
  shop_clothes: string;
  shop_clothes_comments: string;
  shop_personal_items: string;
  shop_personal_items_comments: string;
  support_plan_actions: string;
  support_plan_actions_date: string | null;
  support_plan_actions_signed: string;
  family_comm_made: string;
  family_comm_datetime: string;
  family_comm_reason: string;
  family_comm_issues: string;
  current_goal: string;
  last_goal_progress: string;
  feeling_response: string;
  feeling_icon_selected: string;
  happy_response: string;
  care_icon_selected: string;
  other_notes: string;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
};

type Insert<T> = Partial<T>;
type Update<T> = Partial<Omit<T, "id" | "created_at" | "updated_at">>;

type ActivityLog = {
  id: number;
  actor_id: string | null;
  actor_username: string;
  action: string;
  details: string;
  metadata: Record<string, unknown>;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: {
          id: string;
          username?: string | null;
          display_name?: string | null;
          role?: AppRole;
          first_login?: boolean;
        };
        Update: {
          username?: string | null;
          display_name?: string | null;
          role?: AppRole;
          first_login?: boolean;
        };
        Relationships: [];
      };
      service_users: {
        Row: ServiceUser;
        Insert: Insert<ServiceUser> & Pick<ServiceUser, "name">;
        Update: Update<ServiceUser>;
        Relationships: [];
      };
      appointment_types: {
        Row: AppointmentType;
        Insert: Insert<AppointmentType> & Pick<AppointmentType, "name">;
        Update: Update<AppointmentType>;
        Relationships: [];
      };
      appointments: {
        Row: Appointment;
        Insert: Insert<Appointment> & Pick<Appointment, "service_user_id">;
        Update: Update<Appointment>;
        Relationships: [];
      };
      monthly_forms: {
        Row: MonthlyForm;
        Insert: Insert<MonthlyForm> & Pick<MonthlyForm, "service_user_id" | "form_month" | "form_year">;
        Update: Update<MonthlyForm>;
        Relationships: [];
      };
      activity_log: {
        Row: ActivityLog;
        Insert: Insert<ActivityLog> & Pick<ActivityLog, "action">;
        Update: Update<ActivityLog>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      app_role: AppRole;
      booked_status: BookedStatus;
      yes_no: YesNo;
    };
    CompositeTypes: Record<string, never>;
  };
};
