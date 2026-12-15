import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const ssrEntry = path.join(rootDir, 'dist-ssr', 'entry-server.js');

const SITE_URL = 'https://www.atlabts.com';

const PUBLIC_ROUTES = [
  '/',
  '/about',
  '/services',
  '/service-cocktail',
  '/packages',
  '/academy',
  '/blog',
  '/contact',
  '/get-started',
  '/team',
  '/privacy',
  '/terms',
];

function loadEnvFallback() {
  const envPath = path.join(rootDir, '.env');
  if (!fs.existsSync(envPath)) return {};
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  const parsed = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    parsed[key] = val;
  }
  return parsed;
}

async function fetchPublishedBlogPosts() {
  const fileEnv = loadEnvFallback();
  const supabaseUrl = process.env.VITE_SUPABASE_URL || fileEnv.VITE_SUPABASE_URL;
  const supabaseKey =
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    fileEnv.VITE_SUPABASE_ANON_KEY ||
    fileEnv.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.warn('Skipping blog post fetch: Supabase env vars not configured.');
    return [];
  }

  const endpoint = `${supabaseUrl.replace(/\/$/, '')}/rest/v1/blog_posts?select=*&status=eq.published&order=published_at.desc.nullslast,created_at.desc`;
  try {
    const res = await fetch(endpoint, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    });
    if (!res.ok) {
      const msg = await res.text().catch(() => '');
      console.warn(`Could not fetch blog_posts (${res.status}): ${msg}`);
      return [];
    }
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.warn(`Blog post fetch skipped (${err?.message || err}).`);
    return [];
  }
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildSitemapXml(blogPosts) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = PUBLIC_ROUTES.map((route) => ({
    loc: `${SITE_URL}${route}`,
    lastmod: today,
  }));

  for (const post of blogPosts) {
    if (!post?.slug) continue;
    const rawDate = post.updated_at || post.published_at || post.created_at || today;
    urls.push({
      loc: `${SITE_URL}/blog/${post.slug}`,
      lastmod: String(rawDate).slice(0, 10),
    });
  }

  const body = urls
    .map(
      (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.com/schemas/sitemap/0.9">
${body}
</urlset>
`;
}

const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

// Preserve an un-prerendered client shell for /admin routes
const adminHtml = template.replace(
  '</head>',
  '  <meta name="robots" content="noindex,nofollow" />\n  </head>'
);
fs.writeFileSync(path.join(distDir, 'admin.html'), adminHtml, 'utf8');

const blogPosts = await fetchPublishedBlogPosts();
console.log(`Fetched ${blogPosts.length} published blog post(s) for prerender & sitemap.`);

const { render } = await import(ssrEntry);

function injectRouteHtml(route, html, helmet, serializedBlogData = null) {
  const headTags = [
    helmet?.title?.toString() || '',
    helmet?.meta?.toString() || '',
    helmet?.link?.toString() || '',
    helmet?.script?.toString() || '',
  ]
    .filter(Boolean)
    .join('\n    ');

  const dataScript = serializedBlogData
    ? `<script id="__ATLA_BLOG_DATA__" type="application/json">${serializedBlogData}</script>`
    : '';

  let doc = template
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta[^>]+name=["']description["'][^>]*>/i, '')
    .replace('</head>', `    ${headTags}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>${dataScript}`);

  if (route === '/404') {
    fs.writeFileSync(path.join(distDir, '404.html'), doc, 'utf8');
    return;
  }

  if (route === '/') {
    fs.writeFileSync(path.join(distDir, 'index.html'), doc, 'utf8');
    return;
  }

  const routeDir = path.join(distDir, route.replace(/^\//, ''));
  fs.mkdirSync(routeDir, { recursive: true });
  fs.writeFileSync(path.join(routeDir, 'index.html'), doc, 'utf8');
}

const serializedAllPosts = JSON.stringify(blogPosts).replace(/</g, '\\u003c');
const blogRoutes = blogPosts
  .filter((p) => p?.slug)
  .map((p) => `/blog/${p.slug}`);

for (const route of [...PUBLIC_ROUTES, ...blogRoutes, '/404']) {
  const isBlogRoute = route === '/blog' || route.startsWith('/blog/');
  const { appHtml, helmet } = render(route, {
    blogPosts: isBlogRoute ? blogPosts : [],
  });
  injectRouteHtml(route, appHtml, helmet, isBlogRoute ? serializedAllPosts : null);
  console.log(`Pre-rendered ${route}`);
}

const sitemapXml = buildSitemapXml(blogPosts);
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
console.log(`Generated dist/sitemap.xml with ${PUBLIC_ROUTES.length + blogRoutes.length} URLs.`);
