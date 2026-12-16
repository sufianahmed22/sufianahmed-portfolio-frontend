import { useEffect } from 'react';

/** Keeps the document head in step with whatever the admin has saved. */
function tag(selector, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(attrs.rel ? 'link' : 'meta');
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
}

export default function Seo({ content }) {
  const { site = {}, hero = {}, contact = {}, projects = [], skills = [] } = content || {};

  useEffect(() => {
    if (!site.title) return;
    const url = (site.url || window.location.origin).replace(/\/$/, '');
    const image = site.ogImage || `${url}/favicon.svg`;

    document.title = site.title;
    document.documentElement.lang = (site.locale || 'en_US').slice(0, 2);

    tag('meta[name="description"]', { name: 'description', content: site.description || '' });
    tag('meta[name="keywords"]', { name: 'keywords', content: (site.keywords || []).join(', ') });
    tag('link[rel="canonical"]', { rel: 'canonical', href: `${url}/` });

    tag('meta[property="og:title"]', { property: 'og:title', content: site.title });
    tag('meta[property="og:description"]', { property: 'og:description', content: site.description || '' });
    tag('meta[property="og:url"]', { property: 'og:url', content: `${url}/` });
    tag('meta[property="og:image"]', { property: 'og:image', content: image });
    tag('meta[property="og:locale"]', { property: 'og:locale', content: site.locale || 'en_US' });

    tag('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
    tag('meta[name="twitter:title"]', { name: 'twitter:title', content: site.title });
    tag('meta[name="twitter:description"]', { name: 'twitter:description', content: site.description || '' });
    tag('meta[name="twitter:image"]', { name: 'twitter:image', content: image });

    // Structured data, rebuilt from live content.
    const graph = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': `${url}/#person`,
          name: site.name || hero.name,
          jobTitle: hero.role,
          description: site.description,
          url: `${url}/`,
          ...(contact.email ? { email: `mailto:${contact.email}` } : {}),
          knowsAbout: skills.map((s) => s.name),
          sameAs: (contact.links || []).map((l) => l.url).filter(Boolean),
        },
        {
          '@type': 'WebSite',
          '@id': `${url}/#website`,
          url: `${url}/`,
          name: site.title,
          description: site.description,
          publisher: { '@id': `${url}/#person` },
          inLanguage: 'en',
        },
        ...projects.map((p) => ({
          '@type': 'CreativeWork',
          name: p.title,
          description: p.blurb,
          ...(p.url ? { url: p.url } : {}),
          ...(p.image ? { image: p.image } : {}),
          dateCreated: p.year,
          keywords: (p.tags || []).join(', '),
          creator: { '@id': `${url}/#person` },
        })),
      ],
    };

    let script = document.getElementById('ld-live');
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'ld-live';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(graph);
  }, [content]);

  return null;
}
