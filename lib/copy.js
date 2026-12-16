/** Copie un texte dans le presse-papiers (avec repli pour les navigateurs / contextes restrictifs). */
export async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await Promise.race([
        navigator.clipboard.writeText(text),
        new Promise((_, reject) => setTimeout(() => reject(Error('timeout')), 900)),
      ]);
      return true;
    }
  } catch {}
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta); ta.select();
    const done = document.execCommand('copy');
    ta.remove();
    return done;
  } catch { return false; }
}
