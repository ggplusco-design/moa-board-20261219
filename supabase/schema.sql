-- 모아보드 DB 설정. Supabase 대시보드 → SQL Editor 에 통째로 붙여넣고 한 번 실행한다.

create table public.boards (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 60),
  description text check (char_length(description) <= 200),
  created_at timestamptz not null default now()
);

create table public.cards (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards (id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 20),
  content text not null check (char_length(content) between 1 and 1000),
  color text not null check (color in ('butter', 'peach', 'mint', 'sky', 'lilac', 'paper')),
  image text check (image like 'data:image/jpeg;base64,%' and char_length(image) <= 700000),
  created_at timestamptz not null default now()
);

create index cards_board_idx on public.cards (board_id, created_at desc);

-- 테이블에 직접 접근할 수 있는 사람은 보드 주인뿐이다
alter table public.boards enable row level security;
alter table public.cards enable row level security;

revoke all on public.boards, public.cards from anon, authenticated;
grant select, insert on public.boards to authenticated;
grant select, delete on public.cards to authenticated;

create policy boards_select_own on public.boards for select to authenticated
  using (owner = auth.uid());
create policy boards_insert_own on public.boards for insert to authenticated
  with check (owner = auth.uid());
create policy cards_select_own on public.cards for select to authenticated
  using (exists (select 1 from public.boards b where b.id = board_id and b.owner = auth.uid()));
create policy cards_delete_own on public.cards for delete to authenticated
  using (exists (select 1 from public.boards b where b.id = board_id and b.owner = auth.uid()));

-- 링크를 받은 사람(가입 안 함)은 아래 함수로만, 보드 id를 알아야 읽고 쓸 수 있다.
-- 그래서 남의 보드 목록을 통째로 훑어볼 수 없다.
create function public.get_board(p_id uuid)
returns table (id uuid, owner uuid, title text, description text)
language sql stable security definer set search_path = ''
as $$
  select b.id, b.owner, b.title, b.description from public.boards b where b.id = p_id;
$$;

create function public.add_card(p_board uuid, p_name text, p_content text, p_color text, p_image text default null)
returns public.cards
language sql security definer set search_path = ''
as $$
  insert into public.cards (board_id, author_name, content, color, image)
  values (p_board, p_name, p_content, p_color, p_image)
  returning *;
$$;

-- ids: 지금 있는 카드(최신 300장), cards: 그중 화면에 없는(p_have에 없는) 카드만. 사진을 다시 받지 않으려고 나눴다.
create function public.sync_cards(p_board uuid, p_have uuid[] default '{}')
returns jsonb
language sql stable security definer set search_path = ''
as $$
  with latest as (
    select * from public.cards where board_id = p_board order by created_at desc, id limit 300
  )
  select jsonb_build_object(
    'ids', coalesce(jsonb_agg(l.id order by l.created_at desc, l.id), '[]'::jsonb),
    'cards', coalesce(jsonb_agg(to_jsonb(l) order by l.created_at desc, l.id) filter (where l.id <> all (p_have)), '[]'::jsonb)
  )
  from latest l;
$$;

revoke execute on function public.get_board(uuid), public.add_card(uuid, text, text, text, text), public.sync_cards(uuid, uuid[]) from public;
grant execute on function public.get_board(uuid), public.add_card(uuid, text, text, text, text), public.sync_cards(uuid, uuid[]) to anon, authenticated;

-- 카드가 붙거나 지워지면 그 보드를 보고 있는 화면에 "바뀌었다"는 신호만 보낸다
create function public.notify_board()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  board uuid := case when tg_op = 'DELETE' then old.board_id else new.board_id end;
begin
  perform realtime.send('{}'::jsonb, 'changed', 'board:' || board::text, false);
  return null;
end;
$$;

create trigger cards_changed after insert or delete on public.cards
  for each row execute function public.notify_board();
