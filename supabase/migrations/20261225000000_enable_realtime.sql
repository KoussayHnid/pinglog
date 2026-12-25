-- Add PingLog tables to Supabase Realtime/PostgreSQL publications.
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'changelogs'
  ) then
    alter publication supabase_realtime add table public.changelogs;
  end if;

  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'feedback_items'
  ) then
    alter publication supabase_realtime add table public.feedback_items;
  end if;
end
$$;
