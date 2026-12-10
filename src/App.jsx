import { lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import SiteShell from './components/SiteShell';
import { pageLoaders } from './serviceRoutes';

const Home = lazy(() => import('./pages/Home'));
const lazyPages = Object.entries(pageLoaders).map(([path, load]) => [path, lazy(load)]);

const NotFound = () => (
  <main className="relative z-10 min-h-[70vh] flex flex-col justify-center items-center text-center px-6 py-16">
    <h1 className="text-4xl md:text-5xl font-extrabold mb-5">Page not found</h1>
    <p className="text-gray-400 max-w-md mb-8">The page you're looking for isn't available. Explore our development services and project work instead.</p>
    <Link to="/" className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-7 py-3 rounded-full">Back to Home</Link>
  </main>
);

export default function App({ initialPath, InitialPage } = {}) {
  return (
    <Router>
      <SiteShell prerendered={Boolean(InitialPage)}>
        <Routes>
          <Route path="/" element={<Home />} />
          {lazyPages.map(([path, LazyPage]) => {
            const isInitial = initialPath === path && Boolean(InitialPage);
            const Page = isInitial ? InitialPage : LazyPage;
            return <Route key={path} path={path} element={<Page initialVisible={isInitial} />} />;
          })}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </SiteShell>
    </Router>
  );
}
