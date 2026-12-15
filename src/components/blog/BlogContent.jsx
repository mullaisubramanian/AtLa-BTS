import { Link } from 'react-router-dom';
import './BlogContent.css';

function isSafeUrl(url = '') {
  const trimmed = String(url).trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (/^mailto:/i.test(trimmed)) return true;
  return false;
}

function isSafeImageUrl(url = '') {
  const trimmed = String(url).trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  return /^https?:\/\//i.test(trimmed);
}

function renderInline(text, keyPrefix = 'in') {
  if (!text) return null;

  const nodes = [];
  let rest = String(text);
  let idx = 0;

  const tokenRegex =
    /(!\[([^\]]*)\]\(([^)\s]+)\)|\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|__([^_]+)__|~~([^~]+)~~|\*([^*]+)\*|_([^_]+)_)/;

  while (rest.length > 0) {
    const match = tokenRegex.exec(rest);
    if (!match) {
      nodes.push(rest);
      break;
    }

    if (match.index > 0) {
      nodes.push(rest.slice(0, match.index));
    }

    const k = `${keyPrefix}-${idx++}`;
    if (match[2] !== undefined || match[3] !== undefined) {
      const alt = match[2] || '';
      const src = match[3] || '';
      if (isSafeImageUrl(src)) {
        nodes.push(
          <img
            key={k}
            src={src}
            alt={alt}
            className="blog-inline-img"
            loading="lazy"
          />
        );
      }
    } else if (match[4] !== undefined && match[5] !== undefined) {
      const label = match[4];
      const href = match[5];
      if (isSafeUrl(href)) {
        if (href.startsWith('/')) {
          nodes.push(
            <Link key={k} to={href} className="blog-link">
              {renderInline(label, `${k}-l`)}
            </Link>
          );
        } else {
          nodes.push(
            <a
              key={k}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="blog-link"
            >
              {renderInline(label, `${k}-l`)}
            </a>
          );
        }
      } else {
        nodes.push(label);
      }
    } else if (match[6] !== undefined) {
      nodes.push(
        <code key={k} className="blog-inline-code">
          {match[6]}
        </code>
      );
    } else if (match[7] !== undefined || match[8] !== undefined) {
      nodes.push(<strong key={k}>{renderInline(match[7] ?? match[8], `${k}-b`)}</strong>);
    } else if (match[9] !== undefined) {
      nodes.push(<del key={k}>{renderInline(match[9], `${k}-d`)}</del>);
    } else if (match[10] !== undefined || match[11] !== undefined) {
      nodes.push(<em key={k}>{renderInline(match[10] ?? match[11], `${k}-i`)}</em>);
    }

    rest = rest.slice(match.index + match[0].length);
  }

  return nodes;
}

function htmlToMarkdownFallback(raw = '') {
  // Lightweight deterministic conversion if an existing post stored basic rich-text HTML
  return String(raw)
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n## $1\n')
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n## $1\n')
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '\n### $1\n')
    .replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, '\n#### $1\n')
    .replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, inner) =>
      inner
        .replace(/<\/?p[^>]*>/gi, '')
        .trim()
        .split('\n')
        .map((l) => `> ${l.trim()}`)
        .join('\n') + '\n'
    )
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n')
    .replace(/<\/?(ul|ol)[^>]*>/gi, '\n')
    .replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**')
    .replace(/<(em|i)[^>]*>([\s\S]*?)<\/\1>/gi, '*$2*')
    .replace(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)')
    .replace(/<img[^>]*src=["']([^"']+)["'][^>]*alt=["']([^"']*)["'][^>]*\/?>/gi, '\n![$2]($1)\n')
    .replace(/<img[^>]*src=["']([^"']+)["'][^>]*\/?>/gi, '\n![]($1)\n')
    .replace(/<hr\s*\/?>/gi, '\n---\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<p[^>]*>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"');
}

