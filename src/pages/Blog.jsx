import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo, { SITE_URL } from '../components/Seo';
import Eyebrow from '../components/Eyebrow';
import { useBlog } from '../context/BlogContext';
import {
  BLOG_CATEGORIES,
  CATEGORY_COLOR_MAP,
  estimateReadingTime,
  formatBlogDate,
} from '../data/blog';
import './Blog.css';

export default function Blog() {
  const { posts, loading } = useBlog();
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredPosts = useMemo(() => {
    if (activeCategory === 'All') return posts;
    return posts.filter((p) => p.category === activeCategory);
  }, [posts, activeCategory]);

  const blogSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'AtLa/BTS Blog',
      url: `${SITE_URL}/blog`,
      description:
        'Playbooks, case studies, and practical guides on AI, digital growth, branding, automation, software platforms, and the ATLA Academy.',
      publisher: {
        '@type': 'Organization',
        name: 'AtLa/BTS',
        url: SITE_URL,
      },
    }),
    []
  );

  return (
    <section className="page-enter">
      <Seo
        title="Blog — Insights on AI, Digital Growth & Automation | AtLa/BTS"
        description="Read playbooks, case studies, and practical guides from AtLa/BTS on AI, digital growth, branding, automation, software, and academy learning."
        path="/blog"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
        ]}
        extraSchema={blogSchema}
      />

      <div className="section">
        <div className="wrap">
          <div className="sec-head">
            <Eyebrow>Blog</Eyebrow>
            <h1>
              Systems, playbooks &amp; <span className="grad">growth dispatches</span>
            </h1>
            <p>
              Practical guides and case studies across AI, digital growth, branding, automation,
              software platforms, and team enablement from the AtLa/BTS studio.
            </p>
          </div>

          <div className="blog-filter-bar" role="group" aria-label="Filter posts by category">
            {['All', ...BLOG_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                className={`blog-filter-pill ${activeCategory === cat ? 'on' : ''}`}
                aria-pressed={activeCategory === cat}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading && posts.length === 0 ? (
            <div className="glass blog-empty-card">
              <p>Loading articles…</p>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="glass blog-empty-card">
              <h2>
                {activeCategory === 'All'
                  ? 'Articles coming soon'
                  : `No ${activeCategory} posts yet`}
              </h2>
              <p>
                {activeCategory === 'All'
                  ? 'Our team is preparing new growth playbooks and case studies. Check back shortly or talk to Slash about your business.'
                  : 'Try another category or view all published articles.'}
              </p>
              {activeCategory !== 'All' ? (
                <button
                  type="button"
                  className="btn btn-neu"
                  onClick={() => setActiveCategory('All')}
                >
                  Show all categories
                </button>
              ) : (
                <Link className="btn btn-primary" to="/get-started">
                  Talk to Slash about your business →
                </Link>
              )}
            </div>
          ) : (
            <div className="blog-grid">
              {filteredPosts.map((post) => {
                const readTime = estimateReadingTime(post.content);
                const dateLabel = formatBlogDate(post.published_at || post.created_at);
                const catColor = CATEGORY_COLOR_MAP[post.category] || 'var(--brand-teal)';
                return (
                  <article key={post.id} className="blog-card glass">
                    <Link to={`/blog/${post.slug}`} className="blog-card-media">
                      {post.cover_url ? (
                        <img
                          src={post.cover_url}
                          alt={post.cover_alt || post.title}
                          loading="lazy"
                        />
                      ) : (
                        <div className="blog-card-placeholder" aria-hidden="true">
                          <span>AtLa/BTS</span>
                        </div>
                      )}
                    </Link>

                    <div className="blog-card-body">
                      <div className="blog-card-meta-top">
                        <span className="blog-cat-badge" style={{ background: catColor }}>
                          {post.category}
                        </span>
                        <span className="blog-card-read">{readTime.label}</span>
                      </div>

                      <h2 className="blog-card-title">
                        <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                      </h2>

                      {post.excerpt && <p className="blog-card-excerpt">{post.excerpt}</p>}

                      <div className="blog-card-foot">
                        <span className="blog-card-author">
                          {post.author_name || 'AtLa/BTS Team'}
                          {dateLabel ? ` · ${dateLabel}` : ''}
                        </span>
                        <Link to={`/blog/${post.slug}`} className="blog-card-more">
                          Read →
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
