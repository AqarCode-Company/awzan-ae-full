import express from 'express';
import http from 'http';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  DEVELOPERS_DATA,
  LOCATIONS_DATA,
  SAMPLE_PROPERTIES_DATA,
  SERVICES_DATA,
} from './src/data/awzanData.ts';
import { registerApiRoutes } from './server/routes/api.routes.ts';

const PORT = Number(process.env.PORT || 3000);
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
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

  registerApiRoutes(app);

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
