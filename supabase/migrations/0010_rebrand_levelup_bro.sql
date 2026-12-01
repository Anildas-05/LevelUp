-- ============================================================================
-- LevelUp Bro Rebrand Migration
-- Updates default quote author attribution in live Supabase tables.
-- ============================================================================

alter table public.quotes
  alter column author set default 'LevelUp Bro reminder';

update public.quotes
set author = 'LevelUp Bro reminder'
where author = 'LevelUp reminder';
