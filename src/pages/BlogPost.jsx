import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo, { SITE_URL } from '../components/Seo';
import Slash from '../components/Slash';
import BlogContent from '../components/blog/BlogContent';
import { useBlog } from '../context/BlogContext';
import { useModals } from '../context/ModalContext';
import { fetchPublishedPostBySlug } from '../lib/blogApi';
import {
  CATEGORY_COLOR_MAP,
  estimateReadingTime,
  formatBlogDate,
} from '../data/blog';
import NotFound from './NotFound';
import './BlogPost.css';

export default function BlogPost() {
  const { slug } = useParams();
  const { posts, hasLoaded } = useBlog();
  const { showToast } = useModals();

  const cachedPost = useMemo(
    () => posts.find((p) => p.slug === slug) || null,
    [posts, slug]
  );

  const [fetchedPost, setFetchedPost] = useState(null);
  const [fetching, setFetching] = useState(false);
  const [copied, setCopied] = useState(false);

  const post = cachedPost || (fetchedPost?.slug === slug ? fetchedPost : null);

  useEffect(() => {
    if (cachedPost || !slug) return;
    let cancelled = false;
    setFetching(true);
    fetchPublishedPostBySlug(slug).then(({ data }) => {
      if (cancelled) return;
      setFetchedPost(data || null);
      setFetching(false);
    });
    return () => {
      cancelled = true;
    };
  }, [cachedPost, slug]);

  if (!post && (fetching || !hasLoaded)) {
    return (
      <section className="page-enter section">
        <div className="wrap blog-article-wrap">
          <div className="glass" style={{ padding: '36px', textAlign: 'center', color: 'var(--muted)' }}>
            Loading article…
          </div>
        </div>
      </section>
    );
  }

  if (!post) {
    return <NotFound />;
  }

  const canonicalPath = `/blog/${post.slug}`;
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const seoTitle = post.seo_title?.trim() || `${post.title} — AtLa/BTS Blog`;
  const seoDescription =
    post.seo_description?.trim() ||
    post.excerpt?.trim() ||
    'Read this article on the AtLa/BTS Blog.';
  const readingTime = estimateReadingTime(post.content);
  const publishedIso = post.published_at || post.created_at;
  const modifiedIso = post.updated_at || publishedIso;
  const dateLabel = formatBlogDate(publishedIso);
  const catColor = CATEGORY_COLOR_MAP[post.category] || 'var(--brand-teal)';

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: seoDescription,
    image: post.cover_url ? [post.cover_url] : [`${SITE_URL}/og-image.png`],
    datePublished: publishedIso,
    dateModified: modifiedIso,
    author: {
      '@type': 'Organization',
      name: post.author_name || 'AtLa/BTS Team',
    },
    publisher: {
      '@type': 'Organization',
      name: 'AtLa/BTS',
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/logo.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    articleSection: post.category,
    keywords: Array.isArray(post.tags) ? post.tags.join(', ') : '',
  };

  const encodedUrl = encodeURIComponent(canonicalUrl);
  const encodedTitle = encodeURIComponent(post.title);
  const encodedWhatsapp = encodeURIComponent(`${post.title} — ${canonicalUrl}`);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setCopied(true);
      showToast('Article link copied to clipboard.');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast('Copy failed — please copy from the address bar.');
    }
  };

  return (
    <section className="page-enter">
      <Seo
        title={seoTitle}
        description={seoDescription}
        path={canonicalPath}
        image={post.cover_url || ''}
        type="article"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: post.title, path: canonicalPath },
        ]}
        extraSchema={articleSchema}
      />

      <div className="section">
        <div className="wrap blog-article-wrap">
          <nav className="blog-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/blog">Blog</Link>
            <span aria-hidden="true">/</span>
            <span>{post.category}</span>
          </nav>

          <article className="blog-article">
            <header className="blog-article-header">
              <span className="blog-cat-badge" style={{ background: catColor }}>
                {post.category}
              </span>
              <h1>{post.title}</h1>
              {post.excerpt && <p className="blog-article-lead">{post.excerpt}</p>}
              <div className="blog-article-meta">
                <span>{post.author_name || 'AtLa/BTS Team'}</span>
                {dateLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <time dateTime={publishedIso}>{dateLabel}</time>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>{readingTime.label}</span>
              </div>
            </header>

            {post.cover_url && (
              <figure className="blog-article-cover">
                <img src={post.cover_url} alt={post.cover_alt || post.title} />
              </figure>
            )}

            <div className="blog-article-body glass">
              <BlogContent content={post.content} />
            </div>

            {Array.isArray(post.tags) && post.tags.length > 0 && (
              <div className="blog-article-tags" aria-label="Article tags">
                {post.tags.map((tag) => (
                  <span key={tag} className="blog-tag-pill">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="blog-share-bar glass">
              <span className="blog-share-label">Share this article</span>
              <div className="blog-share-btns">
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-neu blog-share-btn"
                >
                  LinkedIn
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-neu blog-share-btn"
                >
                  X
                </a>
                <a
                  href={`https://wa.me/?text=${encodedWhatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-neu blog-share-btn"
                >
                  WhatsApp
                </a>
                <button
                  type="button"
                  className="btn btn-neu blog-share-btn"
                  onClick={handleCopyLink}
                >
                  {copied ? 'Copied!' : 'Copy link'}
                </button>
              </div>
            </div>

            <aside className="blog-end-cta neu">
              <div className="blog-end-cta-avatar">
                <Slash size={88} />
              </div>
              <div className="blog-end-cta-copy">
                <h2>Ready to build your growth system?</h2>
                <p>
                  Share where your business is today and get a tailored roadmap across brand,
                  digital demand, AI, automation, and software.
                </p>
                <Link to="/get-started" className="btn btn-primary">
                  Talk to Slash about your business →
                </Link>
              </div>
            </aside>
          </article>
        </div>
      </div>
    </section>
  );
}
