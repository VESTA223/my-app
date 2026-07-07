-- Схема БД для приложения «МЫ»
-- Выполните в Supabase: SQL Editor → New query → Run

-- Расширения
create extension if not exists "pgcrypto";

-- Профили участников (привязка к auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  app_role text not null default 'participant'
    check (app_role in ('leader', 'council', 'participant')),
  created_at timestamptz not null default now()
);

-- Личные настройки (тема, задача на день)
create table if not exists public.user_settings (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  dark_mode boolean not null default false,
  personal_task_text text not null default '',
  personal_task_done boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Совет
create table if not exists public.council_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  term_end date,
  status text not null default 'Активен'
    check (status in ('Активен', 'Отпуск', 'Замена')),
  created_at timestamptz not null default now()
);

-- Задачи цехов
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  workshop text not null check (workshop in (
    'Событийный', 'Медиа', 'Мастерская', 'Спорт', 'Образовательный', 'Социальный'
  )),
  title text not null,
  description text not null default '',
  assignee text not null default '',
  deadline date,
  priority text not null default 'Medium' check (priority in ('High', 'Medium', 'Low')),
  status text not null default 'Надо начать'
    check (status in ('Надо начать', 'В работе', 'Готово')),
  created_at timestamptz not null default now(),
  closed_at timestamptz
);

-- Мероприятия
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_date date not null,
  description text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.event_checklist_items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  text text not null,
  done boolean not null default false,
  workshop text check (workshop in (
    'Событийный', 'Медиа', 'Мастерская', 'Спорт', 'Образовательный', 'Социальный'
  )),
  sort_order int not null default 0
);

-- Кодекс
create table if not exists public.violations (
  id uuid primary key default gen_random_uuid(),
  violation_date date not null,
  offender text not null,
  type text not null check (type in ('Легкое', 'Среднее', 'Тяжелое')),
  consequence text not null,
  status text not null default 'Активно'
    check (status in ('Активно', 'Закрыто', 'Апелляция')),
  created_at timestamptz not null default now()
);

-- Заметки
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  tag text not null check (tag in ('Идея', 'Проблема', 'Вопрос_к_Совету', 'Итог_встречи')),
  converted_to_task boolean not null default false,
  author_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- Архив
create table if not exists public.protocols (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  protocol_date date not null,
  content text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.scripts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null default '',
  created_at timestamptz not null default now()
);

-- Файлы хранятся в Supabase Storage, в БД — только метаданные
create table if not exists public.archive_files (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  mime_type text not null,
  storage_path text not null unique,
  uploaded_by uuid references public.profiles (id) on delete set null,
  uploaded_at timestamptz not null default now()
);

-- Мастерская: инвентарь
create table if not exists public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  quantity int not null default 0 check (quantity >= 0)
);

-- Медиа: обратная связь
create table if not exists public.media_feedback (
  id uuid primary key default gen_random_uuid(),
  author text not null default 'Аноним',
  text text not null,
  created_at timestamptz not null default now()
);

-- Статистика (общая для объединения)
create table if not exists public.time_trackers (
  id uuid primary key default gen_random_uuid(),
  tag text not null unique,
  hours numeric(5,1) not null default 0 check (hours >= 0)
);

create table if not exists public.silence_days (
  day date primary key
);

-- Индексы
create index if not exists idx_tasks_workshop on public.tasks (workshop);
create index if not exists idx_tasks_status on public.tasks (status);
create index if not exists idx_events_date on public.events (event_date);
create index if not exists idx_checklist_event on public.event_checklist_items (event_id);

