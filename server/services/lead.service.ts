import type { LeadSubmissionPayload } from '../../src/types/awzan.ts';
import type { ILeadRepository } from '../repositories/interfaces/lead.repository.ts';
import type { StoredLead } from '../storage/leadStore.ts';
import { sanitizeText } from '../utils/sanitizeText.ts';

export interface LeadSubmissionResult {
  success: boolean;
  errors?: Record<string, string>;
  lead?: StoredLead;
}

export function createLeadService(repository: ILeadRepository) {
  function submitLead(input: unknown): LeadSubmissionResult {
  const body = input && typeof input === 'object' ? input as Record<string, unknown> : {};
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
  if (fullName.length < 2) errors.fullName = locale === 'ar' ? 'يرجى إدخال الاسم الكامل.' : 'Please enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = locale === 'ar' ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.';
  if (phone.replace(/\D/g, '').length < 7) errors.phone = locale === 'ar' ? 'يرجى إدخال رقم هاتف صحيح.' : 'Please enter a valid phone number.';
  if (!interestedService) errors.interestedService = locale === 'ar' ? 'يرجى اختيار الخدمة المطلوبة.' : 'Please select an interested service.';
  if (Object.keys(errors).length > 0) return { success: false, errors };

  const payload: LeadSubmissionPayload = {
    fullName,
    email,
    phone,
    interestedService,
    preferredLocation: preferredLocation || 'Not specified',
    budget: budget || 'Not specified',
    message,
    propertySlug: propertySlug || undefined,
    locale,
  };
  const lead: StoredLead = {
    ...payload,
    id: `AWZ-${Date.now().toString(36).toUpperCase()}`,
    submittedAt: new Date().toISOString(),
    sourceIpHash: 'redacted',
  };

  repository.save(lead);
  return { success: true, lead };
}

function countStoredLeads(): number {
  return repository.getAll().length;
}

  return { submitLead, countStoredLeads };
}
