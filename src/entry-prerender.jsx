import { renderToString } from 'react-dom/server';
import { StaticRouter, Routes, Route } from 'react-router-dom';
import SiteShell from './components/SiteShell';
import FlutterService from './pages/FlutterService';
import AndroidService from './pages/AndroidService';
import WebService from './pages/WebService';

const pages = {
  '/services/flutter-app-development': FlutterService,
  '/services/android-app-development': AndroidService,
  '/services/web-development': WebService,
};

export const paths = Object.keys(pages);
export function renderService(path) {
  const Page = pages[path];
  if (!Page) throw new Error('Unexpected prerender route: ' + path);
  return renderToString(
    <StaticRouter location={path}>
      <SiteShell prerendered>
        <Routes><Route path={path} element={<Page />} /></Routes>
      </SiteShell>
    </StaticRouter>
  );
}
