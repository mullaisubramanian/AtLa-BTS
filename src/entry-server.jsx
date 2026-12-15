import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { HelmetProvider } from 'react-helmet-async';
import { CatalogueProvider } from './context/CatalogueContext';
import { BlogProvider } from './context/BlogContext';
import { ModalProvider } from './context/ModalContext';
import { ContactPrefillProvider } from './context/ContactPrefillContext';
import App from './App';

export function render(url, { blogPosts = [] } = {}) {
  const helmetContext = {};

  const appHtml = renderToString(
    <HelmetProvider context={helmetContext}>
      <StaticRouter location={url}>
        <CatalogueProvider>
          <BlogProvider initialPosts={blogPosts}>
            <ContactPrefillProvider>
              <ModalProvider>
                <App />
              </ModalProvider>
            </ContactPrefillProvider>
          </BlogProvider>
        </CatalogueProvider>
      </StaticRouter>
    </HelmetProvider>
  );

  return { appHtml, helmet: helmetContext.helmet };
}

