import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const origin = 'https://agentuldevacante.ro';
const affiliateUrl = 'https://app.destine-holidays.ro/a/N2MxN2YxNmM2NzNjOTUzODA0ODc0NGU1MDllZmI2OWE';
const privateCode = process.env.ADV_PRIVATE_INTERNAL_CODE;
const failures = [];
const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const hasClass = (tag, name) => (tag?.attrs.class || '').split(/\s+/).includes(name);
const own = (object, key) => Object.hasOwn(object, key);

function attributes(source) {
  return Object.fromEntries([...source.matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)]
    .map(match => [match[1].toLowerCase(), match[2] ?? match[3] ?? match[4] ?? '']));
}

function parsePage(html) {
  // Ignore markup-like strings inside scripts/styles and HTML comments.
  const markup = html.replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(<(script|style)\b[^>]*>)[\s\S]*?<\/\2\s*>/gi, '$1</$2>');
  const tags = [];
  const stack = [];
  for (const match of markup.matchAll(/<(\/?)([a-z][\w:-]*)\b([^>]*)>/gi)) {
    const tag = match[2].toLowerCase();
    if (match[1]) {
      const index = stack.findLastIndex(item => item.tag === tag);
      if (index >= 0) {
        stack[index].closeStart = match.index;
        stack.length = index;
      }
      continue;
    }
    const item = { tag, attrs: attributes(match[3]), ancestors: [...stack], openEnd: match.index + match[0].length };
    tags.push(item);
    if (!voidTags.has(tag) && !/\/\s*$/.test(match[3])) stack.push(item);
  }
  const ids = new Map();
  const duplicates = new Set();
  for (const tag of tags) {
    if (!tag.attrs.id) continue;
    if (ids.has(tag.attrs.id)) duplicates.add(tag.attrs.id);
    ids.set(tag.attrs.id, tag);
  }
  const text = tag => markup.slice(tag.openEnd, tag.closeStart ?? tag.openEnd).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return { tags, ids, duplicates, text };
}

const names = (await fs.readdir(root)).filter(name => name.endsWith('.html')).sort();
const pages = new Map(await Promise.all(names.map(async name => {
  const html = await fs.readFile(path.join(root, name), 'utf8');
  return [name, { html, ...parsePage(html) }];
})));
const existsCache = new Map();

function check(name, condition, message) {
  if (!condition) failures.push(`${name}: ${message}`);
}

async function exists(file) {
  if (!existsCache.has(file)) existsCache.set(file, fs.stat(file).then(stat => stat.isFile(), () => false));
  return existsCache.get(file);
}

