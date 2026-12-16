'use client';
import { useEffect } from 'react';
export default function Redirect({ slug }) {
  useEffect(() => { location.replace('/#profil-' + slug); }, [slug]);
  return <p style={{ padding: 24 }}>Redirection…</p>;
}
