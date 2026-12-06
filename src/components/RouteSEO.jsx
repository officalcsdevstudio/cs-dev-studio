import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const BASE_URL = 'https://www.csdevstudio.com';

const pages = {
  '/': {
    title: 'Custom Android App & Website Development | CS Dev Studio India',
    description: 'CS Dev Studio builds custom Android apps, Flutter applications, responsive websites and interactive 3D web experiences. Discuss your software project with our India-based studio.',
  },
  '/services': {
    title: 'Android App, Flutter & Web Development Services | CS Dev Studio',
    description: 'Explore CS Dev Studio services: native Android apps, Flutter development, responsive web applications, interactive 3D websites and cloud integration.',
  },
  '/portfolio': {
    title: 'Android App & Website Development Portfolio | CS Dev Studio',
    description: 'See CS Dev Studio software projects and case studies, including mobile applications, web experiences and product design work.',
  },
};

// Update route metadata for this client-rendered app. For the strongest SEO,
// consider prerendering these routes so crawlers see unique HTML immediately.
export default function RouteSEO() {
  const { pathname } = useLocation();

  useEffect(() => {
    const normalizedPath = pathname.replace(/\/$/, '') || '/';
    const page = pages[normalizedPath] || pages['/'];
    const url = BASE_URL + (normalizedPath === '/' ? '/' : normalizedPath);

    document.title = page.title;

    const setMeta = (selector, attribute, value) => {
      let meta = document.querySelector(selector);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attribute, selector.startsWith('meta[property') ? selector.match(/"([^"]+)"/)[1] : selector.match(/"([^"]+)"/)[1]);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', value);
    };

    setMeta('meta[name="description"]', 'name', page.description);
    setMeta('meta[property="og:title"]', 'property', page.title);
    setMeta('meta[property="og:description"]', 'property', page.description);
    setMeta('meta[property="og:url"]', 'property', url);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;
  }, [pathname]);

  return null;
}