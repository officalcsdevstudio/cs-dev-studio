import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const initialMessage = {
  isBot: true,
  text: 'Welcome to CS Dev Studio. Ask about our app and website services, or tell us what kind of project you have in mind.',
};

function getQuickAnswer(question) {
  const q = question.toLowerCase();
  if (/price|cost|charge|budget|quote|quotation|rate/.test(q)) {
    return 'Project costs depend on scope, integrations and design needs. Please share your requirements through our Contact form for a tailored discussion.';
  }
  if (/contact|email|mail|phone|whatsapp|hire|reach/.test(q)) {
    return 'You can contact CS Dev Studio using the form in the Contact section, or the email address shown there.';
  }
  if (/flutter|ios|cross.platform/.test(q)) {
    return 'Our services include Flutter app development and cross-platform mobile interfaces. Visit the Services page for more details.';
  }
  if (/android|kotlin|java|mobile|app/.test(q)) {
    return 'CS Dev Studio offers custom Android app development, including native Android technologies and Flutter. You can explore our Services page.';
  }
  if (/website|web|react|3d|three|design/.test(q)) {
    return 'We work on responsive business websites, web applications and interactive 3D web experiences. See the Services and Portfolio pages.';
  }
  if (/service|what do you do|work|skill|project|portfolio/.test(q)) {
    return 'We focus on Android apps, Flutter apps, websites, 3D web experiences and related integrations. Browse our Services and Portfolio pages.';
  }
  return 'I provide automated answers to common questions about CS Dev Studio. For a specific answer, please describe your project in the Contact form.';
}

export default function AIChatbot({ isOpen, onClose }) {
  const [messages, setMessages] = useState([initialMessage]);
  const [input, setInput] = useState('');
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [messages, isOpen]);

  const sendQuestion = (question) => {
    const text = question.trim();
    if (!text) return;
    setMessages((current) => [...current, { text, isBot: false }, { text: getQuickAnswer(text), isBot: true }]);
    setInput('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendQuestion(input);
  };

  if (!isOpen) return null;

  return (
    <div role="dialog" aria-labelledby="quick-help-heading" aria-modal="false" className="fixed bottom-4 right-4 w-[calc(100vw-2rem)] max-w-sm md:max-w-md bg-slate-900 border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col h-[500px] max-h-[85vh]">
      <div className="bg-cyan-600 p-4 flex justify-between items-center">
        <div>
          <h2 id="quick-help-heading" className="font-bold text-white">CS Dev Studio Quick Help</h2>
          <p className="text-xs text-slate-100">Automated FAQ responses · Not a live agent or AI chat</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close quick help" className="p-2 rounded-full hover:bg-white/10 text-white">
          <span aria-hidden="true" className="text-xl">×</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900/50" aria-live="polite">
        {messages.map((message, index) => (
          <div key={index} className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}>
            <p className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed ${message.isBot ? 'bg-slate-800 text-gray-200' : 'bg-cyan-500 text-slate-950 font-medium'}`}>
              {message.text}
            </p>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <div className="px-4 py-2 flex gap-3 border-t border-white/10 text-sm">
        <Link to="/services" onClick={onClose} className="text-cyan-300 hover:underline">Services</Link>
        <Link to="/portfolio" onClick={onClose} className="text-cyan-300 hover:underline">Projects</Link>
        <Link to="/#contact" onClick={onClose} className="text-cyan-300 hover:underline">Contact</Link>
      </div>
      <form onSubmit={handleSubmit} className="p-4 bg-slate-950 border-t border-white/10 flex gap-2">
        <label htmlFor="quick-help-input" className="sr-only">Ask a quick question</label>
        <input
          id="quick-help-input"
          ref={inputRef}
          type="text"
          maxLength={500}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask about our services..."
          className="min-w-0 flex-1 bg-slate-800 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
        />
        <button type="submit" disabled={!input.trim()} className="bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-700 disabled:text-gray-400 text-slate-950 px-4 py-2 rounded-xl font-bold">
          Send
        </button>
      </form>
    </div>
  );
}
