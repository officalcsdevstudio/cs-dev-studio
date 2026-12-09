import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const BASE_URL = 'https://www.csdevstudio.com';

const pages = {
  '/': {
    title: 'Custom Android Apps, Flutter & Web Development | CS Dev Studio',
    description: 'CS Dev Studio creates custom Android apps, Flutter applications, responsive business websites and interactive 3D web experiences. Explore our services and projects.',
  },
  '/services': {
    title: 'Android, Flutter & Web Development Services | CS Dev Studio',
    description: 'Explore CS Dev Studio services for native Android apps, Flutter development, responsive websites, 3D web experiences and backend integration.',
  },
  '/services/flutter-app-development': {
    title: 'Flutter App Development Services in India | CS Dev Studio',
    description: 'CS Dev Studio develops custom Flutter apps with Dart, responsive mobile interfaces and API integrations. Explore our approach and discuss your app project.',
  },
  '/services/android-app-development': {
    title: 'Custom Android App Development Services in India | CS Dev Studio',
    description: 'Plan custom Android apps with CS Dev Studio using Kotlin, Java and native Android tools. Explore business workflows, integrations and project examples.',
  },
  '/services/web-development': {
    title: 'Business Website Development Services in India | CS Dev Studio',
    description: 'CS Dev Studio builds responsive business websites and web applications with React, accessible interfaces, API integration and optional interactive 3D experiences.',
  },
  '/terms': {
    title: 'Terms of Service | CS Dev Studio',
    description: 'Read CS Dev Studio website terms, authorized development and reverse engineering boundaries, intellectual property and project arrangements.',
  },
  '/privacy': {
    title: 'Privacy Policy | CS Dev Studio',
    description: 'Learn how CS Dev Studio handles website enquiries, optional analytics, cookies, hosting data and your privacy choices.',
  },
  '/portfolio': {
    title: 'App & Website Development Projects | CS Dev Studio',
    description: 'Explore selected CS Dev Studio projects covering Android applications, Flutter weather experiences and responsive web development.',
  },
};

function setMeta(selector, kind, key, content) {
  let element = document.querySelector(selector);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(kind, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

// Keeps metadata consistent during client-side navigation. Initial direct
// requests receive their own metadata through the multi-page Vite HTML build.
export default function RouteSEO() {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname.replace(/\/$/, '') || '/';
    const page = pages[path] || {
      title: 'Page Not Found | CS Dev Studio',
      description: 'This page could not be found. Explore CS Dev Studio services and projects.',
    };
    const canonicalUrl = BASE_URL + (path === '/' ? '/' : path);

    document.title = page.title;
    setMeta('meta[name="description"]', 'name', 'description', page.description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', page.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', page.description);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', page.title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', page.description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[name="robots"]', 'name', 'robots', pages[path] ? 'index, follow' : 'noindex, follow');

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
  }, [pathname]);

  return null;
}
