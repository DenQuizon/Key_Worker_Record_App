-- Key Worker Records V2 — initial schema + RLS
-- Applied to Supabase project "Key Worker Records" (ref cbsnytujraxjbdlmssei)

create extension if not exists pgcrypto;

do $$
begin
    create type public.app_role as enum ('staff', 'supervisor');
exception
    when duplicate_object then null;
end $$;

do $$
begin
    create type public.booked_status as enum ('Yes', 'No', 'N/A');
exception
    when duplicate_object then null;
end $$;

do $$
begin
    create type public.yes_no as enum ('Yes', 'No');
exception
    when duplicate_object then null;
end $$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = timezone('utc', now());
    return new;
end;
$$;

-- profiles ------------------------------------------------------------

create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    username text not null unique,
    display_name text not null default '',
    role public.app_role not null default 'staff',
    first_login boolean not null default true,
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now())
);

-- service_users ---------------------------------------------------------

create table if not exists public.service_users (
    id uuid primary key default gen_random_uuid(),
    name text not null unique,
    date_of_birth date,
    created_by uuid references auth.users(id),
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now())
);

-- appointment_types (global, shared dropdown) ----------------------------

create table if not exists public.appointment_types (
    id uuid primary key default gen_random_uuid(),
    name text not null unique,
    created_by uuid references auth.users(id),
    created_at timestamptz not null default timezone('utc', now())
);

-- appointments (service_user level -> carries forward automatically) ----

create table if not exists public.appointments (
    id uuid primary key default gen_random_uuid(),
    service_user_id uuid not null references public.service_users(id) on delete cascade,
    appointment_type_id uuid references public.appointment_types(id),
    name text not null default '',
    last_seen date,
    next_due date,
    booked public.booked_status not null default 'N/A',
    position integer not null default 0,
    created_by uuid references auth.users(id),
    updated_by uuid references auth.users(id),
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now())
);

-- monthly_forms -----------------------------------------------------------

create table if not exists public.monthly_forms (
    id uuid primary key default gen_random_uuid(),
    service_user_id uuid not null references public.service_users(id) on delete cascade,
    form_month integer not null check (form_month between 1 and 12),
    form_year integer not null check (form_year >= 2020 and form_year <= 2100),
    key_worker_name text default '',
    session_datetime text default '',
    session_multi_dates text default '',

    -- Carry-forward fields: pre-filled from the prior month's form as an editable default.
    caredocs_contacts public.yes_no not null default 'Yes',
    caredocs_careplan public.yes_no not null default 'Yes',
    caredocs_meds public.yes_no not null default 'Yes',
    caredocs_bodymap public.yes_no not null default 'Yes',
    caredocs_charts public.yes_no not null default 'Yes',
    caredocs_health_action_plan public.yes_no not null default 'Yes',

    -- Fresh-every-month fields: always blank on a newly created form.
    weight text default '',
    bp text default '',
    weight_bp_comments text default '',
    health_concerns text default '',
    health_concerns_comments text default '',
    nails_check text default '',
    nails_date date,
    nails_comments text default '',
    hair_check text default '',
    hair_date date,
    hair_comments text default '',
    mar_sheets_check text default '',
    mar_sheets_comments text default '',

    finance_cash_box text default '',
    finance_top_up text default '',
    finance_take_out text default '',
    finance_diary_datetime text default '',
    finance_diary_staff text default '',

    shop_toiletries text default '',
    shop_toiletries_comments text default '',
    shop_clothes text default '',
    shop_clothes_comments text default '',
    shop_personal_items text default '',
    shop_personal_items_comments text default '',

    support_plan_actions text default '',
    support_plan_actions_date date,
    support_plan_actions_signed text default '',

    family_comm_made text default '',
    family_comm_datetime text default '',
    family_comm_reason text default '',
    family_comm_issues text default '',

    current_goal text default '',
    last_goal_progress text default '',

    feeling_response text default '',
    feeling_icon_selected text default '',
    happy_response text default '',
    care_icon_selected text default '',

    other_notes text default '',

    created_by uuid references auth.users(id),
    updated_by uuid references auth.users(id),
    created_at timestamptz not null default timezone('utc', now()),
    updated_at timestamptz not null default timezone('utc', now()),
    constraint monthly_forms_service_user_month_year_unique unique (service_user_id, form_month, form_year)
);

-- activity_log --------------------------------------------------------

