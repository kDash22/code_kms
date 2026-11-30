import type { MetadataRoute } from 'next';
import { event } from '../../data/event';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return event.productionUrl ? [{ url: new URL('/', event.productionUrl).href }] : [];
}
