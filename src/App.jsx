import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import RouteSEO from './components/RouteSEO';

const Home = lazy(() => import('./pages/Home'));
const AllServices = lazy(() => import('./pages/AllServices'));
const AllProjects = lazy(() => import('./pages/AllProjects'));

// Lightweight starry background. Only the homepage loads a WebGL robot canvas.
const GlobalBackground = () => (
  <div
    aria-hidden="true"
    className="fixed inset-0 z-0 pointer-events-none opacity-40"
    style={{
      backgroundImage: 'radial-gradient(2px 2px at 16px 34px, rgba(255,255,255,.65) 40%, transparent 70%), radial-gradient(1px 1px at 64px 112px, rgba(103,232,249,.55) 40%, transparent 70%), radial-gradient(ellipse at top, rgba(14,116,144,.15), transparent 65%)',
      backgroundSize: '160px 180px, 210px 190px, 100% 100%',
    }}
  />
);

const NotFound = () => (
  <main className="relative z-10 min-h-[70vh] flex flex-col justify-center items-center text-center px-6 py-16">
    <h1 className="text-4xl md:text-5xl font-extrabold mb-5">Page not found</h1>
    <p className="text-gray-400 max-w-md mb-8">The page you're looking for isn't available. Explore our development services and project work instead.</p>
    <Link to="/" className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-7 py-3 rounded-full">Back to Home</Link>
  </main>
);

export default function App() {
  return (
    <Router>
      <div className="bg-slate-950 min-h-screen text-white font-sans selection:bg-cyan-500 selection:text-white overflow-x-hidden relative">
        <GlobalBackground />
        <RouteSEO />
        <Navbar />
        {/* Do not flash the footer above content while a lazy route is loading. */}
        <Suspense fallback={<div className="min-h-[65vh] [&+footer]:hidden" role="status" aria-label="Loading page" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/services" element={<AllServices />} />
            <Route path="/portfolio" element={<AllProjects />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        <Footer />
      </div>
    </Router>
  );
}
