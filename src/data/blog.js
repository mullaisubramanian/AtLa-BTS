export const BLOG_CATEGORIES = [
  'AI',
  'Digital Growth',
  'Branding',
  'Automation',
  'Software',
  'Academy',
  'Case Study',
];

export const CATEGORY_COLOR_MAP = {
  AI: '#0fb5ad',
  'Digital Growth': '#018087',
  Branding: '#08514d',
  Automation: '#0284c7',
  Software: '#0f766e',
  Academy: '#7c3aed',
  'Case Study': '#d97706',
};

export function slugify(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export function stripMarkdownAndHtml(content = '') {
  return String(content)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`~-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function countWords(content = '') {
  const plain = stripMarkdownAndHtml(content);
  if (!plain) return 0;
  return plain.split(/\s+/).filter(Boolean).length;
}

export function hasH2Heading(content = '') {
  const normalized = String(content || '').replace(/\r\n/g, '\n');
  return (
    /^##\s+\S/m.test(normalized) ||
    /<h2\b[^>]*>[\s\S]*?\S[\s\S]*?<\/h2>/i.test(normalized)
  );
}

export function evaluateBlogChecklist(form = {}) {
  const words = countWords(form.content || '');
  const hasTitle = Boolean(String(form.title || '').trim());
  const hasCoverAndAlt =
    Boolean(String(form.cover_url || '').trim()) &&
    Boolean(String(form.cover_alt || '').trim());
  const excerptLen = String(form.excerpt || '').trim().length;
  const hasExcerpt = excerptLen > 0 && excerptLen <= 200;
  const hasMinWords = words >= 300;
  const hasH2 = hasH2Heading(form.content || '');
  const hasSeo =
    Boolean(String(form.seo_title || '').trim()) &&
    Boolean(String(form.seo_description || '').trim());

  return [
    { key: 'title', label: 'Title filled', passed: hasTitle },
    { key: 'cover', label: 'Cover image uploaded + alt text filled', passed: hasCoverAndAlt },
    { key: 'excerpt', label: 'Excerpt filled (max 200 chars)', passed: hasExcerpt },
    {
      key: 'words',
      label: `At least 300 words (${words}/300)`,
      passed: hasMinWords,
    },
    { key: 'h2', label: 'At least one H2 heading', passed: hasH2 },
    { key: 'seo', label: 'SEO title & description filled', passed: hasSeo },
  ];
}

export function estimateReadingTime(content = '') {
  const words = countWords(content);
  if (!words) return { minutes: 1, label: '1 min read' };
  const minutes = Math.max(1, Math.ceil(words / 200));
  return { minutes, label: `${minutes} min read` };
}

export function formatBlogDate(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
