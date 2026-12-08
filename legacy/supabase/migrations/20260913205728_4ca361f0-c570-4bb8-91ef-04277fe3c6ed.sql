create table public.chat_thread_accounts (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid references public.chat_threads(id) on delete cascade not null,
  audit_account_id uuid references public.audit_accounts(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  created_at timestamptz not null default now(),
  unique (thread_id, audit_account_id)
);

create index chat_thread_accounts_thread_idx on public.chat_thread_accounts (thread_id);
create index chat_thread_accounts_user_idx on public.chat_thread_accounts (user_id);

grant select, insert, delete on public.chat_thread_accounts to authenticated;
grant all on public.chat_thread_accounts to service_role;

alter table public.chat_thread_accounts enable row level security;

create policy "Users can view their own thread accounts"
  on public.chat_thread_accounts for select to authenticated
  using (auth.uid() = user_id);

create policy "Users can attach accounts to their own threads"
  on public.chat_thread_accounts for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Users can remove accounts from their own threads"
  on public.chat_thread_accounts for delete to authenticated
  using (auth.uid() = user_id);