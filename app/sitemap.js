import { slug } from '../lib/db';
import { getCatalog } from '../lib/server';
import { SITE } from '../lib/site';

export const revalidate = 3600;

export default async function sitemap() {
  const now = new Date();
  const base = [{ url: `${SITE}/`, lastModified: now, changeFrequency: 'daily', priority: 1 }];
  try {
    const cat = await getCatalog();
    const profiles = cat.profiles
      .filter(p => p?.name)
      .map(p => ({
        url: `${SITE}/p/${slug(p.name)}`,
        lastModified: p.created_at ? new Date(p.created_at) : now,
        changeFrequency: 'weekly',
        priority: 0.7,
      }));
    return [...base, ...profiles];
  } catch {
    return base;
  }
}
