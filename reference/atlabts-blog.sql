-- AtLa/BTS — Blog schema, RLS policies, and blog-images Storage bucket
-- Review this SQL, then run it in the Supabase SQL Editor before testing/publishing.

begin;

-- Ensure updated_at helper exists (already created in base schema, safe to re-run)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Blog posts table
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
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz
);

create index if not exists idx_blog_posts_status_published_at
  on public.blog_posts (status, published_at desc);

create index if not exists idx_blog_posts_category
  on public.blog_posts (category);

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

-- 2. Row Level Security on blog_posts
alter table public.blog_posts enable row level security;

revoke all on public.blog_posts from anon, authenticated;
grant select on public.blog_posts to anon;
grant select, insert, update, delete on public.blog_posts to authenticated;

drop policy if exists "anon read published blog posts" on public.blog_posts;
create policy "anon read published blog posts"
  on public.blog_posts
  for select
  to anon
  using (status = 'published');

drop policy if exists "staff read all blog posts" on public.blog_posts;
create policy "staff read all blog posts"
  on public.blog_posts
  for select
  to authenticated
  using (status = 'published' or public.is_staff());

drop policy if exists "staff insert blog posts" on public.blog_posts;
create policy "staff insert blog posts"
  on public.blog_posts
  for insert
  to authenticated
  with check (public.is_staff());

drop policy if exists "staff update blog posts" on public.blog_posts;
create policy "staff update blog posts"
  on public.blog_posts
  for update
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());

drop policy if exists "staff delete blog posts" on public.blog_posts;
create policy "staff delete blog posts"
  on public.blog_posts
  for delete
  to authenticated
  using (public.is_staff());

-- 3. Storage bucket: blog-images (public read, staff upload, jpg/png/webp, max 2 MB)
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

drop policy if exists "Staff upload blog-images" on storage.objects;
create policy "Staff upload blog-images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'blog-images'
    and public.is_staff()
  );

drop policy if exists "Staff update blog-images" on storage.objects;
create policy "Staff update blog-images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'blog-images'
    and public.is_staff()
  )
  with check (
    bucket_id = 'blog-images'
    and public.is_staff()
  );

drop policy if exists "Staff delete blog-images" on storage.objects;
create policy "Staff delete blog-images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'blog-images'
    and public.is_staff()
  );

commit;
