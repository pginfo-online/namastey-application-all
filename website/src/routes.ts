export type StaticRoute =
  | '/'
  | '/top-hosts'
  | '/categories'
  | '/book-welcome'
  | '/work-gallery'
  | '/upcoming';

export type PageRoute = StaticRoute | `/artist/${string}`;

export const VALID_ROUTES: readonly StaticRoute[] = [
  '/',
  '/top-hosts',
  '/categories',
  '/book-welcome',
  '/work-gallery',
  '/upcoming',
];

export const normalizeRoute = (pathname: string): PageRoute => {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.startsWith('/artist/') && clean.length > '/artist/'.length) {
    return clean as PageRoute;
  }
  return (VALID_ROUTES as readonly string[]).includes(clean) ? (clean as StaticRoute) : '/';
};

export const getArtistIdFromRoute = (route: PageRoute): string | null => {
  if (!route.startsWith('/artist/')) return null;
  const raw = route.slice('/artist/'.length);
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
};
