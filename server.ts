import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

interface RouteSEO {
  title: string;
  description: string;
  canonical: string;
}

const ORIGIN = 'https://safareparbat.com';

const ROUTE_META: Record<string, RouteSEO> = {
  '/': {
    title: 'Pakistan Tour Packages: Hunza & Skardu | Safar-e-Parbat',
    description: 'Book top-rated Pakistan tour packages to Hunza, Skardu, Kashmir & Swat with Safar-e-Parbat. Luxury transport & expert guides.',
    canonical: `${ORIGIN}/`,
  },
  '/about': {
    title: 'About Us - Safar-e-Parbat Travel & Tourism Pakistan',
    description: 'Learn about Safar-e-Parbat, SECP registration, DTS license, and our journey offering safe Pakistan tour packages since 2008.',
    canonical: `${ORIGIN}/about`,
  },
  '/packages': {
    title: 'Tour Packages: Hunza, Skardu & Kashmir | Safar-e-Parbat',
    description: 'Explore Hunza, Skardu, Kashmir & Swat tour packages with luxury transport, hotels, and competitive prices.',
    canonical: `${ORIGIN}/packages`,
  },
  '/packages/1': {
    title: 'Hunza Valley Luxury Expedition Tour | Safar-e-Parbat',
    description: '5 Days Hunza Valley tour from Multan. Visit Attabad Lake, Altit & Baltit Forts, and Passu Cones with luxury transport.',
    canonical: `${ORIGIN}/packages/1`,
  },
  '/packages/2': {
    title: 'Skardu Valley & Deosai Tour Package | Safar-e-Parbat',
    description: '6 Days Skardu & Deosai tour from Multan. Explore Shangrila Resort, Katpana Cold Desert, and Shigar Fort.',
    canonical: `${ORIGIN}/packages/2`,
  },
  '/packages/4': {
    title: 'Azad Kashmir - Paradise on Earth Tour | Safar-e-Parbat',
    description: '5 Days Azad Kashmir & Neelum Valley tour from Multan. Explore Keran, Sharda, and Arang Kel with riverside stays.',
    canonical: `${ORIGIN}/packages/4`,
  },
  '/packages/6': {
    title: 'Gilgit & Khunjerab Pass Tour Package | Safar-e-Parbat',
    description: '6 Days Gilgit, Hunza & Khunjerab Pass China Border tour from Multan. Luxury transport and scenic valley stays.',
    canonical: `${ORIGIN}/packages/6`,
  },
  '/gallery': {
    title: 'Pakistan Tour Photo Gallery: Hunza & Skardu | Safar-e-Parbat',
    description: 'Explore real photos from our expeditions across Hunza, Skardu, Kashmir, Swat, and Khunjerab Pass.',
    canonical: `${ORIGIN}/gallery`,
  },
  '/travel-history': {
    title: 'Travel History & Past Expeditions | Safar-e-Parbat',
    description: 'View Safar-e-Parbat past expeditions to Kashmir, Hunza, Skardu & Swat with traveler diaries and photos.',
    canonical: `${ORIGIN}/travel-history`,
  },
  '/contact': {
    title: 'Contact Us: Book Pakistan Tour Packages | Safar-e-Parbat',
    description: 'Contact Safar-e-Parbat to book Kashmir, Hunza, Skardu & Swat tours. Custom family & group trips: +92 333 4737025.',
    canonical: `${ORIGIN}/contact`,
  },
  '/privacy': {
    title: 'Privacy Policy & Traveler Data Safety | Safar-e-Parbat',
    description: 'Learn how Safar-e-Parbat collects, protects, and handles personal data for tour bookings and user privacy.',
    canonical: `${ORIGIN}/privacy`,
  },
  '/terms': {
    title: 'Terms of Service & Booking Policy | Safar-e-Parbat',
    description: 'Review booking conditions, payment schedules, cancellation terms, and travelers responsibilities for Safar-e-Parbat tours.',
    canonical: `${ORIGIN}/terms`,
  },
};

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function isKnownRoute(cleanPath: string): boolean {
  return Boolean(ROUTE_META[cleanPath]) || /^\/packages\/[a-zA-Z0-9_-]+$/.test(cleanPath);
}

function getEffectiveOrigin(req: express.Request): string {
  const rawHost = (req.get('x-forwarded-host') || req.get('host') || '').split(',')[0].trim();
  const rawProto = (req.get('x-forwarded-proto') || req.protocol || 'https').split(',')[0].trim();
  const hostNoPort = rawHost.replace(/:\d+$/, '').toLowerCase();

  if (!rawHost || hostNoPort === 'safareparbat.com' || hostNoPort === 'www.safareparbat.com') {
    return ORIGIN;
  }
  return `${rawProto}://${rawHost}`;
}

