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

export function estimateReadingTime(content = '') {
  const plain = stripMarkdownAndHtml(content);
  if (!plain) return { minutes: 1, label: '1 min read' };
  const words = plain.split(/\s+/).filter(Boolean).length;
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
