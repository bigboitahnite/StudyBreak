-- Run this in your Supabase SQL editor (Dashboard > SQL Editor > New Query)

-- Profiles table
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  username text unique not null,
  created_at timestamptz default now()
);

-- Scores table
create table if not exists public.scores (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  game_id text not null,
  score integer not null default 0,
  played_at timestamptz default now(),
  unique(user_id, game_id)
);

-- Favorites table
create table if not exists public.favorites (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  game_id text not null,
  created_at timestamptz default now(),
  unique(user_id, game_id)
);

-- Conversations table (DMs and group chats)
-- For DMs: is_group=false, name=null, members stored in conversation_members
-- For groups: is_group=true, name=group name set by creator
create table if not exists public.conversations (
  id uuid default gen_random_uuid() primary key,
  name text,                          -- null for DMs, set for group chats
  is_group boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);

-- Who is in each conversation
create table if not exists public.conversation_members (
  conversation_id uuid references public.conversations(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  joined_at timestamptz default now(),
  primary key (conversation_id, user_id)
);

-- Messages
create table if not exists public.messages (
  id uuid default gen_random_uuid() primary key,
  conversation_id uuid references public.conversations(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  username text not null,
  content text not null check (char_length(content) <= 500),
  created_at timestamptz default now()
);

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.scores enable row level security;
alter table public.favorites enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;

-- Profiles policies
create policy "Profiles are public" on public.profiles for select using (true);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);

-- Scores policies
create policy "Scores are public" on public.scores for select using (true);
create policy "Users insert own scores" on public.scores for insert with check (auth.uid() = user_id);
create policy "Users update own scores" on public.scores for update using (auth.uid() = user_id);

-- Favorites policies
create policy "Users view own favorites" on public.favorites for select using (auth.uid() = user_id);
create policy "Users insert own favorites" on public.favorites for insert with check (auth.uid() = user_id);
create policy "Users delete own favorites" on public.favorites for delete using (auth.uid() = user_id);

-- Conversations: only members can see their conversations
create policy "Members can view their conversations"
  on public.conversations for select
  using (
    exists (
      select 1 from public.conversation_members
      where conversation_id = conversations.id and user_id = auth.uid()
    )
  );
create policy "Logged-in users can create conversations"
  on public.conversations for insert with check (auth.uid() = created_by);

create policy "Members can update group name"
  on public.conversations for update
  using (
    exists (
      select 1 from public.conversation_members
      where conversation_id = conversations.id and user_id = auth.uid()
    )
  );

-- Conversation members policies
create policy "Members can view conversation members"
  on public.conversation_members for select
  using (
    exists (
      select 1 from public.conversation_members cm2
      where cm2.conversation_id = conversation_members.conversation_id
        and cm2.user_id = auth.uid()
    )
  );
create policy "Users can join or be added to conversations"
  on public.conversation_members for insert with check (true);
create policy "Members can leave conversations"
  on public.conversation_members for delete using (auth.uid() = user_id);

-- Messages: only members of the conversation can read/send
create policy "Members can view messages"
  on public.messages for select
  using (
    exists (
      select 1 from public.conversation_members
      where conversation_id = messages.conversation_id and user_id = auth.uid()
    )
  );
create policy "Members can send messages"
  on public.messages for insert
  with check (
    auth.uid() = user_id and
    exists (
      select 1 from public.conversation_members
      where conversation_id = messages.conversation_id and user_id = auth.uid()
    )
  );
create policy "Users delete own messages"
  on public.messages for delete using (auth.uid() = user_id);

-- Indexes for performance
create index if not exists messages_conv_created_idx on public.messages(conversation_id, created_at asc);
create index if not exists conv_members_user_idx on public.conversation_members(user_id);
