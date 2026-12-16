import { createClient } from '@supabase/supabase-js';
import { slug as sl } from '../../../lib/db';
import Redirect from './Redirect';

async function find(s) {
  try {
    const c = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    const { data } = await c.from('profiles').select('name,info,photo');
    return data?.find(x => sl(x.name) === s);
  } catch { return null; }
}
export async function generateMetadata({ params }) {
  const { slug } = await params, p = await find(slug);
  if (!p) return {};
  const description = (p.info || '').slice(0, 150);
  return { title: p.name, description, openGraph: { title: p.name, description, images: [p.photo] }, twitter: { card: 'summary_large_image' } };
}
export default async function Page({ params }) { return <Redirect slug={(await params).slug} />; }
