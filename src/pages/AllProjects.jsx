import { Link } from 'react-router-dom';

const projects = [
  {
    title: 'Dairy Seva',
    serviceHref: '/services/android-app-development',
    serviceLabel: 'Custom Android app development',
    category: 'Android App Project',
    summary: 'Dairy Seva is a dairy delivery and billing app concept. The supplied app screens show per-customer milk delivery entries, bill status, itemized invoices and UPI payment guidance.',
    focus: 'Morning/evening milk delivery records, customer balances and bill preparation.',
    tech: ['Kotlin', 'Firebase', 'Android SDK', 'MVVM'],
    screenWalkthrough: [
      { name: 'App introduction', detail: 'Dairy Seva branding and a bilingual splash screen.' },
      { name: 'Daily deliveries', detail: 'Daily milk total, cow/buffalo/goat breakdown, customer entries and morning/evening selection.' },
      { name: 'Billing overview', detail: 'Billing-period summary with sent, pending and overdue bill states.' },
      { name: 'Itemized bill', detail: 'Milk quantity and rate lines, charges, discount, total due and UPI payment instructions.' },
    ],
    evidenceNote: 'Screens use sample data and a placeholder payment ID; no live payment or business outcome is implied.',
    gradient: 'from-blue-600 to-cyan-500',
  },
  {
    title: 'Weather Alive 3D',
    serviceHref: '/services/flutter-app-development',
    serviceLabel: 'Flutter app development services',
    category: '3D Weather App & Home Widget',
    summary: 'Owner-supplied screens show a branded weather experience, a miniature 3D landscape with temperature and a three-day forecast, and a weather widget placed on an Android home screen.',
    focus: '3D weather scene design, city temperature display, forecast cards and home-screen widget layout.',
    tech: ['Flutter', 'Dart', 'Blender 3D', 'REST APIs'],
    screenWalkthrough: [
      { name: 'Brand introduction', detail: 'Weather Alive 3D splash screen with the tagline “Live Weather. Living World.”' },
      { name: 'Daytime weather scene', detail: 'Fatehabad temperature display, clouds, sun, tree, sheep and three daily forecast cards in a 3D landscape.' },
      { name: 'Home-screen widget', detail: 'Android home screen showing the compact weather scene, moon/stars, temperature and a three-day forecast.' },
    ],
    evidenceNote: 'Three screenshots document appearance only; they do not independently verify weather data accuracy, animation playback or storm/snow support. Original images are displayed in the gallery below.',
    gradient: 'from-purple-600 to-indigo-500',
  },
  {
    title: 'AT Solar',
    serviceHref: '/services/web-development',
    serviceLabel: 'Business website development',
    category: 'Mobile App & Website Project',
    summary: 'The owner-supplied AT Solar app screens show sign-in, a visual solar-energy dashboard, energy reporting, a device list and account/support settings. Two supplied website captures also document a mobile storefront homepage and its navigation menu.',
    focus: 'Mobile solar-energy dashboard and reports, plus responsive storefront presentation and shopping/navigation flow.',
    tech: ['Mobile App', 'Solar Energy UI', 'E-commerce Website', 'Responsive Navigation'],
    screenWalkthrough: [
      { name: 'Sign-in', detail: 'AT Solar branded login with email/phone and password fields.' },
      { name: '3D energy dashboard', detail: 'Solar-roof house visual with PV, grid, house load, storage and daily energy tiles.' },
      { name: 'Energy report', detail: 'Day/Month/Year/Total navigation and energy/revenue summary tiles.' },
      { name: 'Device management', detail: 'Device browsing/search page with an empty-state message in the supplied capture.' },
      { name: 'Profile and support', detail: 'Account, language, AI Assistant, WhatsApp Support and other menu entries.' },
      { name: 'Website storefront', detail: 'Mobile homepage with brand hero, solar inverter and battery categories, system-size calculator, featured product prices and consultation section.' },
      { name: 'Website navigation', detail: 'Slide-out mobile menu with Home, Combo Deals, Products, Contact Us, WhatsApp and account links.' },
    ],
    evidenceNote: 'Device number and email are redacted in these gallery copies. The displayed 0 W and 0.00 kWh are screenshot values, not proof of live generation or telemetry. The separate website images document appearance only; they do not verify product availability, customer ratings, purchases, or checkout completion.',
    gradient: 'from-amber-500 to-orange-500',
  },
];

