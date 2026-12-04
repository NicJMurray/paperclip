const file = /\.(?:avif|gif|heic|jpe?g|png|svg|webp)(?:\?.*)?$/i;
const tracker = /^(?:utm_.+|fbclid|gclid|igshid|ref|ref_src|si|shareType)$/i;
const compact = s => String(s ?? '').trim().replace(/\s+/g, ' ');
const normalized = s => compact(s).toLocaleLowerCase();

function comparisonURL(text) {
  try {
    const u = new URL(text.replace(/[),.;]+$/, ''));
    if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password) return '';
    u.hash = '';
    for (const name of [...u.searchParams.keys()]) if (tracker.test(name)) u.searchParams.delete(name);
    u.searchParams.sort();
    return u.href.replace(/\/$/, '');
  } catch { return ''; }
}

export function displayTitle(item, url) {
  const title = compact(item.title);
  if (!url) return title || 'A small discovery';
  if (title && !comparisonURL(title) && !((item.kind === 'image' || !item.file_url) && file.test(title))) return title;
  const host = url.hostname.replace(/^www\./, '');
  try {
    const slug = decodeURIComponent(url.pathname.split('/').filter(Boolean).at(-1) ?? '')
      .replace(/\.(?:html?|aspx|php)$/i, '').replace(/[-_]+/g, ' ').trim();
    if (slug.length <= 110 && slug.split(' ').filter(w => /^[\p{L}]{2,}$/u.test(w)).length >= 3) {
      return slug.charAt(0).toUpperCase() + slug.slice(1);
    }
  } catch {}
  return 'Saved link from ' + host;
}

export function displaySummary(item, url, title) {
  const original = String(item.summary ?? '').trim();
  if (!original || !url) return original;
  const key = comparisonURL(url.href);
  const cleaned = original.replace(/\s+(https?:\/\/[^\s<>]+)(?:\s+via\s+@[\w.]+)?\s*$/i,(whole,link)=>comparisonURL(link)===key?'':whole).trim();
  if (comparisonURL(cleaned)===key || [title, item.title].some(t=>normalized(t)===normalized(cleaned))) return '';
  return cleaned;
}
