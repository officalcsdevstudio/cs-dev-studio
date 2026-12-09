import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import RouteSEO from './components/RouteSEO';
import AnalyticsConsent from './components/AnalyticsConsent';

const Home = lazy(() => import('./pages/Home'));
const AllServices = lazy(() => import('./pages/AllServices'));
const FlutterService = lazy(() => import('./pages/FlutterService'));
const AndroidService = lazy(() => import('./pages/AndroidService'));
const WebService = lazy(() => import('./pages/WebService'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
const AllProjects = lazy(() => import('./pages/AllProjects'));

// Lightweight starry background. Only the homepage loads a WebGL robot canvas.
const GlobalBackground = () => (
  <div
    aria-hidden="true"
    className="starfield-background fixed inset-0 z-0 pointer-events-none opacity-40"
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
        {/* Do not flash the footer or analytics preferences above content while a lazy route is loading. */}
        <Suspense fallback={<div className="min-h-[65vh] [&+footer]:hidden [&~#analytics-privacy]:hidden" role="status" aria-label="Loading page" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/services" element={<AllServices />} />
            <Route path="/services/flutter-app-development" element={<FlutterService />} />
            <Route path="/services/android-app-development" element={<AndroidService />} />
            <Route path="/services/web-development" element={<WebService />} />
            <Route path="/portfolio" element={<AllProjects />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsOfService />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        <Footer />
        <AnalyticsConsent />
      </div>
    </Router>
  );
}