-- Автосоздание профиля при регистрации
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  );
  insert into public.user_settings (user_id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS: только авторизованные пользователи
alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.council_members enable row level security;
alter table public.tasks enable row level security;
alter table public.events enable row level security;
alter table public.event_checklist_items enable row level security;
alter table public.violations enable row level security;
alter table public.notes enable row level security;
alter table public.protocols enable row level security;
alter table public.scripts enable row level security;
alter table public.archive_files enable row level security;
alter table public.inventory_items enable row level security;
alter table public.media_feedback enable row level security;
alter table public.time_trackers enable row level security;
alter table public.silence_days enable row level security;

-- Политики MVP: все участники объединения видят и редактируют общие данные
-- (позже можно ужесточить по app_role)

create policy "profiles_select" on public.profiles for select to authenticated using (true);
create policy "profiles_update_own" on public.profiles for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

create policy "settings_select_own" on public.user_settings for select to authenticated
  using (auth.uid() = user_id);
create policy "settings_upsert_own" on public.user_settings for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Общие таблицы: read/write для authenticated
do $$
declare
  t text;
begin
  foreach t in array array[
    'council_members', 'tasks', 'events', 'event_checklist_items',
    'violations', 'notes', 'protocols', 'scripts', 'archive_files',
    'inventory_items', 'media_feedback', 'time_trackers', 'silence_days'
  ]
  loop
    execute format(
      'create policy %I on public.%I for select to authenticated using (true)',
      t || '_select', t
    );
    execute format(
      'create policy %I on public.%I for insert to authenticated with check (true)',
      t || '_insert', t
    );
    execute format(
      'create policy %I on public.%I for update to authenticated using (true) with check (true)',
      t || '_update', t
    );
    execute format(
      'create policy %I on public.%I for delete to authenticated using (true)',
      t || '_delete', t
    );
  end loop;
end $$;

-- Storage bucket для фото/видео архива
insert into storage.buckets (id, name, public)
values ('archive-media', 'archive-media', false)
on conflict (id) do nothing;

create policy "archive_media_select" on storage.objects for select to authenticated
  using (bucket_id = 'archive-media');
create policy "archive_media_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'archive-media');
create policy "archive_media_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'archive-media');

-- Начальные данные (как в seed.ts)
insert into public.council_members (name, role, term_end, status) values
  ('Алексей', 'Лидер', '2026-12-01', 'Активен'),
  ('Мария', 'Заместитель', '2026-12-01', 'Активен'),
  ('Дмитрий', 'Секретарь', '2026-06-01', 'Активен'),
  ('Анна', 'Казначей', '2026-06-01', 'Отпуск')
on conflict do nothing;

insert into public.time_trackers (tag, hours) values
  ('Соцсети', 5), ('Игры', 8), ('Прокрастинация', 3)
on conflict (tag) do nothing;

-- Мероприятия и чек-листы
insert into public.events (id, title, event_date, description) values
  ('11111111-1111-1111-1111-111111111101', 'Открытие сезона', '2026-04-15', 'Торжественное открытие нового сезона объединения.'),
  ('11111111-1111-1111-1111-111111111102', 'Спортивный турнир', '2026-05-20', 'Внутренний турнир между цехами.'),
  ('11111111-1111-1111-1111-111111111103', 'Медиа-день', '2026-06-10', 'Мастер-классы по съёмке и монтажу.'),
  ('11111111-1111-1111-1111-111111111104', 'Образовательный форум', '2026-09-05', 'Лекции и воркшопы от участников.'),
  ('11111111-1111-1111-1111-111111111105', 'Благотворительная акция', '2026-10-12', 'Сбор помощи для нуждающихся.'),
  ('11111111-1111-1111-1111-111111111106', 'Новогодний бал', '2026-12-28', 'Итоговое мероприятие года.')
on conflict (id) do nothing;

insert into public.event_checklist_items (event_id, text, done, workshop, sort_order) values
  ('11111111-1111-1111-1111-111111111101', 'Подготовить сценарий', false, 'Событийный', 1),
  ('11111111-1111-1111-1111-111111111101', 'Снять ролик-приглашение', true, 'Медиа', 2),
  ('11111111-1111-1111-1111-111111111101', 'Оформить зал', false, 'Мастерская', 3),
  ('11111111-1111-1111-1111-111111111102', 'Составить расписание', false, 'Спорт', 1),
  ('11111111-1111-1111-1111-111111111102', 'Закупить призы', false, 'Социальный', 2),
  ('11111111-1111-1111-1111-111111111103', 'Пригласить спикеров', false, 'Медиа', 1),
  ('11111111-1111-1111-1111-111111111104', 'Собрать темы', false, 'Образовательный', 1),
  ('11111111-1111-1111-1111-111111111105', 'Найти партнёров', false, 'Социальный', 1),
  ('11111111-1111-1111-1111-111111111106', 'Репетиции', false, 'Событийный', 1),
  ('11111111-1111-1111-1111-111111111106', 'Декорации', false, 'Мастерская', 2);

-- Инвентарь мастерской
insert into public.inventory_items (name, quantity) values
  ('Краска акриловая', 12),
  ('Кисти', 8);

-- Нарушения (примеры)
insert into public.violations (violation_date, offender, type, consequence, status) values
  ('2026-03-01', 'Иван', 'Легкое', 'Предупреждение', 'Закрыто'),
  ('2026-03-10', 'Пётр', 'Среднее', 'Общественные работы 2 часа', 'Активно');
