import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
// The FAQ widget is only needed after a visitor opens Quick Help.
const AIChatbot = lazy(() => import('./AIChatbot'));

export default function Navbar() {
  const location = useLocation();
  const [interactive, setInteractive] = useState(false);
  useEffect(() => { setInteractive(true); }, []);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const desktopHelpRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const closeHelp = useCallback(() => {
    setIsChatOpen(false);
    const desktop = desktopHelpRef.current;
    const target = desktop?.getClientRects().length ? desktop : mobileMenuRef.current;
    target?.focus();
  }, []);

  useEffect(() => {
    if (location.pathname !== '/' || !location.hash) return;
    const id = location.hash === '#contact' && location.state?.enquiryService && window.matchMedia('(max-width: 767px)').matches
      ? 'contact-form'
      : decodeURIComponent(location.hash.slice(1));
    const scrollToTarget = () => {
      const target = document.getElementById(id);
      if (!target) return false;
      target.scrollIntoView({ behavior: 'smooth' });
      return true;
    };
    if (scrollToTarget()) return;
    // The homepage is code-split, so its Contact section might render later.
    const observer = new MutationObserver(() => {
      if (scrollToTarget()) observer.disconnect();
    });
    observer.observe(document.getElementById('root'), { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [location.pathname, location.hash, location.key, location.state]);

  const handleHomeClick = (event) => {
    setIsMobileMenuOpen(false);
    if (location.pathname === '/' && !location.hash) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleContactClick = (event) => {
    setIsMobileMenuOpen(false);
    if (location.pathname === '/' && location.hash === '#contact') {
      event.preventDefault();
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openHelp = () => {
    setIsMobileMenuOpen(false);
    setIsChatOpen(true);
  };

  const links = [
    { to: '/', label: 'Home', onClick: handleHomeClick },
    { to: '/services', label: 'Services', onClick: () => setIsMobileMenuOpen(false) },
    { to: '/portfolio', label: 'Portfolio', onClick: () => setIsMobileMenuOpen(false) },
    { to: '/#contact', label: 'Contact Us', onClick: handleContactClick },
  ];

  return (
    <>
      <nav data-interactive={interactive ? "true" : "false"} aria-label="Primary navigation" className="flex justify-between items-center w-full px-6 md:px-12 lg:px-20 xl:px-32 py-6 relative z-50">
        <Link to="/" onClick={handleHomeClick} className="text-xl sm:text-2xl font-bold tracking-wider text-white z-50">
          <span className="text-cyan-400">CS</span> Dev Studio
        </Link>

        <div className="hidden md:flex gap-6 lg:gap-10 text-gray-300 font-medium items-center">
          {links.map((link) => (
            <Link key={link.label} to={link.to} onClick={link.onClick} className="hover:text-cyan-400 transition-colors">
              {link.label}
            </Link>
          ))}
        </div>

        <button type="button" disabled={!interactive} ref={desktopHelpRef} aria-haspopup="dialog" aria-expanded={isChatOpen} onClick={openHelp} className="hidden md:flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-900 px-5 py-2.5 rounded-full font-bold transition-all">
          <span aria-hidden="true">✦</span> Quick Help
        </button>

        <button
          type="button"
          ref={mobileMenuRef}
          disabled={!interactive}
          aria-controls="mobile-primary-nav"
          aria-expanded={isMobileMenuOpen}
          aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden text-gray-300 hover:text-cyan-400 z-50 transition-colors"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          <svg aria-hidden="true" className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={isMobileMenuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16m-7 6h7'} />
          </svg>
        </button>

        {isMobileMenuOpen && (
          <div id="mobile-primary-nav" className="absolute top-full left-0 w-full bg-[#070913]/95 backdrop-blur-xl border-b border-white/10 p-6 flex flex-col gap-6 md:hidden shadow-2xl z-40">
            {links.map((link) => (
              <Link key={link.label} to={link.to} onClick={link.onClick} className="text-left text-xl text-gray-300 hover:text-cyan-400 font-semibold">
                {link.label}
              </Link>
            ))}
            <button type="button" aria-haspopup="dialog" onClick={openHelp} className="bg-cyan-500 text-slate-900 px-6 py-3.5 rounded-xl font-bold hover:bg-cyan-400">
              Quick Help
            </button>
          </div>
        )}
      </nav>
      {isChatOpen && (
        <Suspense fallback={null}>
          <AIChatbot isOpen={isChatOpen} onClose={closeHelp} />
        </Suspense>
      )}
    </>
  );
}
