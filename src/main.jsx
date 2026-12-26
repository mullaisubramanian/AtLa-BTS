import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

import '@fontsource/sora/400.css';
import '@fontsource/sora/600.css';
import '@fontsource/sora/700.css';
import '@fontsource/sora/800.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';

import './styles/tokens.css';
import './styles/forms.css';
import './styles/studio.css';
import { CatalogueProvider } from './context/CatalogueContext';
import { BlogProvider } from './context/BlogContext';
import { ModalProvider } from './context/ModalContext';
import { ContactPrefillProvider } from './context/ContactPrefillContext';
import App from './App';

if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

const rootEl = document.getElementById('root');
const appTree = (
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <CatalogueProvider>
          <BlogProvider>
            <ContactPrefillProvider>
              <ModalProvider>
                <App />
              </ModalProvider>
            </ContactPrefillProvider>
          </BlogProvider>
        </CatalogueProvider>
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>
);

if (
  rootEl.hasChildNodes() &&
  !window.location.pathname.startsWith('/admin')
) {
  hydrateRoot(rootEl, appTree);
} else {
  createRoot(rootEl).render(appTree);
}

