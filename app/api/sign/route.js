import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

// Signe un envoi Cloudinary, uniquement pour le compte admin connecté.
export async function POST(req) {
  const token = (req.headers.get('authorization') || '').replace('Bearer ', '');
  const c = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const { data } = await c.auth.getUser(token);
  if (!data?.user || data.user.email !== process.env.ADMIN_EMAIL) return Response.json({ error: 'Accès refusé' }, { status: 403 });
  const timestamp = Math.floor(Date.now() / 1000), folder = 'profils';
  const signature = crypto.createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`).digest('hex');
  return Response.json({ timestamp, folder, signature, apiKey: process.env.CLOUDINARY_API_KEY, cloud: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD });
}
