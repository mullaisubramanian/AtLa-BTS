import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchPublishedPosts } from '../lib/blogApi';

const BlogContext = createContext(null);

function readHydratedBlogData() {
  if (typeof document === 'undefined') return null;
  const el = document.getElementById('__ATLA_BLOG_DATA__');
  if (!el || !el.textContent) return null;
  try {
    const parsed = JSON.parse(el.textContent);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function BlogProvider({ children, initialPosts = null }) {
  const ssrOrHydrated = Array.isArray(initialPosts) ? initialPosts : readHydratedBlogData();

  const [posts, setPosts] = useState(ssrOrHydrated || []);
  const [hasLoaded, setHasLoaded] = useState(Boolean(ssrOrHydrated));
  const [loading, setLoading] = useState(!ssrOrHydrated);
  const [error, setError] = useState(null);

  const refreshPosts = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    const { data, error: fetchError } = await fetchPublishedPosts();
    if (!fetchError && Array.isArray(data)) {
      setPosts(data);
      setError(null);
    } else if (fetchError) {
      setError(fetchError);
    }
    setHasLoaded(true);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname.startsWith('/admin')) return;
    if (!hasLoaded) {
      refreshPosts();
    }
  }, [hasLoaded, refreshPosts]);

  return (
    <BlogContext.Provider
      value={{
        posts,
        loading,
        hasLoaded,
        error,
        refreshPosts,
      }}
    >
      {children}
    </BlogContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useBlog() {
  const ctx = useContext(BlogContext);
  if (!ctx) {
    return {
      posts: [],
      loading: false,
      hasLoaded: true,
      error: null,
      refreshPosts: async () => {},
    };
  }
  return ctx;
}
