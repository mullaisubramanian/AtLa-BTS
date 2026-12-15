import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useModals } from '../../context/ModalContext';
import Icon from '../../components/Icon';
import {
  BLOG_CATEGORIES,
  CATEGORY_COLOR_MAP,
  countWords,
  estimateReadingTime,
  evaluateBlogChecklist,
  formatBlogDate,
  slugify,
} from '../../data/blog';
import {
  deleteBlogPost,
  fetchAdminPosts,
  saveBlogPost,
  triggerVercelRebuild,
  uploadBlogImage,
} from '../../lib/blogApi';
import BlogContent from '../../components/blog/BlogContent';
import './BlogManager.css';

const STATUS_META = {
  draft: { label: 'Draft', color: '#64748b' },
  review: { label: 'In Review', color: '#d97706' },
  published: { label: 'Published', color: '#0fb5ad' },
};

function createEmptyDraft(currentUserId = null) {
  return {
    id: null,
    title: '',
    slug: '',
    category: BLOG_CATEGORIES[0],
    tags: [],
    cover_url: '',
    cover_alt: '',
    excerpt: '',
    content: '',
    seo_title: '',
    seo_description: '',
    author_name: 'AtLa/BTS Team',
    status: 'draft',
    published_at: null,
    created_by: currentUserId,
  };
}