for (const [name, page] of pages) {
  const { tags, ids, duplicates, html } = page;
  check(name, tags.filter(tag => tag.tag === 'h1').length === 1, 'trebuie să existe exact un H1');
  check(name, tags.some(tag => tag.tag === 'body'), 'lipsește corpul HTML static');
  check(name, duplicates.size === 0, `ID-uri duplicate: ${[...duplicates].join(', ')}`);

  const headers = tags.filter(tag => tag.tag === 'header' && hasClass(tag, 'adv-site-header'));
  check(name, headers.length === 1, 'trebuie să existe un antet static .adv-site-header');
  const header = headers[0];
  const inHeader = tag => tag.ancestors.includes(header);
  const affiliateLinks = tags.filter(tag => tag.tag === 'a' && own(tag.attrs, 'data-affiliate-search'));
  const headerLink = affiliateLinks.find(tag => tag.attrs['data-affiliate-search'] === 'header');
  const mobileLink = affiliateLinks.find(tag => tag.attrs['data-affiliate-search'] === 'mobile_nav');
  check(name, headerLink && inHeader(headerLink), 'lipsește linkul de afiliere din antet');
  check(name, headerLink && !headerLink.ancestors.some(tag => hasClass(tag, 'adv-desktop-nav') || hasClass(tag, 'adv-mobile-nav')), 'linkul principal trebuie să rămână în afara meniurilor ascunse');
  check(name, tags.some(tag => tag.tag === 'nav' && hasClass(tag, 'adv-desktop-nav') && inHeader(tag)), 'lipsește navigația desktop');

  const mobileMenu = ids.get('adv-mobile-menu');
  const toggle = tags.find(tag => tag.tag === 'button' && own(tag.attrs, 'data-menu-toggle') && inHeader(tag));
  check(name, mobileMenu && hasClass(mobileMenu, 'adv-mobile-nav') && own(mobileMenu.attrs, 'data-mobile-nav'), 'lipsește meniul mobil adv-mobile-menu');
  check(name, toggle?.attrs['aria-controls'] === 'adv-mobile-menu' && toggle?.attrs['aria-expanded'] === 'false', 'butonul meniului trebuie legat prin aria-controls și inițial închis');
  check(name, mobileLink && mobileLink.ancestors.includes(mobileMenu), 'lipsește afilierea din meniul mobil');

  if (name !== 'politica-confidentialitate.html') {
    const cards = tags.filter(tag => hasClass(tag, 'vacation-search-card') || hasClass(tag, 'adv-affiliate-card'));
    check(name, cards.length > 0 && affiliateLinks.some(link => link.ancestors.some(tag => cards.includes(tag))), 'lipsește secțiunea de căutare cu link funcțional din conținut');
  }

  for (const link of affiliateLinks) {
    const placement = link.attrs['data-affiliate-search'] || '(fără poziție)';
    const rel = (link.attrs.rel || '').split(/\s+/);
    check(name, link.attrs.href === affiliateUrl, `afiliere ${placement}: URL/cod diferit de linkul verificat`);
    check(name, link.attrs.target === '_blank' && rel.includes('sponsored') && rel.includes('noopener'), `afiliere ${placement}: lipsesc target sau rel sponsored/noopener`);
    const description = [link.attrs['aria-label'] || '', ...(link.attrs['aria-describedby'] || '').split(/\s+/).filter(Boolean).map(id => {
      check(name, ids.has(id), `afiliere ${placement}: aria-describedby indică ID inexistent (${id})`);
      return ids.has(id) ? page.text(ids.get(id)) : '';
    })].join(' ');
    check(name, /fil[ăa]\s+nou[ăa]|new\s+tab/i.test(description), `afiliere ${placement}: lipsește descrierea filei noi`);
  }

  check(name, !/\bcod(?:ul)?\s+intern\b|\btreapt[ăa]\s*(?:\d+|trei)\b|\bpromoter\b/i.test(html), 'apar detalii interne despre colaborare');
  check(name, !/(?:comision[\wăâîșț]*[^<\r\n]{0,60}\d+(?:[.,]\d+)?\s*%|\d+(?:[.,]\d+)?\s*%[^<\r\n]{0,60}comision)/i.test(html), 'apare un procent de comision în pagina publică');
  if (privateCode) check(name, !html.includes(privateCode), 'apare identificatorul intern furnizat pentru verificare');

  for (const [index, script] of [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].entries()) {
    if (attributes(script[1]).type !== 'application/ld+json') continue;
    try { JSON.parse(script[2]); } catch (error) { failures.push(`${name}: JSON-LD bloc ${index + 1} invalid (${error.message})`); }
  }

  for (const tag of tags) {
    for (const attribute of ['href', 'src']) {
      const raw = tag.attrs[attribute];
      if (!raw || /^(?:data|mailto|tel|javascript):/i.test(raw)) continue;
      let url;
      try { url = new URL(raw.replaceAll('&amp;', '&'), `${origin}/${name}`); }
      catch { failures.push(`${name}: URL invalid în ${attribute} (${raw})`); continue; }
      if (url.origin !== origin) continue;
      let pathname;
      try { pathname = decodeURIComponent(url.pathname); }
      catch { failures.push(`${name}: cale URL invalidă (${raw})`); continue; }
      if (pathname.endsWith('/')) pathname += 'index.html';
      const target = path.resolve(root, '.' + pathname);
      if (!target.startsWith(root + path.sep)) { failures.push(`${name}: cale în afara site-ului (${raw})`); continue; }
      check(name, await exists(target), `resursă locală inexistentă: ${raw}`);
      if (url.hash && pathname.endsWith('.html')) {
        const targetPage = pages.get(path.relative(root, target).split(path.sep).join('/'));
        let fragment;
        try { fragment = decodeURIComponent(url.hash.slice(1)); }
        catch { failures.push(`${name}: fragment URL invalid (${raw})`); continue; }
        const namedAnchor = targetPage?.tags.some(item => item.tag === 'a' && item.attrs.name === fragment);
        check(name, targetPage?.ids.has(fragment) || namedAnchor, `ancoră inexistentă: ${raw}`);
      }
      if (name === '404.html' && attribute === 'src' && !raw.startsWith('/')) failures.push(`${name}: resursa ${raw} trebuie să fie relativă la rădăcină`);
      if (name === '404.html' && attribute === 'href' && /(?:\.html|assets\/)/.test(raw) && !raw.startsWith('/')) failures.push(`${name}: linkul ${raw} trebuie să funcționeze și pe adrese inexistente imbricate`);
    }
  }
}

if (failures.length) {
  console.error(`Afiliere: ${failures.length} problemă/probleme pe ${pages.size} pagini:\n${failures.map(message => `- ${message}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`Afiliere OK: ${pages.size} pagini, antete și meniuri mobile, URL verificat, accesibilitate, linkuri/ancore/resurse locale și JSON-LD.`);
  if (!privateCode) console.log('Identificatorul intern poate fi verificat separat prin ADV_PRIVATE_INTERNAL_CODE, fără a-l salva în surse.');
}