function parseBlocks(markdown) {
  const normalized = String(markdown || '').replace(/\r\n/g, '\n');
  const source = /^\s*<(h[1-6]|p|ul|ol|blockquote|div)\b/i.test(normalized)
    ? htmlToMarkdownFallback(normalized)
    : normalized;

  const lines = source.split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push({ type: 'code', lang, text: codeLines.join('\n') });
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    // Heading
    const headingMatch = /^(#{1,4})\s+(.*)$/.exec(trimmed);
    if (headingMatch) {
      const level = Math.min(4, Math.max(2, headingMatch[1].length === 1 ? 2 : headingMatch[1].length));
      blocks.push({ type: 'heading', level, text: headingMatch[2].trim() });
      i += 1;
      continue;
    }

    // Standalone image line
    const imgMatch = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(trimmed);
    if (imgMatch && isSafeImageUrl(imgMatch[2])) {
      blocks.push({ type: 'image', alt: imgMatch[1], src: imgMatch[2] });
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push({ type: 'blockquote', text: quoteLines.join('\n') });
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*+]\s+/, '').trim());
        i += 1;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, '').trim());
        i += 1;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Paragraph (collect until blank line or block start)
    const paraLines = [];
    while (i < lines.length) {
      const curr = lines[i];
      const currTrim = curr.trim();
      if (
        !currTrim ||
        currTrim.startsWith('```') ||
        /^(#{1,4})\s+/.test(currTrim) ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(currTrim) ||
        /^!\[([^\]]*)\]\(([^)\s]+)\)$/.test(currTrim) ||
        currTrim.startsWith('>') ||
        /^[-*+]\s+/.test(currTrim) ||
        /^\d+\.\s+/.test(currTrim)
      ) {
        break;
      }
      paraLines.push(currTrim);
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
    } else {
      i += 1;
    }
  }

  return blocks;
}

export default function BlogContent({ content }) {
  const blocks = parseBlocks(content);

  if (blocks.length === 0) {
    return (
      <div className="blog-prose">
        <p className="blog-empty-note">Start writing to see your article preview here.</p>
      </div>
    );
  }

  return (
    <div className="blog-prose">
      {blocks.map((block, idx) => {
        const key = `b-${idx}`;
        switch (block.type) {
          case 'heading': {
            if (block.level === 2) return <h2 key={key}>{renderInline(block.text, key)}</h2>;
            if (block.level === 3) return <h3 key={key}>{renderInline(block.text, key)}</h3>;
            return <h4 key={key}>{renderInline(block.text, key)}</h4>;
          }
          case 'paragraph':
            return <p key={key}>{renderInline(block.text, key)}</p>;
          case 'blockquote':
            return (
              <blockquote key={key}>
                {block.text.split('\n').map((line, lIdx) => (
                  <p key={`${key}-q-${lIdx}`}>{renderInline(line, `${key}-q-${lIdx}`)}</p>
                ))}
              </blockquote>
            );
          case 'ul':
            return (
              <ul key={key}>
                {block.items.map((item, itemIdx) => (
                  <li key={`${key}-li-${itemIdx}`}>{renderInline(item, `${key}-li-${itemIdx}`)}</li>
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol key={key}>
                {block.items.map((item, itemIdx) => (
                  <li key={`${key}-li-${itemIdx}`}>{renderInline(item, `${key}-li-${itemIdx}`)}</li>
                ))}
              </ol>
            );
          case 'image':
            return (
              <figure key={key} className="blog-figure">
                <img src={block.src} alt={block.alt} loading="lazy" />
                {block.alt && <figcaption>{block.alt}</figcaption>}
              </figure>
            );
          case 'code':
            return (
              <pre key={key} className="blog-code-block">
                <code>{block.text}</code>
              </pre>
            );
          case 'hr':
            return <hr key={key} />;
          default:
            return null;
        }
      })}
    </div>
  );
}
