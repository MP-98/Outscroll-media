-- Creator Database Schema
-- Run this in your Supabase SQL editor

create table creators (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  handle_instagram text,
  handle_tiktok text,
  handle_youtube text,
  platforms text[] default '{}',
  main_category text not null,
  sub_niches text[] default '{}',
  followers_count integer default 0,
  engagement_rate numeric(5,2) default 0,
  median_views integer default 0,
  avg_likes integer default 0,
  avg_comments integer default 0,
  email text,
  country text default 'India',
  language text default 'Hindi/English',
  profile_image_url text,
  bio text,
  top_hashtags text[] default '{}',
  notes text,
  status text default 'not_contacted' check (status in ('not_contacted', 'in_discussion', 'collaborated', 'blacklisted')),
  added_by text,
  -- future live metrics fields (leave null until API connected)
  last_synced_at timestamptz,
  external_id text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Auto-update updated_at on every row change
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger creators_updated_at
  before update on creators
  for each row execute function update_updated_at();

-- Indexes for fast filtering
create index idx_creators_main_category on creators(main_category);
create index idx_creators_status on creators(status);
create index idx_creators_engagement on creators(engagement_rate);
create index idx_creators_followers on creators(followers_count);

-- ── Influencer contacts (email/phone stored in-app, keyed to Notion page ID) ──
create table if not exists influencer_contacts (
  notion_id text primary key,
  email text,
  phone text,
  photo_url text,
  updated_at timestamptz default now()
);

-- Seed with your 3 managed creators as examples
insert into creators (name, handle_instagram, handle_tiktok, platforms, main_category, sub_niches, followers_count, engagement_rate, median_views, avg_likes, avg_comments, country, status, added_by, notes) values
('Aarja Bedi', 'fitwithaabi', null, '{instagram}', 'Fitness', '{bridal fitness,women fitness,wellness}', 45000, 6.5, 12000, 2800, 45, 'India', 'collaborated', 'Mrunal', 'Managed creator'),
('Rebecca Pinto', 'dr.rebeccapinto', null, '{instagram}', 'Fashion', '{fashion,lifestyle,ootd}', 38000, 7.2, 9500, 2600, 38, 'India', 'collaborated', 'Mrunal', 'Managed creator'),
('Vishakha Kaushik', 'vishakhaakaushik', null, '{instagram}', 'Fashion', '{fashion,style,indian fashion}', 52000, 5.8, 14000, 2900, 42, 'India', 'collaborated', 'Mrunal', 'Managed creator');
