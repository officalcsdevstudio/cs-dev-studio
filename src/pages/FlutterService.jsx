import { Link } from 'react-router-dom';

const capabilities = [
  { title: 'Custom mobile apps', text: 'Plan customer-facing or internal business applications around real user workflows, forms, dashboards and navigation.' },
  { title: 'Cross-platform interfaces', text: 'Use Flutter and Dart to share a codebase across supported platforms. Android and iOS requirements, device features and release testing are scoped separately.' },
  { title: 'API and backend integration', text: 'Discuss REST APIs, authentication, cloud databases and data synchronization based on your existing systems and project needs.' },
];

const process = [
  ['Define the requirements', 'Identify users, supported platforms, core features, data sources and the problem the app needs to solve.'],
  ['Design and implement', 'Agree on navigation and screen flows, then build the selected features and integrations.'],
  ['Test and prepare for release', 'Review device compatibility, usability, error handling and the distribution requirements agreed for the project.'],
];

export default function FlutterService() {
  return (
    <main className="w-full px-6 md:px-12 lg:px-20 xl:px-32 py-12 md:py-16 relative z-10 min-h-[85vh]">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-gray-300">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link to="/" className="text-cyan-300 underline underline-offset-4">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link to="/services" className="text-cyan-300 underline underline-offset-4">Services</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Flutter App Development</li>
        </ol>
      </nav>
      <header className="max-w-3xl mb-12">
        <p className="text-cyan-300 font-semibold mb-4">Flutter · Dart · Mobile app development</p>
        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">Flutter App Development <span className="text-cyan-300">Services in India</span></h1>
        <p className="text-gray-300 text-lg leading-relaxed mb-7">CS Dev Studio develops custom Flutter mobile interfaces for business workflows and customer experiences. We help plan a shared codebase, responsive screens and the integrations your app needs, with platform-specific requirements agreed before development.</p>
        <div className="flex flex-wrap gap-4">
          <Link to="/#contact" state={{ enquiryService: 'Flutter App Development' }} className="inline-flex bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-full px-7 py-3 font-bold">Discuss Your Flutter App</Link>
          <Link to="/portfolio" className="inline-flex items-center border border-white/20 hover:border-cyan-300 rounded-full px-7 py-3 text-white font-semibold">View Project Work</Link>
        </div>
      </header>
      <section aria-labelledby="flutter-capabilities" className="mb-14">
        <h2 id="flutter-capabilities" className="text-3xl font-bold mb-6">What we can help build</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {capabilities.map(({ title, text }) => (
            <article key={title} className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h3 className="text-xl font-bold mb-3">{title}</h3>
              <p className="text-gray-300 leading-relaxed">{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section aria-labelledby="flutter-example" className="mb-14 max-w-4xl bg-white/5 border border-white/10 rounded-2xl p-7">
        <h2 id="flutter-example" className="text-3xl font-bold mb-4">Project example: Weather Alive 3D</h2>
        <p className="text-gray-300 leading-relaxed mb-5">Our portfolio includes a Flutter weather experience with a miniature 3D landscape, temperature and forecast screens, and an Android home-screen widget preview. The supplied screenshots illustrate the interface design; they do not verify live weather accuracy or animation playback.</p>
        <Link to="/portfolio" className="text-cyan-300 font-semibold underline underline-offset-4 hover:text-white">Explore Weather Alive 3D in our portfolio</Link>
      </section>
      <section aria-labelledby="flutter-process" className="mb-14 max-w-4xl">
        <h2 id="flutter-process" className="text-3xl font-bold mb-6">How a Flutter project starts</h2>
        <ol className="space-y-6">
          {process.map(([title, text], i) => (
            <li key={title} className="flex items-start gap-4">
              <span aria-hidden="true" className="text-cyan-300 font-bold text-xl">{i + 1}.</span>
              <div><h3 className="text-xl font-bold mb-2">{title}</h3><p className="text-gray-300 leading-relaxed">{text}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="flutter-questions" className="mb-14 max-w-4xl">
        <h2 id="flutter-questions" className="text-3xl font-bold mb-6">Common questions</h2>
        <div className="space-y-6">
          <div><h3 className="text-xl font-bold mb-2">Can Flutter support Android and iOS?</h3><p className="text-gray-300">Flutter supports both platforms. Actual device features, native integrations, testing and app-store requirements depend on the scope of your project.</p></div>
          <div><h3 className="text-xl font-bold mb-2">How much does a custom Flutter app cost?</h3><p className="text-gray-300">Cost depends on the number of screens, features, integrations, design requirements and supported platforms. Share your requirements to discuss an appropriate scope.</p></div>
          <div><h3 className="text-xl font-bold mb-2">Can an app connect to an existing backend?</h3><p className="text-gray-300">We can discuss integration with existing APIs and authentication systems, subject to their available documentation and access requirements.</p></div>
          <div><h3 className="text-xl font-bold mb-2">When should I choose Flutter instead of native Android?</h3><p className="text-gray-300">Flutter can suit projects that need a shared interface and codebase across platforms. For Android-specific hardware, background services or native APIs, compare our <Link to="/services/android-app-development" className="text-cyan-300 underline underline-offset-4">native Android development services</Link> before choosing a stack.</p></div>
          <div><h3 className="text-xl font-bold mb-2">What should be agreed before an app release?</h3><p className="text-gray-300">Discuss the target devices, signing and store accounts, testing responsibilities, source-code handover and any ongoing maintenance. iOS builds and App Store submission have additional tooling and account requirements; availability and responsibility are agreed for each project.</p></div>
        </div>
      </section>
      <section className="max-w-4xl">
        <h2 className="text-3xl font-bold mb-4">Tell us about your app idea</h2>
        <p className="text-gray-300 mb-6">Share your target users, required features and any existing software. We can discuss the next steps before committing to a development scope.</p>
        <Link to="/#contact" state={{ enquiryService: 'Flutter App Development' }} className="inline-flex bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-full px-7 py-3 font-bold">Contact CS Dev Studio</Link>
      </section>
    </main>
  );
}
