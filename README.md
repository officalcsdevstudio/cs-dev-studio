# CS Dev Studio

Public marketing website for CS Dev Studio. Built with React, Vite, Tailwind CSS, React Router and Three.js for the homepage robot scene.

## Development

- `npm ci`
- `npm run dev`
- `npm run build`
- `npm run test:seo` (run after build)

## Routes and initial SEO metadata

The site has three public routes: `/`, `/services` and `/portfolio`. Vite builds distinct HTML shells for each route so their **initial HTTP responses** contain unique page titles, descriptions, Open Graph URLs and canonical links. React Router then handles client-side navigation and `RouteSEO` updates metadata after navigation.

This implements per-route initial **metadata**. It does **not** implement full server-side rendering or prerender all page content; page bodies still require JavaScript. Future SSR should use the same actual page content for users and search engines.

The static `public/sitemap.xml` and `public/robots.txt` are included in the Vite output. Vercel rewrites `/services` and `/portfolio` to their built HTML shells. Unknown paths should respond with HTTP 404; `public/404.html` provides a fallback page where supported.

## Contact form and assistant

The contact form uses EmailJS. Its service permissions and actual email delivery must be checked in the deployed environment; a successful frontend build does not verify inbox delivery.

The "Quick Help" UI provides local, rule-based FAQ answers; it does **not** call an AI model or a live agent. It directs visitors to the Contact form for project-specific enquiries.

## Deployment and verification

Before deployment, verify build and SEO tests, desktop/mobile navigation, contact messages, robots/sitemap access, HTTP status codes for direct routes, and the Google Search Console URL Inspection result. Avoid submitting the sitemap until the desired production site has been verified.
