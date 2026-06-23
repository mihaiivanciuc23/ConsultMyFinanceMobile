-- Create a table to store cached data from external APIs
create table global_cache (
  key text primary key,
  data jsonb not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table global_cache enable row level security;

-- Allow read access to all authenticated/anon users
create policy "Allow public read access"
  on global_cache for select
  using (true);

-- Allow update/insert access (in a real app, this should be restricted to a server-side function or admin)
-- For this MVP/Client-triggered cache, we allow authenticated users to update the cache if it's stale
create policy "Allow public update/insert access"
  on global_cache for insert
  with check (true);

create policy "Allow public update access"
  on global_cache for update
  using (true);
