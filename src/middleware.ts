import { defineMiddleware } from 'astro:middleware';

export const onRequest = defineMiddleware(async (context, next) => {
  const isMaintenanceMode = import.meta.env.MAINTENANCE_MODE === 'true';
  const pathname = context.url.pathname;
  const hostname = context.url.hostname.toLowerCase();
  const search = context.url.search || '';

  // Static assets and internal Astro assets pass through immediately
  const isStaticOrInternal =
    pathname.startsWith('/_astro') ||
    pathname.startsWith('/_image') ||
    pathname.startsWith('/api') ||
    /\.(png|svg|ico|webp|jpg|jpeg|gif|css|js|txt|xml|json|woff2?|ttf|eot|pdf)$/i.test(pathname);

  if (isStaticOrInternal) {
    return next();
  }

  // Canonical query parameter cleanup: redirect crawler-discovered search template placeholders directly to clean path
  if (
    search.includes('{search_term_string}') ||
    search.includes('%7Bsearch_term_string%7D') ||
    (context.url.searchParams.has('q') && context.url.searchParams.get('q') === '{search_term_string}')
  ) {
    return context.redirect(pathname || '/', 301);
  }

  // Maintenance mode handling
  if (isMaintenanceMode) {
    if (pathname === '/maintenance') {
      return next();
    }
    return context.redirect('/maintenance', 307);
  }

  // Subdomain handling: card.crischarles.com (or card.localhost in dev)
  const isCardSubdomain =
    hostname === 'card.crischarles.com' ||
    (hostname.startsWith('card.') && (hostname.includes('localhost') || hostname.includes('127.0.0.1')));

  if (isCardSubdomain) {
    // Direct /card or already rewritten to /card: render the page immediately
    if (pathname === '/card') {
      return next();
    }
    // Root on card subdomain renders the /card page seamlessly via internal rewrite
    if (pathname === '/') {
      return context.rewrite('/card');
    }
    // Any other path on card subdomain redirects to main portfolio
    return context.redirect(`https://crischarles.com${pathname}`, 302);
  }

  // Redirect legacy /links route to /card or card.crischarles.com
  if (pathname === '/links') {
    return context.redirect('/card', 301);
  }

  const response = await next();

  // Edge-cache SSR HTML pages (skip API, maintenance, non-GET, redirects, or existing cache headers)
  if (
    context.request.method === 'GET' &&
    response.status === 200 &&
    !pathname.startsWith('/chat') &&
    !response.headers.has('Cache-Control') &&
    (response.headers.get('content-type') || '').includes('text/html')
  ) {
    response.headers.set('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=3600');
  }

  return response;
});

