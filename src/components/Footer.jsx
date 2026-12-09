import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 py-8 mt-12 relative z-10">
      <div className="w-full px-6 md:px-12 lg:px-20 xl:px-32 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-gray-400 text-sm">© 2026 CS Dev Studio. All rights reserved.</p>
        <nav aria-label="Legal" className="flex flex-wrap justify-center gap-x-5 gap-y-2">
          <Link to="/privacy" className="text-cyan-300 text-sm underline underline-offset-4 hover:text-white">Privacy Policy &amp; Analytics Choices</Link>
          <Link to="/terms" className="text-cyan-300 text-sm underline underline-offset-4 hover:text-white">Terms of Service</Link>
        </nav>
      </div>
    </footer>
  );
}
