import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { analytics } from '../lib/analytics';

export default function AnalyticsConsent() {
  const { pathname, search, hash } = useLocation();
  const [choice, setChoice] = useState(() => analytics?.choice());
  useEffect(() => {
    if (!analytics?.available || choice !== 'accepted') return;
    analytics.accept(pathname);
  }, [pathname, search, hash, choice]);
  if (!analytics?.available) return null;
  const accept = () => { setChoice('accepted'); };
  const decline = () => { analytics.decline(); setChoice('declined'); };
  return (
    <section id="analytics-privacy" aria-label="Analytics privacy preferences" className="relative z-10 border-t border-white/10 px-6 py-5 text-sm text-gray-300 bg-slate-950">
      <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-xl">
          <h2 className="font-semibold text-white mb-1">Analytics privacy preferences</h2>
          <p>Optional Google Analytics helps us understand page visits, device and traffic information, contact-link clicks, and accepted enquiry submissions. If you allow it, Google Analytics uses cookies and receives measurement data. We do not pass form contents, contact-link destinations or message contents to Analytics. Declining disables future tracking and attempts to remove this site's Analytics cookies. You can change your choice here at any time.</p>
          <div className="flex flex-wrap gap-4 mt-2">
            <Link to="/privacy" className="text-cyan-300 underline underline-offset-4">Website privacy policy</Link>
            <a className="text-cyan-300 underline underline-offset-4" href="https://policies.google.com/privacy" rel="noopener noreferrer" target="_blank">Google privacy policy</a>
          </div>
          <p role="status" className="mt-2">{choice === 'accepted' ? 'Analytics allowed' : choice === 'declined' ? 'Analytics declined' : 'Analytics is off until you allow it'}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={accept} className="border border-white/30 rounded-lg px-4 py-2 text-white font-semibold">Allow analytics</button>
          <button type="button" onClick={decline} className="border border-white/30 rounded-lg px-4 py-2 text-white font-semibold">Decline analytics</button>
        </div>
      </div>
    </section>
  );
}
