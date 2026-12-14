import { Link } from 'react-router-dom';

const capabilities = [
  { title: 'Business websites', text: 'Plan service websites, landing pages and product showcases with clear navigation, accessible content and customer enquiry flows.' },
  { title: 'Web applications', text: 'Build responsive web interfaces for forms, dashboards and business workflows. Authentication, APIs and database integrations are scoped to the needs of the project.' },
  { title: 'Interactive 3D experiences', text: 'Explore interactive 3D product views or visual demonstrations when they serve a clear purpose. We consider loading cost, usability and alternatives for mobile devices.' },
];

const process = [
  ['Define the requirements', 'Identify your audience, business goals, site content, key pages and any integration requirements.'],
  ['Design and implement', 'Agree on page structure, responsive layouts and content, then build the selected features and integrations.'],
  ['Test and prepare for release', 'Review desktop and mobile layouts, navigation, accessibility, performance and deployment requirements before release.'],
];

export default function WebService() {
  return (
    <main className="w-full px-6 md:px-12 lg:px-20 xl:px-32 py-12 md:py-16 relative z-10 min-h-[85vh]">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-gray-300">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link to="/" className="text-cyan-300 underline underline-offset-4">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link to="/services" className="text-cyan-300 underline underline-offset-4">Services</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Website Development</li>
        </ol>
      </nav>
      <header className="max-w-3xl mb-12">
        <p className="text-cyan-300 font-semibold mb-4">React · JavaScript · Responsive web development</p>
        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">Business Website Development <span className="text-cyan-300">Services in India</span></h1>
        <p className="text-gray-300 text-lg leading-relaxed mb-7">CS Dev Studio builds responsive business websites and web applications for customers in India. We help plan the content, navigation, customer enquiries and integrations around your business goals, using React and modern web development tools.</p>
        <div className="flex flex-wrap gap-4">
          <Link to="/#contact" state={{ enquiryService: 'Web Development' }} className="inline-flex bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-full px-7 py-3 font-bold">Discuss Your Website</Link>
          <Link to="/portfolio" className="inline-flex items-center border border-white/20 hover:border-cyan-300 rounded-full px-7 py-3 text-white font-semibold">View Project Work</Link>
        </div>
      </header>
      <section aria-labelledby="web-capabilities" className="mb-14">
        <h2 id="web-capabilities" className="text-3xl font-bold mb-6">What we can help build</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {capabilities.map(({ title, text }) => (
            <article key={title} className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h3 className="text-xl font-bold mb-3">{title}</h3>
              <p className="text-gray-300 leading-relaxed">{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section aria-labelledby="web-example" className="mb-14 max-w-4xl bg-white/5 border border-white/10 rounded-2xl p-7">
        <h2 id="web-example" className="text-3xl font-bold mb-4">Project example: AT Solar website</h2>
        <p className="text-gray-300 leading-relaxed mb-5">Our portfolio includes AT Solar website previews showing a mobile storefront, product categories, a solar system calculator interface and navigation. The supplied screenshots document the design and customer browsing experience; they do not verify live inventory, checkout functionality or sales outcomes.</p>
        <Link to="/portfolio" className="text-cyan-300 font-semibold underline underline-offset-4 hover:text-white">Explore AT Solar in our portfolio</Link>
      </section>
      <section aria-labelledby="web-process" className="mb-14 max-w-4xl">
        <h2 id="web-process" className="text-3xl font-bold mb-6">How a website project starts</h2>
        <ol className="space-y-6">
          {process.map(([title, text], i) => (
            <li key={title} className="flex items-start gap-4">
              <span aria-hidden="true" className="text-cyan-300 font-bold text-xl">{i + 1}.</span>
              <div><h3 className="text-xl font-bold mb-2">{title}</h3><p className="text-gray-300 leading-relaxed">{text}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="web-questions" className="mb-14 max-w-4xl">
        <h2 id="web-questions" className="text-3xl font-bold mb-6">Common questions</h2>
        <div className="space-y-6">
          <div><h3 className="text-xl font-bold mb-2">Will the website work on mobile devices?</h3><p className="text-gray-300">Responsive layouts are designed for phones, tablets and desktop screens. Device and browser testing requirements are agreed during project planning.</p></div>
          <div><h3 className="text-xl font-bold mb-2">How much does a business website cost?</h3><p className="text-gray-300">Cost depends on page count, content, custom functionality, integrations and design requirements. Share your scope to discuss an appropriate approach.</p></div>
          <div><h3 className="text-xl font-bold mb-2">Can you help with technical SEO and performance?</h3><p className="text-gray-300">We can plan page-specific metadata, crawlable navigation, sitemap coverage and performance checks. Search rankings and traffic depend on many factors and cannot be guaranteed.</p></div>
          <div><h3 className="text-xl font-bold mb-2">What do I need to prepare for a business website?</h3><p className="text-gray-300">Bring your business details, service descriptions, brand assets and examples of the pages you need. We can discuss a site structure, enquiry form, mobile layouts and any existing domain or hosting setup before estimating the work.</p></div>
          <div><h3 className="text-xl font-bold mb-2">Who manages hosting, updates and website handover?</h3><p className="text-gray-300">Agree on domain ownership, hosting access, deployment, source-code deliverables and maintenance responsibilities before the project starts. Ongoing updates or support can be discussed as a separate scope; they are not automatically included.</p></div>
        </div>
      </section>
      <section className="max-w-4xl">
        <h2 className="text-3xl font-bold mb-4">Tell us about your website project</h2>
        <p className="text-gray-300 mb-6">Share your business goals, required pages, design preferences and any existing website. We can discuss a suitable development scope and deployment approach.</p>
        <Link to="/#contact" state={{ enquiryService: 'Web Development' }} className="inline-flex bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-full px-7 py-3 font-bold">Contact CS Dev Studio</Link>
      </section>
    </main>
  );
}
