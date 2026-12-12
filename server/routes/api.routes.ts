import type { Express } from 'express';
import {
  AMENITIES_DATA,
  CONTENT_MIGRATION_INVENTORY,
  DEVELOPERS_DATA,
  LOCATIONS_DATA,
  SAMPLE_PROPERTIES_DATA,
  SERVICES_DATA,
  VERIFIED_CONTACT,
} from '../../src/data/awzanData.ts';
import { readStoredLeads, writeStoredLead } from '../storage/leadStore.ts';
import { sanitizeText } from '../utils/sanitizeText.ts';

export function registerApiRoutes(app: Express): void {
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
}
