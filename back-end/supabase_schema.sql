-- ============================================
-- SUPABASE SCHEMA FOR EXPENSE TRACKER
-- ============================================
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================

-- 1. PROFILES TABLE (extends auth.users with app-specific fields)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null,
  tutorial_completed boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. TRANSACTIONS TABLE
create table transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  type text not null check (type in ('income', 'expense')),
  amount numeric not null,
  category text not null,
  note text,
  payment_method text default 'cash' check (payment_method in ('cash', 'upi', 'card')),
  date timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 3. BUDGETS TABLE
create table budgets (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  category text not null,
  amount numeric not null check (amount >= 1),
  alert_threshold integer default 80,
  created_at timestamptz default now(),
  unique(user_id, category)
);

-- 4. SAVINGS GOALS TABLE
create table savings_goals (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  target_amount numeric not null,
  current_amount numeric default 0,
  emoji text default '🎯',
  created_at timestamptz default now()
);

-- ============================================
-- ENABLE ROW LEVEL SECURITY (RLS)
-- ============================================

alter table profiles enable row level security;
alter table transactions enable row level security;
alter table budgets enable row level security;
alter table savings_goals enable row level security;

-- ============================================
-- RLS POLICIES — Users can only access their own data
-- ============================================

-- Profiles
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can delete own profile" on profiles for delete using (auth.uid() = id);

-- Transactions
create policy "Users can view own transactions" on transactions for select using (auth.uid() = user_id);
create policy "Users can insert own transactions" on transactions for insert with check (auth.uid() = user_id);
create policy "Users can update own transactions" on transactions for update using (auth.uid() = user_id);
create policy "Users can delete own transactions" on transactions for delete using (auth.uid() = user_id);

-- Budgets
create policy "Users can view own budgets" on budgets for select using (auth.uid() = user_id);
create policy "Users can insert own budgets" on budgets for insert with check (auth.uid() = user_id);
create policy "Users can update own budgets" on budgets for update using (auth.uid() = user_id);
create policy "Users can delete own budgets" on budgets for delete using (auth.uid() = user_id);

-- Savings Goals
create policy "Users can view own savings_goals" on savings_goals for select using (auth.uid() = user_id);
create policy "Users can insert own savings_goals" on savings_goals for insert with check (auth.uid() = user_id);
create policy "Users can update own savings_goals" on savings_goals for update using (auth.uid() = user_id);
create policy "Users can delete own savings_goals" on savings_goals for delete using (auth.uid() = user_id);

-- ============================================
-- AUTO-CREATE PROFILE ON SIGNUP (Trigger)
-- ============================================

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', '')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================
-- 5. DUES TABLE (Pending money to receive / Debts to pay)
-- ============================================

create table dues (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  type text not null check (type in ('pending', 'debt')),
  person_name text not null,
  description text,
  amount numeric not null check (amount > 0),
  date timestamptz default now(),
  settled boolean default false,
  created_at timestamptz default now()
);

alter table dues enable row level security;

create policy "Users can view own dues" on dues for select using (auth.uid() = user_id);
create policy "Users can insert own dues" on dues for insert with check (auth.uid() = user_id);
create policy "Users can update own dues" on dues for update using (auth.uid() = user_id);
create policy "Users can delete own dues" on dues for delete using (auth.uid() = user_id);

-- ============================================
-- 6. NOTIFICATIONS TABLE
-- ============================================

create table notifications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  message text not null,
  type text default 'info',
  is_read boolean default false,
  email_sent boolean default false,
  created_at timestamptz default now()
);

alter table notifications enable row level security;

create policy "Users can view own notifications" on notifications for select using (auth.uid() = user_id);
create policy "Users can update own notifications" on notifications for update using (auth.uid() = user_id);
create policy "Users can delete own notifications" on notifications for delete using (auth.uid() = user_id);
