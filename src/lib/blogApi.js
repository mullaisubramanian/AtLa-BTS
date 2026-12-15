import { supabase } from './supabase.js';

export const MAX_BLOG_IMAGE_BYTES = 2 * 1024 * 1024;
export const ALLOWED_BLOG_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export async function fetchPublishedPosts() {
  if (!supabase) {
    return { data: [], error: new Error('Supabase not configured') };
  }
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('status', 'published')
    .order('published_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false });

  return { data: data || [], error };
}

export async function fetchPublishedPostBySlug(slug) {
  if (!supabase) {
    return { data: null, error: new Error('Supabase not configured') };
  }
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();

  return { data, error };
}

export async function fetchAdminPosts() {
  if (!supabase) {
    return { data: [], error: new Error('Supabase not configured') };
  }
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .order('updated_at', { ascending: false });

  return { data: data || [], error };
}

export async function saveBlogPost(post) {
  if (!supabase) {
    return { data: null, error: new Error('Supabase not configured') };
  }

  const payload = {
    title: String(post.title || '').trim(),
    slug: String(post.slug || '').trim(),
    excerpt: post.excerpt ? String(post.excerpt).trim().slice(0, 200) : null,
    content: String(post.content || ''),
    cover_url: post.cover_url ? String(post.cover_url).trim() : null,
    cover_alt: post.cover_alt ? String(post.cover_alt).trim() : null,
    category: post.category || 'AI',
    tags: Array.isArray(post.tags)
      ? post.tags.map((t) => String(t).trim()).filter(Boolean)
      : [],
    seo_title: post.seo_title ? String(post.seo_title).trim().slice(0, 60) : null,
    seo_description: post.seo_description
      ? String(post.seo_description).trim().slice(0, 155)
      : null,
    author_name: String(post.author_name || 'AtLa/BTS Team').trim() || 'AtLa/BTS Team',
    status: ['draft', 'review', 'published'].includes(post.status) ? post.status : 'draft',
    published_at:
      post.status === 'published'
        ? post.published_at || new Date().toISOString()
        : post.published_at || null,
  };

  if (!post.id && post.created_by) {
    payload.created_by = post.created_by;
  }

  if (post.id) {
    const { data, error } = await supabase
      .from('blog_posts')
      .update(payload)
      .eq('id', post.id)
      .select()
      .single();
    return { data, error };
  }

  const { data, error } = await supabase
    .from('blog_posts')
    .insert([payload])
    .select()
    .single();
  return { data, error };
}

export async function deleteBlogPost(id) {
  if (!supabase) {
    return { error: new Error('Supabase not configured') };
  }
  const { error } = await supabase.from('blog_posts').delete().eq('id', id);
  return { error };
}

export async function uploadBlogImage(file) {
  if (!supabase) {
    return { url: null, path: null, error: new Error('Supabase not configured') };
  }
  if (!file) {
    return { url: null, path: null, error: new Error('No file selected') };
  }
  if (!ALLOWED_BLOG_IMAGE_TYPES.includes(file.type)) {
    return {
      url: null,
      path: null,
      error: new Error('Only JPG, PNG, and WebP images are allowed.'),
    };
  }
  if (file.size > MAX_BLOG_IMAGE_BYTES) {
    return {
      url: null,
      path: null,
      error: new Error('Image must be 2 MB or smaller.'),
    };
  }

  const extMap = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };
  const ext = extMap[file.type] || 'webp';
  const baseName = String(file.name || 'image')
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'image';
  const uniquePart = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const filePath = `${uniquePart}-${baseName}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('blog-images')
    .upload(filePath, file, {
      contentType: file.type,
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadError) {
    return { url: null, path: null, error: uploadError };
  }

  const { data: pub } = supabase.storage.from('blog-images').getPublicUrl(filePath);
  return { url: pub?.publicUrl || null, path: filePath, error: null };
}

export async function triggerVercelRebuild({ action, slug }) {
  if (!supabase) {
    return { data: null, error: new Error('Supabase not configured') };
  }
  try {
    const { data, error } = await supabase.functions.invoke('trigger-rebuild', {
      body: { action, slug },
    });
    return { data, error };
  } catch (err) {
    return { data: null, error: err };
  }
}
