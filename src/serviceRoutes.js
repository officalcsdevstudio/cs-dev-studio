// All eight public routes use build-time prerendering.
export const pageLoaders = {
  '/': () => import('./pages/Home.jsx'),
  '/services': () => import('./pages/AllServices.jsx'),
  '/portfolio': () => import('./pages/AllProjects.jsx'),
  '/privacy': () => import('./pages/PrivacyPolicy.jsx'),
  '/terms': () => import('./pages/TermsOfService.jsx'),
  '/services/flutter-app-development': () => import('./pages/FlutterService.jsx'),
  '/services/android-app-development': () => import('./pages/AndroidService.jsx'),
  '/services/web-development': () => import('./pages/WebService.jsx'),
};