const dairySevaScreens = [
  {
    title: 'Splash screen',
    image: '/projects/dairy-seva/splash.webp',
    alt: 'Dairy Seva introductory splash screen with bilingual branding and a dairy illustration',
    description: 'Branded introduction',
  },
  {
    title: 'Daily deliveries',
    image: '/projects/dairy-seva/dashboard.webp',
    alt: 'Dairy Seva sample daily milk delivery dashboard showing quantities and customer entries',
    description: 'Milk totals and morning/evening records',
  },
  {
    title: 'Billing overview',
    image: '/projects/dairy-seva/billing.webp',
    alt: 'Dairy Seva sample billing list with sent, pending and overdue bill indicators',
    description: 'Period summary and billing states',
  },
  {
    title: 'Itemized invoice',
    image: '/projects/dairy-seva/invoice.webp',
    alt: 'Dairy Seva sample invoice listing milk, charges, discount, total due and UPI instructions',
    description: 'Bill breakdown and UPI guidance',
  },
];

const weatherAliveScreens = [
  {
    title: 'Splash screen',
    image: '/projects/weather-alive-3d/splash.webp',
    alt: 'Weather Alive 3D splash screen with sunny sky, landscape and app branding',
    description: 'Branded app introduction',
  },
  {
    title: 'Daytime 3D weather',
    image: '/projects/weather-alive-3d/daytime.webp',
    alt: 'Weather Alive 3D daytime weather scene for Fatehabad with tree, sheep, sun and three-day forecast',
    description: '3D landscape and temperature forecast',
  },
  {
    title: 'Android home widget',
    image: '/projects/weather-alive-3d/night-widget.webp',
    alt: 'Weather Alive 3D weather widget placed on Android home screen with a night sky, temperature and forecast',
    description: 'Home-screen weather widget',
  },
];

const atSolarScreens = [
  {
    title: 'App sign-in',
    image: '/projects/at-solar/login.webp',
    alt: 'AT Solar mobile login screen with email or phone number and password fields',
    description: 'Branded sign-in flow',
  },
  {
    title: '3D solar dashboard',
    image: '/projects/at-solar/dashboard.webp',
    alt: 'AT Solar energy dashboard showing a solar roof illustration, PV, house load, grid, battery storage and sample zero readings with the device ID hidden',
    description: 'PV, grid, load and storage overview',
  },
  {
    title: 'Energy report',
    image: '/projects/at-solar/energy-report.webp',
    alt: 'AT Solar energy report screen with day, month, year, total and zero-value energy and revenue tiles',
    description: 'Period views and energy totals',
  },
  {
    title: 'Devices',
    image: '/projects/at-solar/devices.webp',
    alt: 'AT Solar device list screen showing a search bar and no-data state',
    description: 'Searchable device page',
  },
  {
    title: 'Account and support',
    image: '/projects/at-solar/profile.webp',
    alt: 'AT Solar profile screen with the email hidden and account, message, assistant and WhatsApp support options',
    description: 'Account and support navigation',
  },
];

const atSolarWebsiteScreens = [
  {
    title: 'Mobile storefront homepage',
    image: '/projects/at-solar-website/homepage.webp',
    alt: 'AT Solar mobile website home page showing product categories, solar setup calculator, inverter products and consultation section',
    description: 'Hero, products, setup calculator and consultation',
  },
  {
    title: 'Mobile navigation menu',
    image: '/projects/at-solar-website/mobile-menu.webp',
    alt: 'AT Solar website mobile slide-out menu with Home, Combo Deals, Products, Contact Us, support and account links',
    description: 'Responsive menu, support and account links',
  },
];