create table if not exists public.activity_log (
    id bigint generated by default as identity primary key,
    actor_id uuid references auth.users(id),
    actor_username text default '',
    action text not null,
    details text default '',
    metadata jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default timezone('utc', now())
);

-- updated_at triggers ---------------------------------------------------

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_service_users_updated_at on public.service_users;
create trigger set_service_users_updated_at
before update on public.service_users
for each row execute function public.set_updated_at();

drop trigger if exists set_appointments_updated_at on public.appointments;
create trigger set_appointments_updated_at
before update on public.appointments
for each row execute function public.set_updated_at();

drop trigger if exists set_monthly_forms_updated_at on public.monthly_forms;
create trigger set_monthly_forms_updated_at
before update on public.monthly_forms
for each row execute function public.set_updated_at();

-- role helper functions --------------------------------------------------

create or replace function public.get_my_role()
returns public.app_role
language sql
stable
security definer
set search_path = public
as $$
    select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_supervisor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
    select coalesce(
        (select role = 'supervisor' from public.profiles where id = auth.uid()),
        false
    );
$$;

grant execute on function public.get_my_role() to authenticated;
grant execute on function public.is_supervisor() to authenticated;

-- auto-create profile on signup ------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
    base_username text;
    safe_username text;
begin
    base_username := coalesce(
        new.raw_user_meta_data ->> 'username',
        split_part(coalesce(new.email, 'user'), '@', 1),
        'user'
    );

    safe_username := regexp_replace(lower(base_username), '[^a-z0-9._-]', '', 'g');
    if safe_username = '' then
        safe_username := 'user';
    end if;

    insert into public.profiles (id, username, display_name, role, first_login)
    values (
        new.id,
        safe_username || '_' || left(new.id::text, 8),
        coalesce(new.raw_user_meta_data ->> 'display_name', base_username),
        'staff',
        true
    )
    on conflict (id) do nothing;

    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- RLS ---------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.service_users enable row level security;
alter table public.appointment_types enable row level security;
alter table public.appointments enable row level security;
alter table public.monthly_forms enable row level security;
alter table public.activity_log enable row level security;

-- profiles: users see themselves; supervisors see/manage everyone
drop policy if exists profiles_select_self_or_supervisor on public.profiles;
create policy profiles_select_self_or_supervisor
on public.profiles for select to authenticated
using (auth.uid() = id or public.is_supervisor());

drop policy if exists profiles_insert_self on public.profiles;
create policy profiles_insert_self
on public.profiles for insert to authenticated
with check (auth.uid() = id);

drop policy if exists profiles_update_self_or_supervisor on public.profiles;
create policy profiles_update_self_or_supervisor
on public.profiles for update to authenticated
using (auth.uid() = id or public.is_supervisor())
with check (auth.uid() = id or public.is_supervisor());

drop policy if exists profiles_delete_supervisor on public.profiles;
create policy profiles_delete_supervisor
on public.profiles for delete to authenticated
using (public.is_supervisor());

-- service_users / appointment_types / appointments / monthly_forms:
-- any authenticated staff or supervisor can read and write (matches the
-- original desktop app's model — all key workers share the same caseload)
drop policy if exists service_users_all_authenticated on public.service_users;
create policy service_users_all_authenticated
on public.service_users for all to authenticated
using (true) with check (true);

drop policy if exists appointment_types_all_authenticated on public.appointment_types;
create policy appointment_types_all_authenticated
on public.appointment_types for all to authenticated
using (true) with check (true);

drop policy if exists appointments_all_authenticated on public.appointments;
create policy appointments_all_authenticated
on public.appointments for all to authenticated
using (true) with check (true);

drop policy if exists monthly_forms_all_authenticated on public.monthly_forms;
create policy monthly_forms_all_authenticated
on public.monthly_forms for all to authenticated
using (true) with check (true);

-- activity_log: anyone authenticated can write (their own actions);
-- only supervisors can read it back
drop policy if exists activity_log_insert_authenticated on public.activity_log;
create policy activity_log_insert_authenticated
on public.activity_log for insert to authenticated
with check (true);

drop policy if exists activity_log_select_supervisor on public.activity_log;
create policy activity_log_select_supervisor
on public.activity_log for select to authenticated
using (public.is_supervisor());

-- seed default appointment types -----------------------------------------

insert into public.appointment_types (name)
values ('Dentist'), ('Optician'), ('GP LD / Meds Review'), ('Flu Jab')
on conflict (name) do nothing;
