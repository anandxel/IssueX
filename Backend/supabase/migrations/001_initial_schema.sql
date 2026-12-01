-- IssueX Initial Database Schema (Supabase PostgreSQL)
-- Run this migration in Supabase SQL Editor or via Supabase CLI.

create extension if not exists "pgcrypto";

-- 1. Repositories
create table if not exists repositories (
  id uuid primary key default gen_random_uuid(),
  owner text not null,
  name text not null,
  full_name text not null unique,
  github_url text not null,
  description text,
  language text,
  stars integer not null default 0,
  forks integer not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_repositories_full_name on repositories (full_name);

-- 2. Scans
create table if not exists scans (
  id uuid primary key default gen_random_uuid(),
  repository_id uuid not null references repositories(id) on delete cascade,
  status text not null check (status in ('queued', 'running', 'completed', 'partially_completed', 'failed')),
  current_stage text not null default 'Initializing repository analysis',
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  total_search_results integer not null default 0,
  extracted_discussions integer not null default 0,
  problems_found integer not null default 0,
  github_matches_found integer not null default 0,
  warnings jsonb not null default '[]'::jsonb,
  started_at timestamptz,
  completed_at timestamptz,
  error_message text,
  created_at timestamptz not null default now()
);

create index if not exists idx_scans_repository_id on scans (repository_id);
create index if not exists idx_scans_created_at on scans (created_at desc);

-- 3. Search Results (Scrapingdog Google Search)
create table if not exists search_results (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid not null references scans(id) on delete cascade,
  title text not null,
  url text not null,
  normalized_url text not null,
  source_platform text not null,
  snippet text,
  discovery_query text not null,
  result_type text not null check (result_type in ('discussion', 'organic')),
  published_at text,
  created_at timestamptz not null default now(),
  unique (scan_id, normalized_url)
);

create index if not exists idx_search_results_scan_id on search_results (scan_id);

-- 4. External Posts (Scrapingdog Web Scraper)
create table if not exists external_posts (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid not null references scans(id) on delete cascade,
  search_result_id uuid references search_results(id) on delete set null,
  title text not null,
  url text not null,
  source_platform text not null,
  extracted_content text,
  author text,
  published_at text,
  extraction_status text not null check (extraction_status in ('success', 'partial', 'failed', 'skipped')),
  extraction_error text,
  content_hash text,
  created_at timestamptz not null default now()
);

create index if not exists idx_external_posts_scan_id on external_posts (scan_id);
create index if not exists idx_external_posts_content_hash on external_posts (content_hash);

-- 5. Problems / Opportunities
create table if not exists problems (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid not null references scans(id) on delete cascade,
  repository_id uuid not null references repositories(id) on delete cascade,
  title text not null,
  description text not null,
  category text not null check (category in ('bug', 'documentation', 'feature_request', 'performance', 'installation', 'other')),
  technical_context text,
  possible_cause text,
  affected_functionality text,
  reproduction_steps jsonb not null default '[]'::jsonb,
  affected_versions jsonb not null default '[]'::jsonb,
  relevant_technologies jsonb not null default '[]'::jsonb,
  suggested_investigation_steps jsonb not null default '[]'::jsonb,
  suggested_technical_direction text,
  relevant_skills jsonb not null default '[]'::jsonb,
  status text not null check (status in ('Potentially untracked', 'Already tracked', 'Needs verification')),
  difficulty text not null default 'Medium' check (difficulty in ('Easy', 'Medium', 'Advanced')),
  confidence numeric(4, 3) not null default 0.500,
  evidence_strength text not null default 'Moderate' check (evidence_strength in ('Low', 'Moderate', 'Strong')),
  relevance_score integer not null default 50 check (relevance_score >= 0 and relevance_score <= 100),
  score_explanation text,
  created_at timestamptz not null default now()
);

create index if not exists idx_problems_scan_id on problems (scan_id);
create index if not exists idx_problems_repository_id on problems (repository_id);
create index if not exists idx_problems_status on problems (status);

-- 6. Problem Evidence (Many-to-Many: problems <-> external_posts)
create table if not exists problem_evidence (
  id uuid primary key default gen_random_uuid(),
  problem_id uuid not null references problems(id) on delete cascade,
  external_post_id uuid not null references external_posts(id) on delete cascade,
  evidence_excerpt text not null,
  relevance numeric(4, 3) not null default 0.800,
  created_at timestamptz not null default now(),
  unique (problem_id, external_post_id)
);

create index if not exists idx_problem_evidence_problem_id on problem_evidence (problem_id);

-- 7. GitHub Matches
create table if not exists github_matches (
  id uuid primary key default gen_random_uuid(),
  problem_id uuid not null references problems(id) on delete cascade,
  github_issue_number integer,
  github_issue_url text not null,
  github_issue_title text not null,
  github_issue_state text not null,
  match_type text not null default 'issue' check (match_type in ('issue', 'discussion')),
  match_score numeric(4, 3) not null default 0.000,
  match_reason text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_github_matches_problem_id on github_matches (problem_id);

-- 8. Saved Opportunities (Anonymous workspace-ready, future user-ready)
create table if not exists saved_opportunities (
  id uuid primary key default gen_random_uuid(),
  workspace_id text not null,
  problem_id uuid not null references problems(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (workspace_id, problem_id)
);

create index if not exists idx_saved_opportunities_workspace_id on saved_opportunities (workspace_id);
