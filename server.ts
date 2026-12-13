import 'dotenv/config';
import express from 'express';
import { existsSync } from 'node:fs';
import http from 'http';
import path from 'path';
import {
  AMENITIES_DATA,
  DEVELOPERS_DATA,
  LOCATIONS_DATA,
  SAMPLE_PROPERTIES_DATA,
  SERVICES_DATA,
  VERIFIED_CONTACT,
} from './src/data/awzanData.ts';
import { getPreviewProperty, searchPreviewCatalog } from './src/data/previewCatalog.ts';

const PORT = Number(process.env.PORT || 3000);
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}
async function startServer() {
  const app = express();

  app.disable('x-powered-by');

  // Baseline security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Robots-Tag', 'noindex');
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

  // Site configuration
  app.get('/api/site-config', (_req, res) => {
    res.json({
      contact: VERIFIED_CONTACT,
      amenities: AMENITIES_DATA,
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

  app.get('/api/properties', (req, res) => {
    const query: Record<string, string | undefined> = Object.create(null);
    for (const [key, value] of Object.entries(req.query)) {
      if (typeof value === 'string') query[key] = value;
    }
    res.json(searchPreviewCatalog(query));
  });
  app.get('/api/properties/:slug', (req, res) => {
    const result = getPreviewProperty(req.params.slug);
    if (!result) return res.status(404).json({error: 'Property not found'});
    res.json(result);
  });
  app.post('/api/leads', (_req, res) => res.status(503).json({error: 'Online inquiries are disabled in this preview.'}));

  app.get('/robots.txt', (_req, res) => res.type('text/plain').send('User-agent: *\nDisallow: /\n'));
  app.get('/sitemap.xml', (_req, res) => res.sendStatus(404));
  app.use('/api', (_req, res) => res.status(404).json({error: 'API route not available'}));

  const httpServer = http.createServer(app);
  const isDev = process.argv.includes('--dev');
  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: { server: httpServer } },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, '../dist');
    if (!existsSync(path.join(distDir, 'index.html'))) throw new Error('Build the app before starting.');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (/^\/(?:assets|images)\//.test(req.path) || /\.[^/]+$/.test(req.path)) return res.sendStatus(404);
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, process.env.HOST || (isDev ? '127.0.0.1' : '0.0.0.0'), () => {
    console.log(`AWZAN Real Estate server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error: unknown) => {
  console.error('Failed to start AWZAN server:', error);
  process.exitCode = 1;
});
