import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const services = [
  {
    title: 'Custom Android App Development',
    description: 'Plan and develop Android applications tailored to business workflows, customer experiences and device requirements. We work with native Android tools when platform-specific functionality matters.',
    tech: 'Kotlin · Java · Jetpack Compose · Android Studio',
    href: '/services/android-app-development',
    icon: '📱',
  },
  {
    title: 'Flutter App Development',
    description: 'Build cross-platform mobile interfaces with Flutter and Dart. Share a core codebase across supported devices while designing navigation, forms and integrations for real users.',
    tech: 'Flutter · Dart · Cross-platform UI',
    href: '/services/flutter-app-development',
    icon: '🔁',
  },
  {
    title: 'Responsive Website & Web App Development',
    description: 'Create business websites and web applications that work across phones, tablets and desktop screens, with accessible navigation, clear content and maintainable front-end components.',
    tech: 'React · JavaScript · Tailwind CSS · Node.js',
    href: '/services/web-development',
    icon: '💻',
  },
  {
    title: 'Interactive 3D Websites',
    description: 'Add purposeful 3D product views, interactive scenes and animated experiences to the web while considering usability, loading cost and mobile performance.',
    tech: 'Three.js · React Three Fiber · WebGL',
    icon: '🌐',
  },
  {
    title: 'Backend & Cloud Integration',
    description: 'Connect applications to authentication, databases, APIs and cloud services. We can help scope the data flows and automation required by an app or website.',
    tech: 'Firebase · REST APIs · Node.js · Databases',
    icon: '☁️',
  },
  {
    title: 'UI/UX Design & 3D Prototyping',
    description: 'Explore layouts, interaction flows, design prototypes and 3D assets before committing to a full implementation. Focus on clarity and an experience that fits the project.',
    tech: 'Figma · Blender · Prototyping',
    icon: '🎨',
  },
];

export default function AllServices({ initialVisible = false }) {
  return (
    <motion.main
      className="w-full px-6 md:px-12 lg:px-20 xl:px-32 py-16 relative z-10 min-h-[85vh]"
      initial={initialVisible ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <header className="mb-12 max-w-3xl">
        <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
          App & Web <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">Development Services</span>
        </h1>
        <p className="text-gray-300 text-lg leading-relaxed">
          From custom Android and Flutter apps to business websites, backend integrations and 3D web experiences, explore the ways CS Dev Studio can help develop your next digital project.
        </p>
      </header>

      <section aria-label="Development capabilities" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {services.map((service) => (
          <article key={service.title} className="bg-white/5 backdrop-blur-md border border-white/10 p-7 rounded-2xl hover:border-cyan-400 transition-all duration-300 flex flex-col justify-between gap-6">
            <div>
              <div className="text-4xl mb-5" aria-hidden="true">{service.icon}</div>
              <h2 className="text-2xl font-bold mb-4 text-white">{service.title}</h2>
              <p className="text-gray-300 text-sm leading-relaxed">{service.description}</p>
            </div>
            {service.href && (
              <Link to={service.href} className="text-cyan-300 font-semibold underline underline-offset-4 hover:text-white">Explore {service.title}</Link>
            )}
            <p className="text-xs font-semibold text-cyan-300 bg-cyan-400/10 border border-cyan-400/20 px-4 py-3 rounded-xl">
              <span className="sr-only">Technologies: </span>{service.tech}
            </p>
          </article>
        ))}
      </section>

      <section className="mt-20 max-w-4xl">
        <h2 className="text-3xl font-bold mb-5">How a development project starts</h2>
        <p className="text-gray-300 leading-relaxed mb-7">
          Share the problem you want to solve, the intended users and any existing software. We can discuss the scope and suitable technologies before deciding how to approach implementation.
        </p>
        <Link to="/#contact" className="inline-flex bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-full px-7 py-3 font-bold">Discuss Your Project</Link>
      </section>
    </motion.main>
  );
}
