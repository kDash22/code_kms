import type { MetadataRoute } from 'next';
import { event } from '../../data/event';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  const origin = String(event.productionUrl);
  return {
    rules: { userAgent: '*', allow: '/' },
    ...(origin && { sitemap: new URL('/sitemap.xml', origin).href }),
  };
}
