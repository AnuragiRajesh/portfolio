import type { AppDefinition } from '../data/portfolio';

const PAGE_DESCRIPTIONS: Record<AppDefinition['id'], string> = {
  workspace:
    'Rajesh Anuragi is a Full-Stack Software Developer building responsive, data-backed web applications with React, Node.js, and PostgreSQL.',
  projects:
    'Explore full-stack project case studies by Rajesh Anuragi, including architecture decisions, system flows, technology, and implementation details.',
  career:
    'View Rajesh Anuragi’s software development experience across full-stack products, APIs, frontend systems, automation, and data workflows.',
  arsenal:
    'Explore the React, Node.js, Python, PostgreSQL, MongoDB, Angular, and TypeScript tools used by Rajesh Anuragi.',
  experiments:
    'Try interactive coding experiments and engineering demos from Rajesh Anuragi’s developer workspace.',
  connect:
    'Contact Rajesh Anuragi about software development roles, freelance work, collaborations, or full-stack product projects.',
};

function setMeta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = content;
}

function setLink(kind: string, href: string) {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="${kind}"]`);
  if (!element) {
    element = document.createElement('link');
    element.rel = kind;
    document.head.appendChild(element);
  }
  element.href = href;
}

export function updatePageSeo(app: AppDefinition) {
  const title =
    app.id === 'workspace'
      ? 'Rajesh Anuragi | Full-Stack Software Developer'
      : `${app.label.charAt(0)}${app.label.slice(1).toLowerCase()} — Rajesh Anuragi`;
  const description = PAGE_DESCRIPTIONS[app.id];
  const canonical = `${window.location.origin}${app.path === '/' ? '/' : app.path}`;
  const previewImage = `${window.location.origin}/og-preview-v3.png`;

  document.title = title;
  setMeta('name', 'description', description);
  setMeta('name', 'robots', 'index, follow');
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:type', 'website');
  setMeta('property', 'og:url', canonical);
  setMeta('property', 'og:image', previewImage);
  setMeta('property', 'og:image:width', '1200');
  setMeta('property', 'og:image:height', '630');
  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
  setMeta('name', 'twitter:image', previewImage);
  setLink('canonical', canonical);

  let structuredData = document.head.querySelector<HTMLScriptElement>(
    'script[type="application/ld+json"][data-portfolio-seo]',
  );
  if (!structuredData) {
    structuredData = document.createElement('script');
    structuredData.type = 'application/ld+json';
    structuredData.dataset.portfolioSeo = 'true';
    document.head.appendChild(structuredData);
  }

  structuredData.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        name: 'Rajesh Anuragi',
        url: canonical,
        jobTitle: 'Full-Stack Software Developer',
        sameAs: [
          'https://github.com/AnuragiRajesh',
          'https://www.linkedin.com/in/rajesh-anuragi-976256223/',
        ],
      },
      {
        '@type': 'WebSite',
        name: 'Rajesh Anuragi Portfolio',
        url: window.location.origin,
        description:
          'Portfolio and developer workspace for Rajesh Anuragi, Full-Stack Software Developer.',
      },
    ],
  });
}
