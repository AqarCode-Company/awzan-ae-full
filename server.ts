import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  AMENITIES_DATA,
  CONTENT_MIGRATION_INVENTORY,
  DEVELOPERS_DATA,
  LOCATIONS_DATA,
  SAMPLE_PROPERTIES_DATA,
  SERVICES_DATA,
  VERIFIED_CONTACT,
} from './src/data/awzanData.ts';
import type { LeadSubmissionPayload } from './src/types/awzan.ts';

const PORT = Number(process.env.PORT || 3000);
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}
const LEADS_DIR = path.resolve(process.cwd(), '.data');
const LEADS_FILE = path.join(LEADS_DIR, 'leads.json');

interface StoredLead extends LeadSubmissionPayload {
  id: string;
  submittedAt: string;
  sourceIpHash: string;
}

function readStoredLeads(): StoredLead[] {
  try {
    if (!fs.existsSync(LEADS_FILE)) return [];
    const raw = fs.readFileSync(LEADS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredLead(lead: StoredLead): void {
  if (!fs.existsSync(LEADS_DIR)) {
    fs.mkdirSync(LEADS_DIR, { recursive: true });
  }
  const existing = readStoredLeads();
  existing.unshift(lead);
  fs.writeFileSync(LEADS_FILE, JSON.stringify(existing.slice(0, 500), null, 2), 'utf-8');
}

function sanitizeText(value: unknown, maxLength = 500): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim().slice(0, maxLength);
}

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '100kb' }));

  // Baseline security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    next();
  });

  // Health Check
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      platform: 'AWZAN Real Estate Digital Platform',
      timestamp: new Date().toISOString(),
    });
  });

  // Site configuration & verified audit inventory
  app.get('/api/site-config', (_req, res) => {
    res.json({
      contact: VERIFIED_CONTACT,
      amenities: AMENITIES_DATA,
      migrationAudit: CONTENT_MIGRATION_INVENTORY,
    });
  });

  // Locations
  app.get('/api/locations', (_req, res) => {
    const locations = LOCATIONS_DATA.map((loc) => ({
      ...loc,
      samplePropertyCount: SAMPLE_PROPERTIES_DATA.filter((p) => p.locationSlug === loc.slug).length,
    }));
    res.json({ items: locations });
  });

  app.get('/api/locations/:slug', (req, res) => {
    const location = LOCATIONS_DATA.find((l) => l.slug === req.params.slug);
    if (!location) {
      res.status(404).json({ error: 'Location not found' });
      return;
    }
    const matchingProperties = SAMPLE_PROPERTIES_DATA.filter((p) => p.locationSlug === location.slug);
    res.json({ location, properties: matchingProperties });
  });

  // Developers
  app.get('/api/developers', (_req, res) => {
    const developers = DEVELOPERS_DATA.map((dev) => ({
      ...dev,
      samplePropertyCount: SAMPLE_PROPERTIES_DATA.filter((p) => p.developerSlug === dev.slug).length,
    }));
    res.json({ items: developers });
  });

  app.get('/api/developers/:slug', (req, res) => {
    const developer = DEVELOPERS_DATA.find((d) => d.slug === req.params.slug);
    if (!developer) {
      res.status(404).json({ error: 'Developer not found' });
      return;
    }
    const matchingProperties = SAMPLE_PROPERTIES_DATA.filter((p) => p.developerSlug === developer.slug);
    res.json({ developer, properties: matchingProperties });
  });

  // Services
  app.get('/api/services', (_req, res) => {
    res.json({ items: SERVICES_DATA });
  });

  app.get('/api/services/:slug', (req, res) => {
    const service = SERVICES_DATA.find((s) => s.slug === req.params.slug);
    if (!service) {
      res.status(404).json({ error: 'Service not found' });
      return;
    }
    res.json({ service });
  });

  // Properties filtering, sorting, and pagination
  app.get('/api/properties', (req, res) => {
    const {
      transactionType,
      location,
      category,
      minPrice,
      maxPrice,
      bedrooms,
      bathrooms,
      minArea,
      furnishing,
      completionStatus,
      developer,
      q,
      sort = 'featured',
      page = '1',
      limit = '9',
      mode = 'sample',
    } = req.query as Record<string, string | undefined>;

    if (mode === 'live-empty') {
      res.json({
        items: [],
        total: 0,
        page: 1,
        totalPages: 1,
        dataMode: 'live-empty',
        notice:
          'No live MLS/CRM property listings are published yet on awzan.org. Switch to Sample Portfolio Showcase or contact AWZAN advisors directly.',
      });
      return;
    }

    let results = [...SAMPLE_PROPERTIES_DATA];

    if (transactionType && transactionType !== 'all') {
      if (transactionType === 'off-plan') {
        results = results.filter((p) => p.completionStatus === 'off-plan' || p.transactionType === 'off-plan');
      } else {
        results = results.filter((p) => p.transactionType === transactionType);
      }
    }

    if (location && location !== 'all') {
      results = results.filter((p) => p.locationSlug === location);
    }

    if (category && category !== 'all') {
      results = results.filter((p) => p.propertyType === category);
    }

    if (developer && developer !== 'all') {
      results = results.filter((p) => p.developerSlug === developer);
    }

    if (furnishing && furnishing !== 'all') {
      results = results.filter((p) => p.furnishing === furnishing);
    }

    if (completionStatus && completionStatus !== 'all') {
      results = results.filter((p) => p.completionStatus === completionStatus);
    }

    if (minPrice && !Number.isNaN(Number(minPrice))) {
      results = results.filter((p) => p.price >= Number(minPrice));
    }

    if (maxPrice && !Number.isNaN(Number(maxPrice))) {
      results = results.filter((p) => p.price <= Number(maxPrice));
    }

    if (bedrooms && bedrooms !== 'all' && !Number.isNaN(Number(bedrooms))) {
      results = results.filter((p) => p.bedrooms >= Number(bedrooms));
    }

    if (bathrooms && bathrooms !== 'all' && !Number.isNaN(Number(bathrooms))) {
      results = results.filter((p) => p.bathrooms >= Number(bathrooms));
    }

    if (minArea && !Number.isNaN(Number(minArea))) {
      results = results.filter((p) => p.areaSqFt >= Number(minArea));
    }

    if (q && q.trim().length > 0) {
      const needle = q.trim().toLowerCase();
      results = results.filter(
        (p) =>
          p.title.en.toLowerCase().includes(needle) ||
          p.title.ar.toLowerCase().includes(needle) ||
          p.locationName.en.toLowerCase().includes(needle) ||
          p.locationName.ar.toLowerCase().includes(needle) ||
          p.developerName.en.toLowerCase().includes(needle) ||
          p.developerName.ar.toLowerCase().includes(needle) ||
          p.description.en.toLowerCase().includes(needle)
      );
    }

    if (sort === 'price-asc') {
      results.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      results.sort((a, b) => b.price - a.price);
    } else if (sort === 'area-desc') {
      results.sort((a, b) => b.areaSqFt - a.areaSqFt);
    } else {
      results.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(24, Math.max(1, Number(limit) || 9));
    const total = results.length;
    const totalPages = Math.max(1, Math.ceil(total / limitNum));
    const startIdx = (pageNum - 1) * limitNum;
    const paginated = results.slice(startIdx, startIdx + limitNum);

    res.json({
      items: paginated,
      total,
      page: pageNum,
      totalPages,
      dataMode: 'sample-showcase',
    });
  });

  app.get('/api/properties/:slug', (req, res) => {
    const property = SAMPLE_PROPERTIES_DATA.find((p) => p.slug === req.params.slug);
    if (!property) {
      res.status(404).json({ error: 'Property not found' });
      return;
    }
    const similar = SAMPLE_PROPERTIES_DATA.filter(
      (p) => p.slug !== property.slug && (p.locationSlug === property.locationSlug || p.transactionType === property.transactionType)
    ).slice(0, 3);
    res.json({ property, similar });
  });

  // Lead submission endpoint (validated & persisted)
  app.post('/api/leads', (req, res) => {
    const body = req.body ?? {};
    const fullName = sanitizeText(body.fullName, 120);
    const email = sanitizeText(body.email, 160);
    const phone = sanitizeText(body.phone, 40);
    const interestedService = sanitizeText(body.interestedService, 120);
    const preferredLocation = sanitizeText(body.preferredLocation, 120);
    const budget = sanitizeText(body.budget, 80);
    const message = sanitizeText(body.message, 1500);
    const propertySlug = sanitizeText(body.propertySlug, 160);
    const locale = body.locale === 'ar' ? 'ar' : 'en';

    const errors: Record<string, string> = {};
    if (fullName.length < 2) {
      errors.fullName = locale === 'ar' ? 'يرجى إدخال الاسم الكامل.' : 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = locale === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.';
    }
    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 7) {
      errors.phone = locale === 'ar' ? 'يرجى إدخال رقم هاتف صحيح.' : 'Please enter a valid phone number.';
    }
    if (!interestedService) {
      errors.interestedService = locale === 'ar' ? 'يرجى اختيار الخدمة المطلوبة.' : 'Please select an interested service.';
    }

    if (Object.keys(errors).length > 0) {
      res.status(400).json({ error: 'Validation failed', errors });
      return;
    }

    const id = `AWZ-${Date.now().toString(36).toUpperCase()}`;
    const submittedAt = new Date().toISOString();

    writeStoredLead({
      id,
      fullName,
      email,
      phone,
      interestedService,
      preferredLocation: preferredLocation || 'Not specified',
      budget: budget || 'Not specified',
      message,
      propertySlug: propertySlug || undefined,
      locale,
      submittedAt,
      sourceIpHash: 'redacted',
    });

    res.status(201).json({
      id,
      status: 'received',
      submittedAt,
      message:
        locale === 'ar'
          ? 'تم استلام طلبكم بنجاح. سيتواصل معكم مستشارو أوزان للعقارات قريباً.'
          : 'Your inquiry has been received. An AWZAN Real Estate advisor will respond shortly.',
    });
  });

  // Public architecture & readiness metadata (no private lead PII exposed)
  app.get('/api/architecture-summary', (_req, res) => {
    const leadsCount = readStoredLeads().length;
    res.json({
      serviceCount: SERVICES_DATA.length,
      locationCount: LOCATIONS_DATA.length,
      developerCount: DEVELOPERS_DATA.length,
      samplePropertyCount: SAMPLE_PROPERTIES_DATA.length,
      auditRecordsCount: CONTENT_MIGRATION_INVENTORY.length,
      storedInquiriesCount: leadsCount,
      rbacRoles: ['SuperAdmin', 'ContentManager', 'PropertyAdvisor', 'LeadCoordinator'],
    });
  });

  // SEO robots.txt & dynamic sitemap.xml
  app.get('/robots.txt', (req, res) => {
    const host = `${req.protocol}://${req.get('host')}`;
    res.type('text/plain');
    res.send(`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${host}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const host = `${req.protocol}://${req.get('host')}`;
    const staticPaths = [
      '/',
      '/properties',
      '/properties/buy',
      '/properties/rent',
      '/locations',
      '/developers',
      '/services',
      '/about',
      '/contact',
      '/privacy',
      '/terms',
      '/architecture',
    ];
    const dynamicPaths = [
      ...SAMPLE_PROPERTIES_DATA.map((p) => `/properties/${p.slug}`),
      ...LOCATIONS_DATA.map((l) => `/locations/${l.slug}`),
      ...DEVELOPERS_DATA.map((d) => `/developers/${d.slug}`),
      ...SERVICES_DATA.map((s) => `/services/${s.slug}`),
    ];

    const urls = [...staticPaths, ...dynamicPaths]
      .map(
        (p) =>
          `<url><loc>${host}${p}</loc><xhtml:link rel="alternate" hreflang="en" href="${host}${p}?lang=en"/><xhtml:link rel="alternate" hreflang="ar" href="${host}${p}?lang=ar"/></url>`
      )
      .join('');

    res.type('application/xml');
    res.send(
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>`
    );
  });

  const httpServer = http.createServer(app);
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const hmrEnabled = process.env.DISABLE_HMR !== 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        port: PORT,
        ws: hmrEnabled ? { server: httpServer } : false,
      },
      plugins: [
        {
          name: 'awzan-safe-vite-ws-client',
          enforce: 'post',
          transform(code, id) {
            const cleanId = id.split('?')[0];
            if (!cleanId.endsWith('/vite/dist/client/client.mjs')) return;

            if (!hmrEnabled) {
              return code.replace(
                'transport.connect(createHMRHandler(handleMessage));',
                '/* HMR disabled: WebSocket connection skipped */'
              );
            }

            const connectBlockRegex =
              /return \{\s*async connect\(handlers\) \{[\s\S]*?console\.error\(`\[vite\] failed to connect to websocket \(\$\{e\}\)\. `\);\s*throw e;\s*\}\s*\},\s*async disconnect\(\) \{\s*await wsTransport\.disconnect\(\);\s*\},\s*send\(data\) \{\s*wsTransport\.send\(data\);\s*\}\s*\};/;

            if (!connectBlockRegex.test(code)) return;

            return code.replace(
              connectBlockRegex,
              `let wsConnected = false;\n\treturn {\n\t\tasync connect(handlers) {\n\t\t\ttry {\n\t\t\t\tawait wsTransport.connect(handlers);\n\t\t\t\twsConnected = true;\n\t\t\t} catch (e) {\n\t\t\t\twsConnected = false;\n\t\t\t\tconsole.debug(\`[vite] websocket unavailable (\${e instanceof Error ? e.message : e}).\`);\n\t\t\t}\n\t\t},\n\t\tasync disconnect() {\n\t\t\tif (wsConnected) await wsTransport.disconnect();\n\t\t},\n\t\tsend(data) {\n\t\t\tif (wsConnected) wsTransport.send(data);\n\t\t}\n\t};`
            );
          },
        },
      ],
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`AWZAN Real Estate server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error: unknown) => {
  console.error('Failed to start AWZAN server:', error);
  process.exitCode = 1;
});
