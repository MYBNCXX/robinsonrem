import { createClient } from '@supabase/supabase-js';
export const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://x.supabase.co', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'x');
export const money = n => Number(n).toLocaleString('fr-FR') + ' FCFA';
export const ok = r => { if (r.error) throw r.error; return r.data; };
export const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