export default function BlogManager({ isAdmin = false, isEditor = false, currentUserId = null }) {
  const { showToast } = useModals();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');

  // Editor state
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(() => createEmptyDraft(currentUserId));
  const [slugLocked, setSlugLocked] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [viewMode, setViewMode] = useState('split'); // 'edit' | 'split' | 'preview'
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingInline, setUploadingInline] = useState(false);
  const [showChecklistErrors, setShowChecklistErrors] = useState(false);

  // Inline link / image insert bars inside editor toolbar
  const [toolbarModal, setToolbarModal] = useState(null); // 'link' | 'image' | null
  const [linkDraft, setLinkDraft] = useState({ text: '', url: '' });
  const [imageDraft, setImageDraft] = useState({ alt: '', url: '' });

  const contentRef = useRef(null);
  const coverInputRef = useRef(null);
  const inlineImageInputRef = useRef(null);
  const deleteDialogRef = useRef(null);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    const { data, error } = await fetchAdminPosts();
    if (error) {
      setLoadError(error.message || 'Could not load blog posts.');
      setPosts([]);
    } else {
      setPosts(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const statusCounts = useMemo(() => {
    let draft = 0;
    let review = 0;
    let published = 0;
    posts.forEach((p) => {
      if (p.status === 'published') published += 1;
      else if (p.status === 'review') review += 1;
      else draft += 1;
    });
    return { all: posts.length, draft, review, published };
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (q) {
        const hay = `${p.title || ''} ${p.slug || ''} ${p.author_name || ''} ${p.category || ''} ${(p.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [posts, statusFilter, query]);

  const checklist = useMemo(() => evaluateBlogChecklist(form), [form]);
  const checklistAllPassed = checklist.every((item) => item.passed);
  const wordCount = useMemo(() => countWords(form.content), [form.content]);

  const isReadOnlyForEditor = isEditor && !isAdmin && form.status === 'published';

  const startNewPost = () => {
    setForm(createEmptyDraft(currentUserId));
    setSlugLocked(false);
    setTagInput('');
    setToolbarModal(null);
    setShowChecklistErrors(false);
    setEditing(true);
  };

  const openPostEditor = (post) => {
    setForm({
      id: post.id,
      title: post.title || '',
      slug: post.slug || '',
      category: post.category || BLOG_CATEGORIES[0],
      tags: Array.isArray(post.tags) ? post.tags : [],
      cover_url: post.cover_url || '',
      cover_alt: post.cover_alt || '',
      excerpt: post.excerpt || '',
      content: post.content || '',
      seo_title: post.seo_title || '',
      seo_description: post.seo_description || '',
      author_name: post.author_name || 'AtLa/BTS Team',
      status: post.status || 'draft',
      published_at: post.published_at || null,
      created_by: post.created_by || currentUserId,
    });
    setSlugLocked(true);
    setTagInput('');
    setToolbarModal(null);
    setShowChecklistErrors(false);
    setEditing(true);
  };

  const handleTitleChange = (value) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: !slugLocked ? slugify(value) : prev.slug,
    }));
  };

  const handleSlugChange = (value) => {
    setSlugLocked(true);
    setForm((prev) => ({
      ...prev,
      slug: value
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/--+/g, '-'),
    }));
  };

  const addTagsFromString = (raw) => {
    const parts = String(raw || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setForm((prev) => {
      const existing = new Set(prev.tags.map((t) => t.toLowerCase()));
      const next = [...prev.tags];
      parts.forEach((p) => {
        if (!existing.has(p.toLowerCase())) {
          existing.add(p.toLowerCase());
          next.push(p);
        }
      });
      return { ...prev, tags: next };
    });
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (tagInput.trim()) {
        addTagsFromString(tagInput);
        setTagInput('');
      }
    } else if (e.key === 'Backspace' && !tagInput && form.tags.length > 0) {
      setForm((prev) => ({ ...prev, tags: prev.tags.slice(0, -1) }));
    }
  };

  const removeTag = (tagToRemove) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tagToRemove),
    }));
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingCover(true);
    const { url, error } = await uploadBlogImage(file);
    setUploadingCover(false);

    if (error) {
      showToast(error.message || 'Cover image upload failed.');
      return;
    }

    setForm((prev) => ({ ...prev, cover_url: url }));
    showToast('Cover image uploaded.');
  };

  const insertAtCursor = (before, after = '', placeholder = '') => {
    const el = contentRef.current;
    const current = form.content || '';
    if (!el) {
      setForm((prev) => ({ ...prev, content: `${current}${before}${placeholder}${after}` }));
      return;
    }

    const start = el.selectionStart ?? current.length;
    const end = el.selectionEnd ?? current.length;
    const selected = current.slice(start, end) || placeholder;
    const nextValue = `${current.slice(0, start)}${before}${selected}${after}${current.slice(end)}`;

    setForm((prev) => ({ ...prev, content: nextValue }));

    window.requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + before.length;
      const cursorEnd = cursorStart + selected.length;
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const prefixLine = (prefix) => {
    const el = contentRef.current;
    const current = form.content || '';
    if (!el) {
      setForm((prev) => ({ ...prev, content: `${current}\n${prefix}` }));
      return;
    }

    const start = el.selectionStart ?? current.length;
    const lineStart = current.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
    const lineEndIdx = current.indexOf('\n', start);
    const lineEnd = lineEndIdx === -1 ? current.length : lineEndIdx;
    const line = current.slice(lineStart, lineEnd);

    const nextLine = line.startsWith(prefix) ? line.slice(prefix.length) : `${prefix}${line}`;
    const nextValue = `${current.slice(0, lineStart)}${nextLine}${current.slice(lineEnd)}`;

    setForm((prev) => ({ ...prev, content: nextValue }));

    window.requestAnimationFrame(() => {
      el.focus();
      const delta = nextLine.length - line.length;
      el.setSelectionRange(Math.max(lineStart, start + delta), Math.max(lineStart, start + delta));
    });
  };

  const openLinkPopover = () => {
    const el = contentRef.current;
    const selected =
      el && el.selectionStart !== el.selectionEnd
        ? form.content.slice(el.selectionStart, el.selectionEnd)
        : '';
    setLinkDraft({ text: selected, url: '' });
    setToolbarModal((prev) => (prev === 'link' ? null : 'link'));
  };

  const applyLinkInsert = (e) => {
    e.preventDefault();
    const url = linkDraft.url.trim();
    if (!url) return;
    const label = linkDraft.text.trim() || url;
    insertAtCursor(`[${label}](${url})`, '', '');
    setToolbarModal(null);
    setLinkDraft({ text: '', url: '' });
  };

  const handleInlineImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingInline(true);
    const { url, error } = await uploadBlogImage(file);
    setUploadingInline(false);

    if (error) {
      showToast(error.message || 'Image upload failed.');
      return;
    }

    setImageDraft((prev) => ({ ...prev, url }));
    showToast('Image uploaded. Click Insert to add it to your post.');
  };

  const applyImageInsert = (e) => {
    e.preventDefault();
    const url = imageDraft.url.trim();
    if (!url) return;
    const alt = imageDraft.alt.trim();
    insertAtCursor(`\n![${alt}](${url})\n`, '', '');
    setToolbarModal(null);
    setImageDraft({ alt: '', url: '' });
  };

  const handleEditorKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      insertAtCursor('**', '**', 'bold text');
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      insertAtCursor('*', '*', 'italic text');
    }
  };

  const validateBasicSave = () => {
    if (!form.title.trim()) {
      showToast('Please enter a post title.');
      return false;
    }
    const cleanSlug = slugify(form.slug || form.title);
    if (!cleanSlug) {
      showToast('Please enter a valid URL slug.');
      return false;
    }
    if (form.excerpt.length > 200) {
      showToast('Excerpt must be 200 characters or fewer.');
      return false;
    }
    if (form.seo_title.length > 60) {
      showToast('SEO title must be 60 characters or fewer.');
      return false;
    }
    if (form.seo_description.length > 155) {
      showToast('SEO description must be 155 characters or fewer.');
      return false;
    }
    return cleanSlug;
  };

  const persistPost = async (
    nextStatus,
    { requireChecklist = false, triggerRebuild = false, actionLabel = '' } = {}
  ) => {
    if (isReadOnlyForEditor) return;

    const cleanSlug = validateBasicSave();
    if (!cleanSlug) return;

    if (requireChecklist && !checklistAllPassed) {
      setShowChecklistErrors(true);
      const missing = checklist.filter((c) => !c.passed).map((c) => c.label);
      showToast(`Complete the submit checklist first: ${missing[0]}`);
      return;
    }

    if (nextStatus === 'published' && !isAdmin) {
      showToast('Only admins can publish posts.');
      return;
    }

    // Flush any leftover tag input before saving
    let finalTags = [...form.tags];
    if (tagInput.trim()) {
      const extra = tagInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const existing = new Set(finalTags.map((t) => t.toLowerCase()));
      extra.forEach((t) => {
        if (!existing.has(t.toLowerCase())) {
          existing.add(t.toLowerCase());
          finalTags.push(t);
        }
      });
      setTagInput('');
    }

    setSaving(true);
    const { data, error } = await saveBlogPost({
      ...form,
      slug: cleanSlug,
      tags: finalTags,
      status: nextStatus,
      created_by: form.created_by || currentUserId,
      published_at:
        nextStatus === 'published'
          ? form.published_at || new Date().toISOString()
          : form.published_at,
    });

    if (error) {
      setSaving(false);
      showToast(error.message || 'Could not save blog post.');
      return;
    }

    setForm({
      id: data.id,
      title: data.title || '',
      slug: data.slug || '',
      category: data.category || BLOG_CATEGORIES[0],
      tags: Array.isArray(data.tags) ? data.tags : [],
      cover_url: data.cover_url || '',
      cover_alt: data.cover_alt || '',
      excerpt: data.excerpt || '',
      content: data.content || '',
      seo_title: data.seo_title || '',
      seo_description: data.seo_description || '',
      author_name: data.author_name || 'AtLa/BTS Team',
      status: data.status || 'draft',
      published_at: data.published_at || null,
      created_by: data.created_by || currentUserId,
    });
    setSlugLocked(true);
    setShowChecklistErrors(false);

    if (triggerRebuild && isAdmin) {
      const { error: rebuildError } = await triggerVercelRebuild({
        action: actionLabel || nextStatus,
        slug: data.slug,
      });
      setSaving(false);
      if (rebuildError) {
        showToast(
          `Post ${nextStatus === 'published' ? 'published' : 'unpublished'}, but rebuild trigger failed: ${rebuildError.message || 'check Edge Function secret'}`
        );
      } else {
        showToast(
          `Post ${nextStatus === 'published' ? 'published' : 'unpublished'} and rebuild triggered.`
        );
      }
    } else {
      setSaving(false);
      if (nextStatus === 'review') {
        showToast('Submitted for admin review.');
      } else if (nextStatus === 'draft') {
        showToast('Draft saved.');
      } else {
        showToast('Post updated.');
      }
    }

    loadPosts();
  };

  const openDeleteConfirm = () => {
    if (!isAdmin) return;
    deleteDialogRef.current?.showModal();
  };

  const handleDeleteDialogClose = async () => {
    const dialog = deleteDialogRef.current;
    if (!dialog) return;
    const choice = dialog.returnValue;
    dialog.returnValue = '';
    if (choice !== 'delete' || !form.id || !isAdmin) return;

    const wasPublished = form.status === 'published';
    const deletedSlug = form.slug;
    setSaving(true);
    const { error } = await deleteBlogPost(form.id);
    if (error) {
      setSaving(false);
      showToast(error.message || 'Could not delete post.');
      return;
    }

    if (wasPublished) {
      await triggerVercelRebuild({ action: 'delete', slug: deletedSlug });
    }

    setSaving(false);
    showToast('Post deleted.');
    setEditing(false);
    loadPosts();
  };

  const readingTime = estimateReadingTime(form.content);
  const effectiveSeoTitle = (form.seo_title || form.title || 'Untitled Post').trim();
  const effectiveSeoDesc = (
    form.seo_description ||
    form.excerpt ||
    'Read insights from AtLa/BTS on AI, digital growth, branding, automation and software.'
  ).trim();
  const currentStatusMeta = STATUS_META[form.status] || STATUS_META.draft;

  if (editing) {
    return (
      <div className="blog-adm-editor-wrap">
        <div className="adm-topbar glass blog-adm-toolbar-top">
          <div className="blog-adm-top-left">
            <button
              type="button"
              className="btn btn-neu"
              style={{ padding: '8px 14px', fontSize: '0.82rem' }}
              onClick={() => setEditing(false)}
            >
              Back to posts
            </button>
            <span className="adm-pill" style={{ background: currentStatusMeta.color }}>
              {currentStatusMeta.label}
            </span>
            {form.id && form.status === 'published' && form.slug && (
              <a
                href={`/blog/${form.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="blog-adm-view-link"
              >
                Open post
              </a>
            )}
          </div>

          <div className="blog-adm-actions">
            <div className="adm-tabs" role="group" aria-label="Editor view mode">
              {[
                ['edit', 'Write'],
                ['split', 'Split'],
                ['preview', 'Live Preview'],
              ].map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  className={`adm-tab ${viewMode === mode ? 'on' : ''}`}
                  onClick={() => setViewMode(mode)}
                >
                  {label}
                </button>
              ))}
            </div>

            {isEditor && !isAdmin && !isReadOnlyForEditor && (
              <>
                <button
                  type="button"
                  className="btn btn-neu"
                  disabled={saving}
                  onClick={() => persistPost('draft')}
                >
                  {saving ? 'Saving…' : 'Save draft'}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={saving}
                  onClick={() =>
                    persistPost('review', { requireChecklist: true, actionLabel: 'review' })
                  }
                >
                  {saving ? 'Submitting…' : 'Submit for review'}
                </button>
              </>
            )}

            {isAdmin && form.status !== 'published' && (
              <>
                <button
                  type="button"
                  className="btn btn-neu"
                  disabled={saving}
                  onClick={() => persistPost('draft')}
                >
                  {saving ? 'Saving…' : 'Save draft'}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={saving}
                  onClick={() =>
                    persistPost('published', { triggerRebuild: true, actionLabel: 'publish' })
                  }
                >
                  {saving ? 'Publishing…' : 'Publish'}
                </button>
              </>
            )}

            {isAdmin && form.status === 'published' && (
              <>
                <button
                  type="button"
                  className="btn btn-neu"
                  disabled={saving}
                  onClick={() =>
                    persistPost('draft', { triggerRebuild: true, actionLabel: 'unpublish' })
                  }
                >
                  Unpublish
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={saving}
                  onClick={() =>
                    persistPost('published', { triggerRebuild: true, actionLabel: 'update' })
                  }
                >
                  {saving ? 'Saving…' : 'Save & Rebuild'}
                </button>
              </>
            )}

            {isAdmin && form.id && (
              <button
                type="button"
                className="btn blog-adm-delete-btn"
                disabled={saving}
                onClick={openDeleteConfirm}
              >
                Delete
              </button>
            )}
          </div>
        </div>

        {isReadOnlyForEditor && (
          <div className="glass blog-adm-readonly-banner">
            This post is already published. Only an admin can modify or unpublish live articles.
          </div>
        )}

        <div className={`blog-adm-workspace mode-${viewMode}`}>
          {viewMode !== 'preview' && (
            <div className="blog-adm-form-col">
              <div className="glass blog-adm-card">
                <div className="form-grid">
                  <div className="field field-full">
                    <label htmlFor="blog-title">
                      Title <span className="req">*</span>
                    </label>
                    <input
                      id="blog-title"
                      type="text"
                      disabled={isReadOnlyForEditor}
                      value={form.title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      placeholder="e.g. How AI Automation Cuts SME Ops Costs by 40%"
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="blog-slug">
                      URL Slug <span className="req">*</span>
                    </label>
                    <div className="blog-adm-slug-row">
                      <input
                        id="blog-slug"
                        type="text"
                        disabled={isReadOnlyForEditor}
                        value={form.slug}
                        onChange={(e) => handleSlugChange(e.target.value)}
                        placeholder="how-ai-automation-cuts-sme-ops-costs"
                      />
                      <button
                        type="button"
                        disabled={isReadOnlyForEditor}
                        className="btn btn-neu blog-adm-mini-btn"
                        onClick={() => {
                          setSlugLocked(false);
                          setForm((prev) => ({ ...prev, slug: slugify(prev.title) }));
                        }}
                      >
                        Auto
                      </button>
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="blog-category">Category</label>
                    <div className="select-wrap">
                      <select
                        id="blog-category"
                        disabled={isReadOnlyForEditor}
                        value={form.category}
                        onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                      >
                        {BLOG_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                      <svg className="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="blog-author">Author name</label>
                    <input
                      id="blog-author"
                      type="text"
                      disabled={isReadOnlyForEditor}
                      value={form.author_name}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, author_name: e.target.value }))
                      }
                      placeholder="AtLa/BTS Team"
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="blog-tags">Tags (press Enter or comma)</label>
                    <div className="blog-adm-tags-box">
                      {form.tags.map((tag) => (
                        <span key={tag} className="blog-adm-tag-chip">
                          {tag}
                          {!isReadOnlyForEditor && (
                            <button
                              type="button"
                              aria-label={`Remove tag ${tag}`}
                              onClick={() => removeTag(tag)}
                            >
                              ×
                            </button>
                          )}
                        </span>
                      ))}
                      {!isReadOnlyForEditor && (
                        <input
                          id="blog-tags"
                          type="text"
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          onKeyDown={handleTagKeyDown}
                          onBlur={() => {
                            if (tagInput.trim()) {
                              addTagsFromString(tagInput);
                              setTagInput('');
                            }
                          }}
                          placeholder={form.tags.length === 0 ? 'AI, Growth, Workflows…' : 'Add tag…'}
                        />
                      )}
                    </div>
                  </div>

                  <div className="field field-full">
                    <div className="blog-adm-label-row">
                      <label htmlFor="blog-excerpt">
                        Excerpt (max 200 characters) <span className="req">*</span>
                      </label>
                      <span className={`blog-adm-counter ${form.excerpt.length >= 190 ? 'warn' : ''}`}>
                        {form.excerpt.length} / 200
                      </span>
                    </div>
                    <textarea
                      id="blog-excerpt"
                      rows={2}
                      maxLength={200}
                      disabled={isReadOnlyForEditor}
                      value={form.excerpt}
                      onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
                      placeholder="Short summary displayed on the /blog grid and fallback meta description."
                    />
                  </div>
                </div>
              </div>

              <div className="glass blog-adm-card">
                <h3>
                  Cover Image <span className="req">*</span>
                </h3>
                <div className="blog-adm-cover-grid">
                  <div className="blog-adm-cover-controls">
                    <input
                      ref={coverInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      hidden
                      onChange={handleCoverUpload}
                    />
                    <div className="blog-adm-cover-btns">
                      <button
                        type="button"
                        className="btn btn-neu blog-adm-mini-btn"
                        disabled={uploadingCover || isReadOnlyForEditor}
                        onClick={() => coverInputRef.current?.click()}
                      >
                        {uploadingCover
                          ? 'Uploading…'
                          : form.cover_url
                          ? 'Replace cover'
                          : 'Upload cover (JPG/PNG/WebP, max 2 MB)'}
                      </button>
                      {form.cover_url && !isReadOnlyForEditor && (
                        <button
                          type="button"
                          className="btn blog-adm-delete-btn blog-adm-mini-btn"
                          onClick={() => setForm((prev) => ({ ...prev, cover_url: '' }))}
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="field" style={{ marginTop: '10px' }}>
                      <label htmlFor="blog-cover-url">Cover URL</label>
                      <input
                        id="blog-cover-url"
                        type="url"
                        disabled={isReadOnlyForEditor}
                        value={form.cover_url}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, cover_url: e.target.value }))
                        }
                        placeholder="https://… (filled automatically on upload)"
                      />
                    </div>

                    <div className="field" style={{ marginTop: '10px' }}>
                      <label htmlFor="blog-cover-alt">
                        Cover alt text <span className="req">*</span>
                      </label>
                      <input
                        id="blog-cover-alt"
                        type="text"
                        required
                        disabled={isReadOnlyForEditor}
                        value={form.cover_alt}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, cover_alt: e.target.value }))
                        }
                        placeholder="Describe the cover image for accessibility and SEO"
                      />
                    </div>
                  </div>

                  {form.cover_url && (
                    <div className="blog-adm-cover-thumb">
                      <img src={form.cover_url} alt={form.cover_alt || form.title || 'Cover preview'} />
                    </div>
                  )}
                </div>
              </div>

              <div className="glass blog-adm-card">
                <div className="blog-adm-label-row">
                  <h3>Article Content</h3>
                  <span className="blog-adm-counter">
                    {wordCount} words · {readingTime.label}
                  </span>
                </div>

                {!isReadOnlyForEditor && (
                  <div className="blog-adm-rte-toolbar" role="toolbar" aria-label="Formatting tools">
                    <button type="button" onClick={() => prefixLine('## ')} title="Heading 2">
                      H2
                    </button>
                    <button type="button" onClick={() => prefixLine('### ')} title="Heading 3">
                      H3
                    </button>
                    <button
                      type="button"
                      onClick={() => insertAtCursor('**', '**', 'bold text')}
                      title="Bold (Ctrl/Cmd+B)"
                    >
                      <strong>B</strong>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertAtCursor('*', '*', 'italic text')}
                      title="Italic (Ctrl/Cmd+I)"
                    >
                      <em>I</em>
                    </button>
                    <button type="button" onClick={() => prefixLine('- ')} title="Bullet list">
                      List
                    </button>
                    <button type="button" onClick={() => prefixLine('1. ')} title="Numbered list">
                      1. List
                    </button>
                    <button type="button" onClick={() => prefixLine('> ')} title="Blockquote">
                      Quote
                    </button>
                    <button type="button" onClick={openLinkPopover} title="Insert link">
                      Link
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setImageDraft({ alt: '', url: '' });
                        setToolbarModal((prev) => (prev === 'image' ? null : 'image'));
                      }}
                      title="Insert image"
                    >
                      Image
                    </button>
                  </div>
                )}

                {toolbarModal === 'link' && !isReadOnlyForEditor && (
                  <form className="blog-adm-inline-popover" onSubmit={applyLinkInsert}>
                    <input
                      type="text"
                      value={linkDraft.text}
                      onChange={(e) => setLinkDraft((p) => ({ ...p, text: e.target.value }))}
                      placeholder="Link text"
                    />
                    <input
                      type="url"
                      required
                      value={linkDraft.url}
                      onChange={(e) => setLinkDraft((p) => ({ ...p, url: e.target.value }))}
                      placeholder="https://example.com or /get-started"
                    />
                    <button type="submit" className="btn btn-primary blog-adm-mini-btn">
                      Insert
                    </button>
                    <button
                      type="button"
                      className="btn btn-neu blog-adm-mini-btn"
                      onClick={() => setToolbarModal(null)}
                    >
                      Cancel
                    </button>
                  </form>
                )}

                {toolbarModal === 'image' && !isReadOnlyForEditor && (
                  <form className="blog-adm-inline-popover" onSubmit={applyImageInsert}>
                    <input
                      ref={inlineImageInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      hidden
                      onChange={handleInlineImageUpload}
                    />
                    <button
                      type="button"
                      className="btn btn-neu blog-adm-mini-btn"
                      disabled={uploadingInline}
                      onClick={() => inlineImageInputRef.current?.click()}
                    >
                      {uploadingInline ? 'Uploading…' : 'Upload file'}
                    </button>
                    <input
                      type="url"
                      required
                      value={imageDraft.url}
                      onChange={(e) => setImageDraft((p) => ({ ...p, url: e.target.value }))}
                      placeholder="Image URL (or upload)"
                    />
                    <input
                      type="text"
                      value={imageDraft.alt}
                      onChange={(e) => setImageDraft((p) => ({ ...p, alt: e.target.value }))}
                      placeholder="Alt text"
                    />
                    <button type="submit" className="btn btn-primary blog-adm-mini-btn">
                      Insert
                    </button>
                    <button
                      type="button"
                      className="btn btn-neu blog-adm-mini-btn"
                      onClick={() => setToolbarModal(null)}
                    >
                      Cancel
                    </button>
                  </form>
                )}

                <textarea
                  ref={contentRef}
                  disabled={isReadOnlyForEditor}
                  className="blog-adm-content-area"
                  value={form.content}
                  onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
                  onKeyDown={handleEditorKeyDown}
                  placeholder="Write your article here. Use the toolbar above for H2, H3, bold, italic, lists, links, images, and quotes…"
                />
              </div>

              <div className="glass blog-adm-card">
                <h3>SEO & Search Preview</h3>
                <div className="form-grid">
                  <div className="field field-full">
                    <div className="blog-adm-label-row">
                      <label htmlFor="blog-seo-title">
                        SEO Title (max 60 characters) <span className="req">*</span>
                      </label>
                      <span className={`blog-adm-counter ${form.seo_title.length >= 55 ? 'warn' : ''}`}>
                        {form.seo_title.length} / 60
                      </span>
                    </div>
                    <input
                      id="blog-seo-title"
                      type="text"
                      maxLength={60}
                      disabled={isReadOnlyForEditor}
                      value={form.seo_title}
                      onChange={(e) => setForm((prev) => ({ ...prev, seo_title: e.target.value }))}
                      placeholder="Concise search title (max 60 chars)"
                    />
                  </div>

                  <div className="field field-full">
                    <div className="blog-adm-label-row">
                      <label htmlFor="blog-seo-desc">
                        SEO Description (max 155 characters) <span className="req">*</span>
                      </label>
                      <span
                        className={`blog-adm-counter ${
                          form.seo_description.length >= 145 ? 'warn' : ''
                        }`}
                      >
                        {form.seo_description.length} / 155
                      </span>
                    </div>
                    <textarea
                      id="blog-seo-desc"
                      rows={2}
                      maxLength={155}
                      disabled={isReadOnlyForEditor}
                      value={form.seo_description}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, seo_description: e.target.value }))
                      }
                      placeholder="Compelling meta description for Google search results (max 155 chars)"
                    />
                  </div>
                </div>

                <div className="blog-adm-serp-preview">
                  <small>Google Search Preview</small>
                  <div className="serp-url">
                    https://www.atlabts.com/blog/{form.slug || 'post-slug'}
                  </div>
                  <div className="serp-title">{effectiveSeoTitle}</div>
                  <div className="serp-desc">{effectiveSeoDesc}</div>
                </div>
              </div>

              <div className="glass blog-adm-card">
                <div className="blog-adm-label-row">
                  <h3>Submit Checklist</h3>
                  <span className="blog-adm-counter">
                    {checklist.filter((c) => c.passed).length} / {checklist.length} ready
                  </span>
                </div>
                <ul className="blog-adm-checklist">
                  {checklist.map((item) => (
                    <li
                      key={item.key}
                      className={`blog-adm-check-item ${
                        item.passed ? 'ok' : showChecklistErrors ? 'missing' : ''
                      }`}
                    >
                      <span className="blog-adm-check-dot" aria-hidden="true">
                        {item.passed && <Icon name="check" color="#fff" wrap={false} />}
                      </span>
                      <span>{item.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {viewMode !== 'edit' && (
            <div className="glass blog-adm-preview-col">
              <div className="blog-adm-preview-banner">
                <span>Live Article Preview</span>
                <span>{readingTime.label}</span>
              </div>
              <article className="blog-adm-preview-article">
                <span
                  className="blog-cat-pill"
                  style={{
                    background: CATEGORY_COLOR_MAP[form.category] || 'var(--brand-teal)',
                  }}
                >
                  {form.category}
                </span>
                <h2>{form.title || 'Untitled article'}</h2>
                <div className="blog-adm-preview-meta">
                  <span>{form.author_name || 'AtLa/BTS Team'}</span>
                  <span>·</span>
                  <span>
                    {formatBlogDate(form.published_at || new Date().toISOString())}
                  </span>
                  <span>·</span>
                  <span>{readingTime.label}</span>
                </div>
                {form.excerpt && <p className="blog-adm-preview-excerpt">{form.excerpt}</p>}
                {form.cover_url && (
                  <img
                    className="blog-adm-preview-cover"
                    src={form.cover_url}
                    alt={form.cover_alt || form.title || 'Cover preview'}
                  />
                )}
                <BlogContent content={form.content} />
              </article>
            </div>
          )}
        </div>

        <dialog
          ref={deleteDialogRef}
          className="blog-adm-confirm-dialog glass"
          aria-labelledby="delete-post-title"
          onClose={handleDeleteDialogClose}
        >
          <h1 id="delete-post-title">Delete this blog post?</h1>
          <p>
            Are you sure you want to permanently delete{' '}
            <strong>{form.title || 'this post'}</strong>? This action cannot be undone.
          </p>
          <form method="dialog" className="blog-adm-dialog-actions">
            <button type="submit" value="cancel" className="btn btn-neu" autoFocus>
              Cancel
            </button>
            <button type="submit" value="delete" className="btn blog-adm-delete-btn">
              Delete post
            </button>
          </form>
        </dialog>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: '16px' }}>
      <div className="adm-topbar glass" style={{ padding: '14px 18px' }}>
        <div className="adm-tabs">
          {[
            ['all', 'All', statusCounts.all],
            ['draft', 'Draft', statusCounts.draft],
            ['review', 'In Review', statusCounts.review],
            ['published', 'Published', statusCounts.published],
          ].map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              className={`adm-tab ${statusFilter === key ? 'on' : ''}`}
              onClick={() => setStatusFilter(key)}
            >
              {label} <span>({count})</span>
            </button>
          ))}
        </div>

        <button type="button" className="btn btn-primary" onClick={startNewPost}>
          New Post
        </button>
      </div>

      <div className="adm-filters glass" style={{ gridTemplateColumns: '1fr auto' }}>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search posts by title, author, slug, category, or tag…"
          aria-label="Search blog posts"
        />
        <button
          type="button"
          className="btn btn-neu"
          onClick={loadPosts}
          style={{ padding: '10px 16px', fontSize: '0.8rem' }}
        >
          Reload
        </button>
      </div>

      {loadError && (
        <div className="glass" style={{ padding: '16px 20px', color: '#b91c1c', fontSize: '0.88rem' }}>
          <b>Database note:</b> {loadError}
        </div>
      )}

      <div className="adm-table-wrap glass">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Status</th>
              <th>Updated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted)', padding: '28px' }}>
                  Loading blog posts…
                </td>
              </tr>
            ) : filteredPosts.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted)', padding: '28px' }}>
                  No blog posts found. Click &ldquo;New Post&rdquo; to write your first article.
                </td>
              </tr>
            ) : (
              filteredPosts.map((post) => {
                const stMeta = STATUS_META[post.status] || STATUS_META.draft;
                return (
                  <tr key={post.id} onClick={() => openPostEditor(post)}>
                    <td>
                      <b>{post.title}</b>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                        {post.category} · /blog/{post.slug}
                      </div>
                    </td>
                    <td>{post.author_name || 'AtLa/BTS Team'}</td>
                    <td>
                      <span className="adm-pill" style={{ background: stMeta.color }}>
                        {stMeta.label}
                      </span>
                    </td>
                    <td>
                      {post.updated_at
                        ? new Date(post.updated_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          className="btn btn-neu blog-adm-mini-btn"
                          onClick={() => openPostEditor(post)}
                        >
                          {isEditor && !isAdmin && post.status === 'published' ? 'View' : 'Edit'}
                        </button>
                        {post.status === 'published' && (
                          <a
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-neu blog-adm-mini-btn"
                          >
                            Live
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
