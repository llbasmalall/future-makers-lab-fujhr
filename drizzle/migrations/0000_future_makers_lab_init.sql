create type public.app_role as enum ('admin', 'moderator', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- visits
create table public.visits (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  reason text not null check (char_length(reason) between 1 and 60),
  created_at timestamptz not null default now()
);
create index visits_created_at_idx on public.visits (created_at desc);
grant insert on public.visits to anon;
grant select, insert, delete on public.visits to authenticated;
grant all on public.visits to service_role;
alter table public.visits enable row level security;
create policy "Anyone can register a visit" on public.visits for insert to anon, authenticated with check (true);
create policy "Admins read visits" on public.visits for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete visits" on public.visits for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- ratings
create table public.ratings (
  id uuid primary key default gen_random_uuid(),
  visit_id uuid references public.visits(id) on delete set null,
  stars smallint not null check (stars between 1 and 5),
  liked text[] not null default '{}',
  comment text check (comment is null or char_length(comment) <= 500),
  created_at timestamptz not null default now()
);
create index ratings_visit_id_idx on public.ratings (visit_id);
create index ratings_created_at_idx on public.ratings (created_at desc);
grant insert on public.ratings to anon;
grant select, insert, delete on public.ratings to authenticated;
grant all on public.ratings to service_role;
alter table public.ratings enable row level security;
create policy "Anyone can rate" on public.ratings for insert to anon, authenticated with check (true);
create policy "Admins read ratings" on public.ratings for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete ratings" on public.ratings for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- ideas
create table public.ideas (
  id uuid primary key default gen_random_uuid(),
  tracking_code text not null unique check (char_length(tracking_code) between 6 and 12),
  title text not null check (char_length(title) between 3 and 120),
  summary text not null check (char_length(summary) between 5 and 1500),
  field text not null check (char_length(field) <= 60),
  problem text check (problem is null or char_length(problem) <= 1000),
  owner_name text not null check (char_length(owner_name) between 2 and 80),
  status text not null default 'new' check (status in ('new','review','accepted','in_progress','done','declined')),
  team_note text,
  created_at timestamptz not null default now()
);
create index ideas_created_at_idx on public.ideas (created_at desc);
grant insert on public.ideas to anon;
grant select, insert, update, delete on public.ideas to authenticated;
grant all on public.ideas to service_role;
alter table public.ideas enable row level security;
create policy "Anyone can submit an idea" on public.ideas for insert to anon, authenticated with check (status = 'new' and team_note is null);
create policy "Admins read ideas" on public.ideas for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update ideas" on public.ideas for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete ideas" on public.ideas for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.get_idea_by_code(_code text)
returns table (title text, status text, team_note text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select i.title, i.status, i.team_note, i.created_at from public.ideas i where i.tracking_code = upper(trim(_code)) limit 1
$$;
grant execute on function public.get_idea_by_code(text) to anon, authenticated, service_role;

-- workshops
create table public.workshops (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  kind text not null default 'ورشة',
  field text not null default 'عام',
  level text not null default 'مبتدئ',
  day_of_week smallint not null default 0 check (day_of_week between 0 and 6),
  start_time text not null default '10:00',
  location text not null default 'المختبر',
  instructor text not null default '',
  this_week boolean not null default true,
  created_at timestamptz not null default now()
);
grant select on public.workshops to anon;
grant select, insert, update, delete on public.workshops to authenticated;
grant all on public.workshops to service_role;
alter table public.workshops enable row level security;
create policy "Anyone reads workshops" on public.workshops for select to anon, authenticated using (true);
create policy "Admins insert workshops" on public.workshops for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update workshops" on public.workshops for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete workshops" on public.workshops for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- projects
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  owner text not null default '',
  category text not null default 'ابتكار',
  image_key text,
  is_lego boolean not null default false,
  created_at timestamptz not null default now()
);
grant select on public.projects to anon;
grant select, insert, update, delete on public.projects to authenticated;
grant all on public.projects to service_role;
alter table public.projects enable row level security;
create policy "Anyone reads projects" on public.projects for select to anon, authenticated using (true);
create policy "Admins insert projects" on public.projects for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update projects" on public.projects for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete projects" on public.projects for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.get_public_stats()
returns table (visitors bigint, workshops bigint, projects bigint, ideas bigint, ratings bigint, avg_stars numeric)
language sql stable security definer set search_path = public as $$
  select
    (select count(*) from public.visits),
    (select count(*) from public.workshops),
    (select count(*) from public.projects),
    (select count(*) from public.ideas),
    (select count(*) from public.ratings),
    (select coalesce(round(avg(stars)::numeric, 1), 0) from public.ratings)
$$;
grant execute on function public.get_public_stats() to anon, authenticated, service_role;

create or replace function public.get_admin_breakdown()
returns table (kind text, label text, total bigint)
language sql stable security invoker set search_path = public as $$
  select 'reason', reason, count(*) from public.visits group by reason
  union all
  select 'stars', stars::text, count(*) from public.ratings group by stars
  union all
  select 'liked', l, count(*) from public.ratings, unnest(liked) as l group by l
$$;
revoke execute on function public.get_admin_breakdown() from public, anon;
grant execute on function public.get_admin_breakdown() to authenticated, service_role;

insert into public.workshops (title, description, kind, field, level, day_of_week, start_time, location, instructor) values
 ('مدخل إلى الذكاء الاصطناعي التوليدي', 'تعرّف على أدوات الذكاء الاصطناعي وكيف تختصر بها مهامك اليومية.', 'ورشة', 'ذكاء اصطناعي', 'مبتدئ', 1, '10:00', 'قاعة المختبر الرئيسية', 'فريق المختبر'),
 ('كتابة الأوامر الذكية Prompting', 'تمارين عملية لصياغة أوامر دقيقة تعطي نتائج أفضل.', 'دورة', 'ذكاء اصطناعي', 'متوسط', 2, '11:00', 'قاعة المختبر الرئيسية', 'فريق المختبر'),
 ('تحدي LEGO: ابنِ مكتب المستقبل', 'تحدٍّ جماعي لتخيّل بيئة العمل بعد عشر سنوات بقطع LEGO.', 'تحدي', 'LEGO', 'مبتدئ', 2, '13:00', 'ركن LEGO', 'فريق المختبر'),
 ('التفكير التصميمي في 90 دقيقة', 'من المشكلة إلى النموذج الأولي بخطوات بسيطة.', 'ورشة', 'ابتكار', 'مبتدئ', 3, '09:30', 'مساحة العصف الذهني', 'فريق المختبر'),
 ('لوحات البيانات للموارد البشرية', 'حوّل الجداول إلى لوحات مرئية تساعد على اتخاذ القرار.', 'دورة', 'بيانات', 'متوسط', 3, '12:00', 'قاعة المختبر الرئيسية', 'فريق المختبر'),
 ('جلسة تعريفية بالمختبر', 'جولة قصيرة على مساحات المختبر وخدماته وكيف تبدأ.', 'جلسة تعريفية', 'عام', 'مبتدئ', 0, '09:00', 'مدخل المختبر', 'فريق المختبر'),
 ('الطباعة ثلاثية الأبعاد للمبتدئين', 'صمّم واطبع أول مجسّم لك خلال ساعة.', 'ورشة', 'تصنيع رقمي', 'مبتدئ', 4, '10:30', 'ركن التصنيع', 'فريق المختبر'),
 ('أتمتة المهام المتكررة', 'ابنِ مساراً آلياً يوفّر عليك ساعات أسبوعياً بدون برمجة.', 'دورة', 'أتمتة', 'متقدم', 4, '12:30', 'قاعة المختبر الرئيسية', 'فريق المختبر');

insert into public.projects (title, description, owner, category, image_key, is_lego) values
 ('مساعد الموظف الجديد', 'مساعد ذكي يجيب عن أسئلة الموظفين الجدد في أسبوعهم الأول.', 'فريق التهيئة', 'ذكاء اصطناعي', 'app', false),
 ('أصيص النباتات الذكي', 'مجسّم مطبوع ثلاثي الأبعاد ينبّه عند حاجة النبتة للماء.', 'فريق التصنيع', 'تصنيع رقمي', 'plant', false),
 ('روبوت توصيل الأوراق', 'روبوت صغير ينقل المعاملات بين المكاتب.', 'فريق الروبوتات', 'روبوتات', 'robot', false),
 ('صقر الفجيرة', 'مجسّم صقر من قطع LEGO من تحدي الشهر.', 'مشارك في تحدي LEGO', 'LEGO', 'falcon', true),
 ('مدينة المستقبل', 'برج ومدينة مصغّرة بناها فريق من أربعة موظفين.', 'فريق البنّائين', 'LEGO', 'lego', true);