function injectRouteSEO(html: string, pathname: string, effectiveOrigin: string): { html: string; status: number } {
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const known = isKnownRoute(cleanPath);
  const routeEntry = ROUTE_META[cleanPath];
  const canonical = `${effectiveOrigin}${cleanPath}`;
  const meta = routeEntry
    ? { ...routeEntry, canonical }
    : known
      ? {
          title: 'Tour Package Itinerary & Pricing | Safar-e-Parbat',
          description: 'View detailed tour itinerary, pricing, and inclusions for Pakistan tour packages with Safar-e-Parbat.',
          canonical,
        }
      : {
          title: 'Page Not Found (404) | Safar-e-Parbat Travel Pakistan',
          description: 'The requested page could not be found. Explore Pakistan tour packages to Hunza, Skardu & Kashmir.',
          canonical,
        };

  const safeTitle = escapeHtmlAttr(meta.title);
  const safeDesc = escapeHtmlAttr(meta.description);
  const safeCanonical = escapeHtmlAttr(meta.canonical);
  const robotsValue = known
    ? 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'
    : 'noindex, nofollow';

  const canonicalReplacement = known
    ? `<link data-rh="true" rel="canonical" href="${safeCanonical}" />`
    : '';

  const updated = html
    .replace(/<title[^>]*>[\s\S]*?<\/title>/i, `<title data-rh="true">${safeTitle}</title>`)
    .replace(/<meta[^>]*name="description"[^>]*\/?>/i, `<meta data-rh="true" name="description" content="${safeDesc}" />`)
    .replace(/<meta[^>]*name="robots"[^>]*\/?>/i, `<meta data-rh="true" name="robots" content="${robotsValue}" />`)
    .replace(/<link[^>]*rel="canonical"[^>]*\/?>/i, canonicalReplacement)
    .replace(/<meta[^>]*property="og:title"[^>]*\/?>/i, `<meta data-rh="true" property="og:title" content="${safeTitle}" />`)
    .replace(/<meta[^>]*property="og:description"[^>]*\/?>/i, `<meta data-rh="true" property="og:description" content="${safeDesc}" />`)
    .replace(/<meta[^>]*property="og:url"[^>]*\/?>/i, `<meta data-rh="true" property="og:url" content="${safeCanonical}" />`)
    .replace(/<meta[^>]*name="twitter:title"[^>]*\/?>/i, `<meta data-rh="true" name="twitter:title" content="${safeTitle}" />`)
    .replace(/<meta[^>]*name="twitter:description"[^>]*\/?>/i, `<meta data-rh="true" name="twitter:description" content="${safeDesc}" />`);

  return { html: updated, status: known ? 200 : 404 };
}

async function startServer() {
  const app = express();
  const PORT = 3000;
  app.set('trust proxy', true);

  // Security & HSTS Headers Middleware for EVERY response
  app.use((_req, res, next) => {
    res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
    next();
  });

  // Redirect www.safareparbat.com to canonical apex domain in a single hop, /index.html to /, and normalize trailing slashes on subpages
  app.use((req, res, next) => {
    const rawHost = (req.get('x-forwarded-host') || req.get('host') || '').split(',')[0].trim();
    const hostNoPort = rawHost.replace(/:\d+$/, '').toLowerCase();
    const query = req.url.slice(req.path.length);
    const cleanTarget = req.path === '/index.html'
      ? '/' + query
      : (req.path.length > 1 && req.path.endsWith('/') && !req.path.includes('.')
          ? req.path.replace(/\/+$/, '') + query
          : req.originalUrl);

    if (hostNoPort === 'www.safareparbat.com') {
      return res.redirect(301, `${ORIGIN}${cleanTarget}`);
    }

    if (req.path === '/index.html') {
      return res.redirect(301, cleanTarget);
    }

    if (req.path.length > 1 && req.path.endsWith('/') && !req.path.includes('.')) {
      return res.redirect(301, cleanTarget);
    }
    next();
  });

  // Serve apple-touch-icon-precomposed.png directly from apple-touch-icon.png without redirect or 404
  app.get('/apple-touch-icon-precomposed.png', (_req, res) => {
    const prodIcon = path.resolve(__dirname, 'dist', 'apple-touch-icon.png');
    const devIcon = path.resolve(__dirname, 'public', 'apple-touch-icon.png');
    const iconPath = fs.existsSync(prodIcon) ? prodIcon : devIcon;
    if (fs.existsSync(iconPath)) {
      return res.sendFile(iconPath);
    }
    return res.status(404).end();
  });

  if (process.env.NODE_ENV !== 'production') {
    const publicPath = path.resolve(__dirname, 'public');
    if (fs.existsSync(publicPath)) {
      app.use(express.static(publicPath, { index: false }));
    }

    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'custom',
    });

    app.use(vite.middlewares);

    app.use(async (req, res, next) => {
      try {
        const url = req.originalUrl;
        if (url.includes('.') && !url.endsWith('.html')) {
          return next();
        }
        const templatePath = path.resolve(__dirname, 'index.html');
        let template = fs.readFileSync(templatePath, 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        template = template.replace(/<script\s+type="module"\s+src="\/@vite\/client"><\/script>\s*/i, '');
        const { html, status } = injectRouteSEO(template, req.path, getEffectiveOrigin(req));
        res.status(status).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        next(e);
      }
    });
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath, { index: false }));
      app.get('*', (req, res) => {
        const indexPath = path.resolve(distPath, 'index.html');
        const rawHtml = fs.readFileSync(indexPath, 'utf-8');
        const { html, status } = injectRouteSEO(rawHtml, req.path, getEffectiveOrigin(req));
        res.status(status).set({ 'Content-Type': 'text/html' }).send(html);
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
