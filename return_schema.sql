-- Run this in your Supabase SQL Editor to create the return requests table
create table public.return_requests (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  order_number text not null,
  email text not null,
  reason text not null,
  condition text not null,
  comments text
);

-- Set up Row Level Security (RLS)
alter table public.return_requests enable row level security;

-- Allow anonymous inserts (so your public form can submit data)
create policy "Allow anonymous inserts"
on public.return_requests for insert
to anon
with check (true);

-- (Optional) Only allow authenticated admins to view requests
create policy "Allow admins to select"
on public.return_requests for select
to authenticated
using (true);
