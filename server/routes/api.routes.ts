import type { Express } from 'express';
import {
  getArchitectureSummary,
  getDeveloperBySlug,
  getLocationBySlug,
  getServiceBySlug,
  getSiteConfiguration,
  listDevelopers,
  listLocations,
  listServices,
} from '../services/catalog.service.ts';
import { propertyService, leadService } from '../container.ts';
import type { PropertyQuery } from '../services/property.service.ts';

export function registerApiRoutes(app: Express): void {
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      platform: 'AWZAN Real Estate Digital Platform',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/site-config', (_req, res) => {
    res.json(getSiteConfiguration());
  });

  app.get('/api/locations', (_req, res) => {
    res.json({ items: listLocations() });
  });

  app.get('/api/locations/:slug', (req, res) => {
    const result = getLocationBySlug(req.params.slug);
    if (!result) {
      res.status(404).json({ error: 'Location not found' });
      return;
    }
    res.json(result);
  });

  app.get('/api/developers', (_req, res) => {
    res.json({ items: listDevelopers() });
  });

  app.get('/api/developers/:slug', (req, res) => {
    const result = getDeveloperBySlug(req.params.slug);
    if (!result) {
      res.status(404).json({ error: 'Developer not found' });
      return;
    }
    res.json(result);
  });

  app.get('/api/services', (_req, res) => {
    res.json({ items: listServices() });
  });

  app.get('/api/services/:slug', (req, res) => {
    const result = getServiceBySlug(req.params.slug);
    if (!result) {
      res.status(404).json({ error: 'Service not found' });
      return;
    }
    res.json(result);
  });

  app.get('/api/properties', (req, res) => {
    const query = req.query as Record<string, string | undefined>;
    res.json(propertyService.listProperties(query as PropertyQuery));
  });

  app.get('/api/properties/:slug', (req, res) => {
    const result = propertyService.getPropertyBySlug(req.params.slug);
    if (!result) {
      res.status(404).json({ error: 'Property not found' });
      return;
    }
    res.json(result);
  });

  app.post('/api/leads', (req, res) => {
    const result = leadService.submitLead(req.body);
    if (!result.success) {
      res.status(400).json({ error: 'Validation failed', errors: result.errors });
      return;
    }

    const lead = result.lead!;
    res.status(201).json({
      id: lead.id,
      status: 'received',
      submittedAt: lead.submittedAt,
      message:
        lead.locale === 'ar'
          ? 'تم استلام طلبكم بنجاح. سيتواصل معكم مستشارو أوزان للعقارات قريباً.'
          : 'Your inquiry has been received. An AWZAN Real Estate advisor will respond shortly.',
    });
  });

  app.get('/api/architecture-summary', (_req, res) => {
    res.json(getArchitectureSummary(leadService.countStoredLeads()));
  });
}