export default function AllProjects({ initialVisible = false }) {
  return (
    <main className={`w-full px-6 md:px-12 lg:px-20 xl:px-32 py-16 relative z-10 min-h-[85vh]${initialVisible ? "" : " page-entry"}`}>
      <header className="mb-12 max-w-3xl">
        <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
          App & Website <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">Project Work</span>
        </h1>
        <p className="text-gray-300 text-lg leading-relaxed">
          Explore selected project overviews in Android app development, Flutter interfaces and responsive website design. For a new project, compare our <Link to="/services" className="text-cyan-300 underline underline-offset-4 hover:text-white">app and web development services</Link>.
        </p>
        <p className="text-gray-400 text-sm mt-3">
          Dairy Seva screenshots use sample data. Weather Alive 3D has three owner-supplied previews. AT Solar has five owner-supplied app previews with identifying information hidden, plus two mobile website captures.
        </p>
      </header>

      <section aria-label="Selected projects" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {projects.map((project) => (
          <article key={project.title} className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-cyan-400 transition-all duration-300 flex flex-col">
            <div className={`min-h-48 w-full bg-gradient-to-br ${project.gradient} flex flex-col justify-center items-center relative p-6`}>
              <span className="text-xs font-bold tracking-wide bg-slate-950/60 px-4 py-1.5 rounded-full mb-3 uppercase text-cyan-200 border border-white/10">{project.category}</span>
              <h2 className="text-3xl font-extrabold text-white text-center">{project.title}</h2>
            </div>
            <div className="p-6 flex-1 flex flex-col gap-5">
              <p className="text-gray-300 text-sm leading-relaxed">{project.summary}</p>
              <p className="text-gray-400 text-sm"><span className="text-white font-semibold">Project focus: </span>{project.focus}</p>
              {project.screenWalkthrough && (
                <div className="border-t border-white/10 pt-4">
                  <h3 className="text-sm font-bold text-cyan-200 mb-3">Screens documented</h3>
                  <ul className="space-y-2 text-sm text-gray-300">
                    {project.screenWalkthrough.map((screen) => (
                      <li key={screen.name}>
                        <span className="font-semibold text-white">{screen.name}: </span>{screen.detail}
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-gray-400 mt-3">{project.evidenceNote}</p>
                </div>
              )}
              <Link to={project.serviceHref} className="text-cyan-300 text-sm font-semibold underline underline-offset-4 hover:text-white">{project.serviceLabel}</Link>
              <div className="flex flex-wrap gap-2 mt-auto" aria-label="Technologies">
                {project.tech.map((tech) => <span key={tech} className="text-xs font-semibold text-cyan-200 bg-cyan-500/10 px-3 py-1.5 rounded-full border border-cyan-500/20">{tech}</span>)}
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-14" aria-labelledby="dairy-seva-gallery-title">
        <div className="max-w-3xl mb-7">
          <h2 id="dairy-seva-gallery-title" className="text-3xl font-bold text-white mb-3">Dairy Seva — App Screens</h2>
          <p className="text-gray-300">Four screens from the project: introduction, milk delivery dashboard, customer billing and an itemized invoice. Tap a screenshot to open its image.</p>
          <p className="text-gray-400 text-sm mt-2">Illustrative sample data; amounts, names and UPI ID shown here are not evidence of live customer transactions or completed payments.</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {dairySevaScreens.map((screen) => (
            <figure key={screen.image} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden flex flex-col">
              <a href={screen.image} target="_blank" rel="noopener noreferrer" className="flex-1 p-3 sm:p-4 bg-slate-950/30 flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400">
                <img src={screen.image} alt={screen.alt} width="220" height="476" loading="lazy" decoding="async" className="w-full max-w-[220px] h-auto object-contain rounded-md" />
              </a>
              <figcaption className="p-3 sm:p-4 border-t border-white/10">
                <h3 className="font-semibold text-white text-sm sm:text-base">{screen.title}</h3>
                <p className="text-gray-400 text-xs sm:text-sm mt-1">{screen.description}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mt-14" aria-labelledby="weather-alive-gallery-title">
        <div className="max-w-3xl mb-7">
          <h2 id="weather-alive-gallery-title" className="text-3xl font-bold text-white mb-3">Weather Alive 3D — App &amp; Widget Screens</h2>
          <p className="text-gray-300">Three owner-supplied previews: app introduction, daytime 3D weather scene, and Android home-screen widget. Tap a screenshot to open its image.</p>
          <p className="text-gray-400 text-sm mt-2">Static screenshots illustrate visual design; live weather accuracy, animation behavior, and additional weather conditions are not independently verified here.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {weatherAliveScreens.map((screen) => (
            <figure key={screen.image} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden flex flex-col">
              <a href={screen.image} target="_blank" rel="noopener noreferrer" className="flex-1 p-3 sm:p-4 bg-slate-950/30 flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400">
                <img src={screen.image} alt={screen.alt} width="220" height="490" loading="lazy" decoding="async" className="w-full max-w-[220px] h-auto object-contain rounded-md" />
              </a>
              <figcaption className="p-3 sm:p-4 border-t border-white/10">
                <h3 className="font-semibold text-white text-sm sm:text-base">{screen.title}</h3>
                <p className="text-gray-400 text-xs sm:text-sm mt-1">{screen.description}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mt-14" aria-labelledby="at-solar-gallery-title">
        <div className="max-w-3xl mb-7">
          <h2 id="at-solar-gallery-title" className="text-3xl font-bold text-white mb-3">AT Solar — Mobile App Screens</h2>
          <p className="text-gray-300">Five supplied app screenshots: sign-in, 3D solar dashboard, energy report, devices and account settings. Tap a screenshot to open the image.</p>
          <p className="text-gray-400 text-sm mt-2">Device ID and account email are hidden for privacy. Dashboard and report screenshots show zero readings; these are not evidence of live solar output. The website gallery is shown below.</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
          {atSolarScreens.map((screen) => (
            <figure key={screen.image} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden flex flex-col">
              <a href={screen.image} target="_blank" rel="noopener noreferrer" className="flex-1 p-3 sm:p-4 bg-slate-950/30 flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400">
                <img src={screen.image} alt={screen.alt} width="220" height="490" loading="lazy" decoding="async" className="w-full max-w-[220px] h-auto object-contain rounded-md" />
              </a>
              <figcaption className="p-3 sm:p-4 border-t border-white/10">
                <h3 className="font-semibold text-white text-sm sm:text-base">{screen.title}</h3>
                <p className="text-gray-400 text-xs sm:text-sm mt-1">{screen.description}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mt-14" aria-labelledby="at-solar-website-gallery-title">
        <div className="max-w-3xl mb-7">
          <h2 id="at-solar-website-gallery-title" className="text-3xl font-bold text-white mb-3">AT Solar — Website Screens</h2>
          <p className="text-gray-300">Two owner-supplied mobile website views: the complete storefront homepage and the slide-out navigation menu. Tap a screenshot to open its image.</p>
          <p className="text-gray-400 text-sm mt-2">The homepage capture shows solar product categories, a setup-size calculator, product listings and consultation prompts. Visible prices and review claims are screenshot content, not independently verified live information.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 max-w-4xl">
          {atSolarWebsiteScreens.map((screen) => (
            <figure key={screen.image} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden flex flex-col">
              <a href={screen.image} target="_blank" rel="noopener noreferrer" className="flex-1 p-3 sm:p-4 bg-slate-950/30 flex items-start justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400">
                <img src={screen.image} alt={screen.alt} width="280" height="1100" loading="lazy" decoding="async" className="w-full max-w-[280px] h-auto object-contain rounded-md" />
              </a>
              <figcaption className="p-3 sm:p-4 border-t border-white/10">
                <h3 className="font-semibold text-white text-sm sm:text-base">{screen.title}</h3>
                <p className="text-gray-400 text-xs sm:text-sm mt-1">{screen.description}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mt-16 max-w-4xl bg-white/5 border border-white/10 rounded-2xl p-7" aria-labelledby="studio-case-study">
        <p className="text-cyan-300 font-semibold mb-3">Independent developer portfolio · Own website</p>
        <h2 id="studio-case-study" className="text-3xl font-bold mb-5">Case study: Building a responsive 3D website</h2>
        <p className="text-gray-300 leading-relaxed mb-6">CS Dev Studio is our own website development project. The challenge was to keep an interactive 3D Robot experience while making service information accessible on mobile devices and available to search crawlers without waiting for JavaScript.</p>
        <h3 className="text-xl font-bold mb-3">Development approach</h3>
        <p className="text-gray-300 leading-relaxed mb-6">We used React, build-time prerendering, lazy-loaded 3D assets, a dedicated rendering Worker on supported browsers and an adaptive frame budget. We preserved the original Robot model and animation and tested mobile scrolling, zoom and navigation cleanup.</p>
        <h3 className="text-xl font-bold mb-4">Measured results — 10 December 2026</h3>
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
          <div className="bg-slate-950/30 border border-white/10 rounded-xl p-4"><dt className="text-gray-300 text-sm">HDR network transfer</dt><dd className="text-2xl font-bold text-cyan-300 mt-2">74% lower</dd><dd className="text-gray-400 text-sm mt-2">Measured production transfer, approximately 1,221 KB to 317 KB.</dd></div>
          <div className="bg-slate-950/30 border border-white/10 rounded-xl p-4"><dt className="text-gray-300 text-sm">Idle rendering workload</dt><dd className="text-2xl font-bold text-cyan-300 mt-2">~50% fewer draws</dd><dd className="text-gray-400 text-sm mt-2">Physical Android test; touch interaction retained approximately 60 FPS.</dd></div>
          <div className="bg-slate-950/30 border border-white/10 rounded-xl p-4"><dt className="text-gray-300 text-sm">Homepage Lighthouse</dt><dd className="text-2xl font-bold text-cyan-300 mt-2">100/100</dd><dd className="text-gray-400 text-sm mt-2">Performance, accessibility, best practices and SEO, desktop and simulated mobile audit.</dd></div>
        </dl>
        <p className="text-gray-400 text-sm leading-relaxed mb-6">These are dated lab and device measurements for our own website, not a guarantee of search rankings, client results, battery savings or performance on every device.</p>
        <Link to="/services/web-development" className="text-cyan-300 font-semibold underline underline-offset-4 hover:text-white">Explore responsive website and web app development</Link>
      </section>
      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl font-bold mb-4">Have a similar project in mind?</h2>
        <p className="text-gray-300 mb-7">Tell us what you would like to build and the requirements that matter most to you.</p>
        <Link to="/#contact" className="inline-flex bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-full px-7 py-3 font-bold">Start a Conversation</Link>
      </section>
    </main>
  );
}
