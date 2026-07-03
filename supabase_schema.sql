-- Run this in your Supabase SQL Editor to create the table
create table public.support_tickets (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  name text not null,
  email text not null,
  phone text,
  topic text not null,
  message text not null
);

-- Set up Row Level Security (RLS)
alter table public.support_tickets enable row level security;

-- Allow anonymous inserts (so your public form can submit data)
create policy "Allow anonymous inserts"
on public.support_tickets for insert
to anon
with check (true);

-- (Optional) Only allow authenticated admins to view tickets
create policy "Allow admins to select"
on public.support_tickets for select
to authenticated
using (true);
