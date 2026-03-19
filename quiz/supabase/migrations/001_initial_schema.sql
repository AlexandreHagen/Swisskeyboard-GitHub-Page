-- ============================================================
-- 001_initial_schema.sql
-- Complete database schema for the Swiss German Quiz Platform
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- TABLES
-- ────────────────────────────────────────────────────────────

-- Users
create table profiles (
  id            uuid primary key references auth.users(id),
  display_name  text not null,
  dialect       text not null,          -- e.g. 'zurich', 'bern', 'basel', 'stgallen', 'wallis', 'graubuenden', 'luzern', 'aargau', 'other'
  canton        text,                    -- ISO 3166-2:CH code (CH-ZH, CH-BE, etc.)
  xp            integer default 0,
  streak_days   integer default 0,
  streak_last   date,
  created_at    timestamptz default now()
);

-- Factoid questions
create table questions (
  id            uuid primary key default gen_random_uuid(),
  category      text not null,           -- 'geography', 'history', 'culture', 'food', 'politics', 'sports', 'science', 'language'
  difficulty    smallint not null,        -- 1-3
  prompt_de     text not null,           -- Standard German prompt (displayed)
  prompt_ch     text,                    -- Optional Swiss German prompt variant
  answer        text not null,           -- Canonical correct answer
  answer_alts   text[] default '{}',     -- Acceptable alternative answers
  fun_fact      text,                    -- Shown after answering
  media_url     text,                    -- Optional image/map for the question
  active        boolean default true,
  created_at    timestamptz default now()
);

-- Responses (one per user per question per session)
create table responses (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references profiles(id),
  question_id   uuid not null references questions(id),
  session_id    uuid not null,
  audio_path    text,
  typed_text    text,
  input_mode    text not null,           -- 'voice', 'typed', 'both'
  is_correct    boolean,
  response_ms   integer,
  dialect       text not null,
  audio_duration_ms  integer,
  audio_sample_rate  integer,
  audio_clipped      boolean,
  snr_estimate       real,
  created_at    timestamptz default now()
);

-- Achievements
create table achievements (
  id            text primary key,
  title_de      text not null,
  title_ch      text,
  description   text not null,
  icon          text not null,
  xp_reward     integer default 0
);

-- User achievements (join table)
create table user_achievements (
  user_id       uuid references profiles(id),
  achievement_id text references achievements(id),
  earned_at     timestamptz default now(),
  primary key (user_id, achievement_id)
);

-- ────────────────────────────────────────────────────────────
-- INDEXES
-- ────────────────────────────────────────────────────────────

create index idx_responses_user on responses(user_id);
create index idx_responses_question on responses(question_id);
create index idx_responses_dialect on responses(dialect);
create index idx_profiles_xp on profiles(xp desc);
create index idx_profiles_dialect on profiles(dialect);

-- ────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ────────────────────────────────────────────────────────────

-- Profiles
alter table profiles enable row level security;
create policy "Public profiles" on profiles for select using (true);
create policy "Own profile" on profiles for update using (auth.uid() = id);
create policy "Insert own profile" on profiles for insert with check (auth.uid() = id);

-- Responses
alter table responses enable row level security;
create policy "Insert own" on responses for insert with check (auth.uid() = user_id);
create policy "Read own" on responses for select using (auth.uid() = user_id);

-- Questions
alter table questions enable row level security;
create policy "Public questions" on questions for select using (active = true);

-- Achievements
alter table achievements enable row level security;
create policy "Public achievements" on achievements for select using (true);

-- User achievements
alter table user_achievements enable row level security;
create policy "Read own achievements" on user_achievements for select using (auth.uid() = user_id);
create policy "Insert own achievements" on user_achievements for insert with check (auth.uid() = user_id);

-- ────────────────────────────────────────────────────────────
-- FUNCTIONS
-- ────────────────────────────────────────────────────────────

create or replace function get_leaderboard(
  p_dialect text default null,
  p_since timestamptz default null,
  p_limit int default 100
)
returns table(rank bigint, user_id uuid, display_name text, dialect text, xp integer) as $$
  select
    row_number() over (order by computed_xp desc) as rank,
    p.id,
    p.display_name,
    p.dialect,
    computed_xp as xp
  from (
    select
      p.*,
      case when p_since is not null
        then (select coalesce(sum(
          case when r.is_correct then
            case r.input_mode when 'voice' then 20 when 'both' then 25 else 10 end
          else 5 end
        ), 0) from responses r where r.user_id = p.id and r.created_at >= p_since)::integer
        else p.xp
      end as computed_xp
    from profiles p
    where (p_dialect is null or p.dialect = p_dialect)
  ) p
  order by computed_xp desc
  limit p_limit;
$$ language sql stable;

-- ────────────────────────────────────────────────────────────
-- SEED DATA: Achievements
-- ────────────────────────────────────────────────────────────

INSERT INTO achievements (id, title_de, title_ch, description, icon, xp_reward) VALUES
('first_voice', 'Erstlingsmikrofon', 'Erstlingsmikrofon', 'Ersti Stimmufnahm gmacht', '🎤', 50),
('voice_100', 'Stimmwunder', 'Stimmwunder', '100 Stimmufnahme', '🌟', 200),
('voice_1000', 'Tonstudio', 'Tonstudio', '1000 Stimmufnahme', '🎵', 1000),
('streak_7', 'Wuchä-Strähne', 'Wuchä-Strähne', '7 Täg am Stuck', '🔥', 100),
('streak_30', 'Monatsmäister', 'Monatsmäister', '30 Täg am Stuck', '💪', 500),
('all_categories', 'Allwüsser', 'Allwüsser', 'Alli 8 Kategorie beantworted', '🧠', 200),
('perfect_session', 'Perfekt', 'Perfekt', '10/10 in ere Session', '💯', 150),
('dialect_ambassador', 'Dialäkt-Botschafter', 'Dialäkt-Botschafter', '500+ Ufnahme im gliche Dialäkt', '🏔️', 500),
('swiss_expert', 'Schwizer Experte', 'Schwizer Experte', '10000 XP erreicht', '🇨🇭', 0),
('night_owl', 'Nachteule', 'Nachteule', 'Session zwüsche 00:00–05:00', '🦉', 50),
('speed_demon', 'Blitz', 'Blitz', '10 Frage in under 60 Sekunde', '⚡', 200),
('multilingual', 'Sprochtalänt', 'Sprochtalänt', 'In 3+ Dialäkt ufgnoh', '🗣️', 300);

-- ────────────────────────────────────────────────────────────
-- STORAGE
-- ────────────────────────────────────────────────────────────
-- Audio recordings are stored in a Supabase Storage bucket.
-- Bucket setup cannot be done via SQL migrations; configure it
-- in the Supabase Dashboard or via the Management API:
--
--   Bucket name: voice-recordings
--   Public:      false
--   Allowed MIME types: audio/webm, audio/ogg, audio/wav
--   Max file size: 10 MB
--
-- RLS policies for the bucket should allow authenticated users
-- to upload to their own folder (user_id/) and read their own files.
