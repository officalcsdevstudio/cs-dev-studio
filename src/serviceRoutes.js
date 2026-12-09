// Only these three public pages participate in the prerender pilot.
export const serviceLoaders = {
  '/services/flutter-app-development': () => import('./pages/FlutterService.jsx'),
  '/services/android-app-development': () => import('./pages/AndroidService.jsx'),
  '/services/web-development': () => import('./pages/WebService.jsx'),
};
