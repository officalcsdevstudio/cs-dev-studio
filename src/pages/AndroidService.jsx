import { Link } from 'react-router-dom';

const capabilities = [
  { title: 'Custom mobile apps', text: 'Plan customer-facing or internal Android applications around real workflows, including records, forms, billing interfaces and dashboards.' },
  { title: 'Native Android interfaces', text: 'Use native Android development tools for platform-specific navigation, device features and responsive layouts. Android versions and device compatibility are agreed during scoping.' },
  { title: 'API and backend integration', text: 'Discuss REST APIs, authentication, cloud databases and data synchronization based on your existing systems and project needs.' },
];

const process = [
  ['Define the requirements', 'Identify users, supported platforms, core features, data sources and the problem the app needs to solve.'],
  ['Design and implement', 'Agree on navigation and screen flows, then build the selected features and integrations.'],
  ['Test and prepare for release', 'Review device compatibility, usability, error handling and the distribution requirements agreed for the project.'],
];

export default function AndroidService() {
  return (
    <main className="w-full px-6 md:px-12 lg:px-20 xl:px-32 py-12 md:py-16 relative z-10 min-h-[85vh]">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-gray-300">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link to="/" className="text-cyan-300 underline underline-offset-4">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link to="/services" className="text-cyan-300 underline underline-offset-4">Services</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Custom Android App Development</li>
        </ol>
      </nav>
      <header className="max-w-3xl mb-12">
        <p className="text-cyan-300 font-semibold mb-4">Kotlin · Java · Native Android development</p>
        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">Custom Android App Development <span className="text-cyan-300">Services in India</span></h1>
        <p className="text-gray-300 text-lg leading-relaxed mb-7">CS Dev Studio plans and develops native Android applications for business workflows and customer experiences. We help define device requirements, screen flows, data handling and integrations before implementation using Kotlin, Java and Android development tools.</p>
        <div className="flex flex-wrap gap-4">
          <Link to="/#contact" state={{ enquiryService: 'Android App Development' }} className="inline-flex bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-full px-7 py-3 font-bold">Discuss Your Android App</Link>
          <Link to="/portfolio" className="inline-flex items-center border border-white/20 hover:border-cyan-300 rounded-full px-7 py-3 text-white font-semibold">View Project Work</Link>
        </div>
      </header>
      <section aria-labelledby="android-capabilities" className="mb-14">
        <h2 id="android-capabilities" className="text-3xl font-bold mb-6">What we can help build</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {capabilities.map(({ title, text }) => (
            <article key={title} className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h3 className="text-xl font-bold mb-3">{title}</h3>
              <p className="text-gray-300 leading-relaxed">{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section aria-labelledby="android-example" className="mb-14 max-w-4xl bg-white/5 border border-white/10 rounded-2xl p-7">
        <h2 id="android-example" className="text-3xl font-bold mb-4">Project example: Dairy Seva</h2>
        <p className="text-gray-300 leading-relaxed mb-5">Our portfolio includes Dairy Seva, an Android app concept for dairy delivery records and billing. The supplied screenshots illustrate customer entries, morning and evening delivery selection, billing states and itemized invoices. Sample data and payment guidance do not establish live payment processing or business outcomes.</p>
        <Link to="/portfolio" className="text-cyan-300 font-semibold underline underline-offset-4 hover:text-white">Explore Dairy Seva in our portfolio</Link>
      </section>
      <section aria-labelledby="android-process" className="mb-14 max-w-4xl">
        <h2 id="android-process" className="text-3xl font-bold mb-6">How an Android project starts</h2>
        <ol className="space-y-6">
          {process.map(([title, text], i) => (
            <li key={title} className="flex items-start gap-4">
              <span aria-hidden="true" className="text-cyan-300 font-bold text-xl">{i + 1}.</span>
              <div><h3 className="text-xl font-bold mb-2">{title}</h3><p className="text-gray-300 leading-relaxed">{text}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="android-questions" className="mb-14 max-w-4xl">
        <h2 id="android-questions" className="text-3xl font-bold mb-6">Common questions</h2>
        <div className="space-y-6">
          <div><h3 className="text-xl font-bold mb-2">When is native Android development a good fit?</h3><p className="text-gray-300">Native Android development can be appropriate when Android-specific APIs, device integration or platform behavior are central to the project. If a shared Android and iOS codebase is a priority, we can discuss Flutter as an alternative.</p></div>
          <div><h3 className="text-xl font-bold mb-2">How much does a custom Android app cost?</h3><p className="text-gray-300">Cost depends on the number of screens, features, integrations, design requirements and supported Android devices. Share your requirements to discuss an appropriate scope.</p></div>
          <div><h3 className="text-xl font-bold mb-2">Can an app connect to an existing backend?</h3><p className="text-gray-300">We can discuss integration with existing APIs and authentication systems, subject to their available documentation and access requirements.</p></div>
          <div><h3 className="text-xl font-bold mb-2">What kinds of business workflows can an Android app support?</h3><p className="text-gray-300">Examples to discuss include customer records, delivery logs, inventory forms and internal dashboards. Offline data, notifications, device access and synchronization depend on the workflow, Android permissions and agreed requirements.</p></div>
          <div><h3 className="text-xl font-bold mb-2">What about Android app updates and handover?</h3><p className="text-gray-300">Define supported Android versions, release testing, signing responsibilities, source-code deliverables and any maintenance arrangement before development. Existing apps require appropriate access and authorization to review or modify.</p></div>
        </div>
      </section>
      <section className="mb-14 max-w-4xl">
        <h2 className="text-3xl font-bold mb-4">Need a shared cross-platform codebase?</h2>
        <Link to="/services/flutter-app-development" className="text-cyan-300 font-semibold underline underline-offset-4 hover:text-white">Explore Flutter app development</Link>
      </section>
      <section className="max-w-4xl">
        <h2 className="text-3xl font-bold mb-4">Tell us about your app idea</h2>
        <p className="text-gray-300 mb-6">Share your target users, required features and any existing software. We can discuss the next steps before committing to a development scope.</p>
        <Link to="/#contact" state={{ enquiryService: 'Android App Development' }} className="inline-flex bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-full px-7 py-3 font-bold">Contact CS Dev Studio</Link>
      </section>
    </main>
  );
}
