# CS Dev Studio

[Official website — CS Dev Studio](https://www.csdevstudio.com/)

CS Dev Studio is an independent software studio serving India, offering custom Android applications, Flutter development, responsive business websites, backend integration and interactive 3D web experiences. This public repository contains the studio's marketing website, built with React, Vite, Tailwind CSS, React Router and Three.js for the homepage robot scene.

## Services and portfolio

| Explore | Official website |
| --- | --- |
| Home and project enquiries | [CS Dev Studio](https://www.csdevstudio.com/) |
| All development services | [Services](https://www.csdevstudio.com/services) |
| Flutter and cross-platform mobile interfaces | [Flutter App Development](https://www.csdevstudio.com/services/flutter-app-development) |
| Custom native Android applications | [Android App Development](https://www.csdevstudio.com/services/android-app-development) |
| Responsive websites and web applications | [Website Development](https://www.csdevstudio.com/services/web-development) |
| Selected project examples | [Portfolio](https://www.csdevstudio.com/portfolio) |
| Privacy and analytics choices | [Privacy Policy](https://www.csdevstudio.com/privacy) |
| Website and project terms | [Terms of Service](https://www.csdevstudio.com/terms) |

Explore the portfolio for project examples, including Weather Alive 3D, Dairy Seva and AT Solar. Project previews illustrate design and functionality as described on the site; they do not establish customer outcomes or live service availability. For a new project, use the [official enquiry form](https://www.csdevstudio.com/#contact) to discuss requirements, scope and deliverables.

## Development

```sh
npm ci
npm run dev
npm run build
npm run test:seo
npm run test:analytics
```

Run the SEO tests after building. Use `npm run preview` to inspect the production build locally.

## Routes and initial SEO metadata

The site has eight public routes, listed above. Vite builds distinct HTML shells for each route so their initial HTTP responses contain page-specific titles, descriptions, Open Graph metadata and canonical links. React Router handles client-side navigation and `RouteSEO` updates metadata after navigation.

The build prerenders all eight public pages from their existing React components and hydrates them in the browser. Their main content and ordinary links are readable without JavaScript; interactive controls and opt-in analytics require JavaScript. The homepage prerenders its content and lightweight robot placeholder; the browser alone activates the lazy 3D renderer. The contact form is disabled until hydration, with ordinary email and WhatsApp links available before JavaScript. Direct prerendered Services and Portfolio visits start with visible content instead of the entrance fade. Privacy availability is resolved after hydration. The server-only rendering bundle is temporary and is not deployed. Both users and crawlers receive the same HTML.

The static `public/sitemap.xml` and `public/robots.txt` are included in the Vite output. Vercel rewrites the seven non-home public routes (including trailing-slash variants) to their built HTML shells. Unknown paths should respond with HTTP 404; `public/404.html` provides a fallback page where supported.

## Contact form, Quick Help and analytics

The contact form uses EmailJS. Its service permissions and actual email delivery must be checked in the deployed environment; a successful frontend build or accepted send does not verify inbox delivery.

The Quick Help UI provides local, rule-based FAQ answers; it does not call an AI model or a live agent. It directs visitors to the contact form for project-specific enquiries.

Google Analytics is optional, consent-based and production-host restricted. The implementation distinguishes accepted enquiry submissions from email and WhatsApp link clicks and excludes legal pages from measurement. See [analytics setup and test notes](docs/analytics-setup.md) and the official privacy policy for details. Do not commit credentials or enable measurement on previews.

## Deployment and verification

Before deployment, verify the build, SEO and analytics tests, desktop/mobile navigation, consent behavior, robots/sitemap access, HTTP status codes for direct routes, and relevant browser performance checks. Validate enquiry delivery separately with appropriate test data. Check Google Search Console after release; sitemap inclusion does not guarantee indexing.

The official production site is [www.csdevstudio.com](https://www.csdevstudio.com/).
