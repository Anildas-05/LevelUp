-- ============================================================================
-- LevelUp Phase 3: Complete DSA Tracking Module Schema Updates
-- ============================================================================

-- Add missing columns to public.dsa_problems safely
alter table public.dsa_problems
  add column if not exists solved_date date not null default current_date,
  add column if not exists solution_reference text not null default '';

-- Backfill solved_date from solved_at or created_at if existing rows exist
update public.dsa_problems
set solved_date = coalesce((solved_at at time zone 'UTC')::date, (created_at at time zone 'UTC')::date)
where solved_date is null;

-- Update default status to 'Solved' for logged problems
alter table public.dsa_problems
  alter column status set default 'Solved';

-- Enforce valid platforms
alter table public.dsa_problems
  drop constraint if exists dsa_problems_platform_check;

alter table public.dsa_problems
  add constraint dsa_problems_platform_check check (
    platform in ('LeetCode', 'Codeforces', 'GeeksForGeeks', 'HackerRank', 'CodeChef', 'Custom')
  );

-- Normalize any legacy topic values before adding strict constraint
update public.dsa_problems
set topic = 'Other'
where topic not in (
  'Arrays', 'Strings', 'Linked Lists', 'Stacks', 'Queues', 'Trees',
  'Binary Trees', 'BST', 'Graphs', 'Dynamic Programming', 'Greedy',
  'Backtracking', 'Recursion', 'Sorting', 'Searching', 'Sliding Window',
  'Two Pointers', 'Heaps', 'Hashing', 'Tries', 'Bit Manipulation', 'Other'
);

alter table public.dsa_problems
  drop constraint if exists dsa_problems_topic_check;

alter table public.dsa_problems
  add constraint dsa_problems_topic_check check (
    topic in (
      'Arrays', 'Strings', 'Linked Lists', 'Stacks', 'Queues', 'Trees',
      'Binary Trees', 'BST', 'Graphs', 'Dynamic Programming', 'Greedy',
      'Backtracking', 'Recursion', 'Sorting', 'Searching', 'Sliding Window',
      'Two Pointers', 'Heaps', 'Hashing', 'Tries', 'Bit Manipulation', 'Other'
    )
  );

-- Performance indexes for heatmap, sorting, and analytics
create index if not exists idx_dsa_problems_user_solved_date
  on public.dsa_problems (user_id, solved_date desc);

create index if not exists idx_dsa_problems_user_topic
  on public.dsa_problems (user_id, topic);
