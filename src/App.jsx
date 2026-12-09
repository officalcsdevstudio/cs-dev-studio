import { lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import SiteShell from './components/SiteShell';
import { serviceLoaders } from './serviceRoutes';

const Home = lazy(() => import('./pages/Home'));
const AllServices = lazy(() => import('./pages/AllServices'));
const FlutterService = lazy(serviceLoaders['/services/flutter-app-development']);
const AndroidService = lazy(serviceLoaders['/services/android-app-development']);
const WebService = lazy(serviceLoaders['/services/web-development']);
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
const AllProjects = lazy(() => import('./pages/AllProjects'));

const NotFound = () => (
  <main className="relative z-10 min-h-[70vh] flex flex-col justify-center items-center text-center px-6 py-16">
    <h1 className="text-4xl md:text-5xl font-extrabold mb-5">Page not found</h1>
    <p className="text-gray-400 max-w-md mb-8">The page you're looking for isn't available. Explore our development services and project work instead.</p>
    <Link to="/" className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-7 py-3 rounded-full">Back to Home</Link>
  </main>
);

export default function App({ initialServicePath, InitialService } = {}) {
  const Flutter = initialServicePath === '/services/flutter-app-development' && InitialService ? InitialService : FlutterService;
  const Android = initialServicePath === '/services/android-app-development' && InitialService ? InitialService : AndroidService;
  const Web = initialServicePath === '/services/web-development' && InitialService ? InitialService : WebService;
  return (
    <Router>
      <SiteShell prerendered={Boolean(InitialService)}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<AllServices />} />
          <Route path="/services/flutter-app-development" element={<Flutter />} />
          <Route path="/services/android-app-development" element={<Android />} />
          <Route path="/services/web-development" element={<Web />} />
          <Route path="/portfolio" element={<AllProjects />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </SiteShell>
    </Router>
  );
}
