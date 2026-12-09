import { Suspense, useEffect, useState } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import RouteSEO from './RouteSEO';
import AnalyticsConsent from './AnalyticsConsent';

// On prerendered routes the initial HTML cannot know a visitor's consent.
// Render the consent controls only after hydration; the existing consent
// and production-host guards remain responsible for all measurement.
function DeferredConsent() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  return mounted ? <AnalyticsConsent /> : null;
}

export default function SiteShell({ children, prerendered = false }) {
  return (
    <div className="bg-slate-950 min-h-screen text-white font-sans selection:bg-cyan-500 selection:text-white overflow-x-hidden relative">
      <div aria-hidden="true" className="starfield-background fixed inset-0 z-0 pointer-events-none opacity-40" />
      <RouteSEO />
      <Navbar />
      <Suspense fallback={<div className="min-h-[65vh] [&+footer]:hidden [&~#analytics-privacy]:hidden" role="status" aria-label="Loading page" />}>
        {children}
      </Suspense>
      <Footer />
      {prerendered ? <DeferredConsent /> : <AnalyticsConsent />}
    </div>
  );
}
