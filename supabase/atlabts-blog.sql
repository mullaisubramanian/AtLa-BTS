-- AtLa/BTS — Blog table, RLS policies, and blog-images Storage bucket
-- Assumes staff_role ('editor'), public.is_editor(), public.is_staff(),
-- public.is_admin(), and public.set_updated_at() already exist.

begin;

-- 1. Table: public.blog_posts
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  title text not null check (char_length(trim(title)) > 0),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  excerpt text check (excerpt is null or char_length(excerpt) <= 200),
  content text not null default '',
  cover_url text,
  cover_alt text,
  category text not null check (
    category in (
      'AI',
      'Digital Growth',
      'Branding',
      'Automation',
      'Software',
      'Academy',
      'Case Study'
    )
  ),
  tags text[] not null default '{}',
  seo_title text check (seo_title is null or char_length(seo_title) <= 60),
  seo_description text check (seo_description is null or char_length(seo_description) <= 155),
  author_name text not null default 'AtLa/BTS Team',
  status text not null default 'draft' check (status in ('draft', 'review', 'published')),
  published_at timestamptz,
  created_by uuid references auth.users(id) on delete set null default auth.uid()
);

create index if not exists idx_blog_posts_status_published_at
  on public.blog_posts (status, published_at desc);

create index if not exists idx_blog_posts_category
  on public.blog_posts (category);

create index if not exists idx_blog_posts_created_by
  on public.blog_posts (created_by);

drop trigger if exists trg_blog_posts_upd on public.blog_posts;
create trigger trg_blog_posts_upd
  before update on public.blog_posts
  for each row
  execute function public.set_updated_at();

create or replace function public.sync_blog_published_at()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at = now();
  end if;
  return new;
end;
$$;

drop trigger if exists trg_blog_posts_published_at on public.blog_posts;
create trigger trg_blog_posts_published_at
  before insert or update on public.blog_posts
  for each row
  execute function public.sync_blog_published_at();

-- 2. Row Level Security on public.blog_posts
alter table public.blog_posts enable row level security;

revoke all on public.blog_posts from anon, authenticated;
grant select on public.blog_posts to anon;
grant select, insert, update, delete on public.blog_posts to authenticated;

-- Everyone (anon + authenticated): SELECT published posts
drop policy if exists "public read published blog posts" on public.blog_posts;
create policy "public read published blog posts"
  on public.blog_posts
  for select
  to anon, authenticated
  using (status = 'published');

-- Editor: SELECT own rows only while status is 'draft' or 'review'
drop policy if exists "editor read own draft or review blog posts" on public.blog_posts;
create policy "editor read own draft or review blog posts"
  on public.blog_posts
  for select
  to authenticated
  using (
    public.is_editor()
    and created_by = auth.uid()
    and status in ('draft', 'review')
  );

-- Editor: INSERT own rows with status 'draft' or 'review' only
drop policy if exists "editor insert own blog posts" on public.blog_posts;
create policy "editor insert own blog posts"
  on public.blog_posts
  for insert
  to authenticated
  with check (
    public.is_editor()
    and created_by = auth.uid()
    and status in ('draft', 'review')
  );

-- Editor: UPDATE own rows only while status is 'draft' or 'review'; target status 'draft' or 'review' only
drop policy if exists "editor update own draft or review blog posts" on public.blog_posts;
create policy "editor update own draft or review blog posts"
  on public.blog_posts
  for update
  to authenticated
  using (
    public.is_editor()
    and created_by = auth.uid()
    and status in ('draft', 'review')
  )
  with check (
    public.is_editor()
    and created_by = auth.uid()
    and status in ('draft', 'review')
  );

-- Admin: full access (publish, unpublish, delete, edit any row)
drop policy if exists "admin all blog posts" on public.blog_posts;
create policy "admin all blog posts"
  on public.blog_posts
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Storage bucket: blog-images (public read; editor + admin upload; jpg/png/webp; max 2 MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'blog-images',
  'blog-images',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read blog-images" on storage.objects;
create policy "Public read blog-images"
  on storage.objects
  for select
  to public
  using (bucket_id = 'blog-images');

drop policy if exists "Editor and admin upload blog-images" on storage.objects;
create policy "Editor and admin upload blog-images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'blog-images'
    and (public.is_editor() or public.is_admin())
  );

drop policy if exists "Admin update blog-images" on storage.objects;
create policy "Admin update blog-images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'blog-images'
    and public.is_admin()
  )
  with check (
    bucket_id = 'blog-images'
    and public.is_admin()
  );

drop policy if exists "Admin delete blog-images" on storage.objects;
create policy "Admin delete blog-images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'blog-images'
    and public.is_admin()
  );

commit;
