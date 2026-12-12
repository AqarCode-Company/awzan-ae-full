/**
 * Normalizes untrusted text before it is stored or used in user-facing output.
 * This is not a replacement for context-aware output encoding.
 */
export function sanitizeText(value: unknown, maxLength = 500): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim().slice(0, maxLength);
}
