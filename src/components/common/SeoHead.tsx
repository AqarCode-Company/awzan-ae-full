import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { usePlatform } from '../../context/PlatformContext';
import { VERIFIED_CONTACT } from '../../data/awzanData';

interface SeoHeadProps {
  title: string;
  description: string;
  schema?: Record<string, unknown>;
}

export function SeoHead({ title, description, schema }: SeoHeadProps) {
  const { locale } = usePlatform();
  const location = useLocation();

  useEffect(() => {
    document.title = `${title} | ${locale === 'ar' ? 'أوزان للعقارات' : 'AWZAN Real Estate'}`;

    const setMeta = (name: string, content: string, attr: 'name' | 'property' = 'name') => {
      let el = document.querySelector(`meta[${attr}="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('description', description);
    setMeta('og:title', title, 'property');
    setMeta('og:description', description, 'property');

    const baseUrl = window.location.origin;
    const canonicalHref = `${baseUrl}${location.pathname}`;

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalHref);

    const setHreflang = (lang: string, href: string) => {
      let link = document.querySelector(`link[rel="alternate"][hreflang="${lang}"]`);
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'alternate');
        link.setAttribute('hreflang', lang);
        document.head.appendChild(link);
      }
      link.setAttribute('href', href);
    };
    setHreflang('en', `${canonicalHref}?lang=en`);
    setHreflang('ar', `${canonicalHref}?lang=ar`);

    const defaultOrgSchema = {
      '@context': 'https://schema.org',
      '@type': 'RealEstateAgent',
      name: VERIFIED_CONTACT.brandName[locale],
      url: baseUrl,
      email: VERIFIED_CONTACT.email,
      telephone: VERIFIED_CONTACT.phoneDisplay,
      address: {
        '@type': 'PostalAddress',
        streetAddress: VERIFIED_CONTACT.address.en,
        addressLocality: 'Abu Dhabi',
        addressCountry: 'AE',
      },
    };

    const ldId = 'awzan-structured-data';
    let script = document.getElementById(ldId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = ldId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(schema || defaultOrgSchema);
  }, [title, description, locale, location.pathname, schema]);

  return null;
}
