import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const version = '20261205-design2';
const origin = 'https://agentuldevacante.ro';
const names = (await fs.readdir(root)).filter(name => name.endsWith('.html') && name !== 'index.html').sort();
const home = await fs.readFile(path.join(root, 'index.html'), 'utf8');
const imageMap = JSON.parse(await fs.readFile(path.join(root, 'assets/images/pages/image-map.json'), 'utf8'));
const dock = home.match(/<div\b[^>]*class="social-dock"[^>]*>[\s\S]*?<\/div>/)?.[0];
assert.ok(dock && (dock.match(/class="social-btn /g) || []).length === 4, 'Homepage-ul trebuie să conțină cele patru butoane sociale.');

const text = html => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const decode = value => value.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'");
const footerPattern = /<footer\b[^>]*>[\s\S]*?<\/footer>/i;
const footerMarkers = /<!-- shared-footer:start -->\s*([\s\S]*?)\s*<!-- shared-footer:end -->/;
const dockMarkers = /<!-- shared-social:start -->\s*[\s\S]*?\s*<!-- shared-social:end -->/;

function anchors(html) {
  return [...html.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)]
    .map(match => ({ href: decode(match[1]), label: text(match[2]) }));
}

function internalLinks(html) {
  const found = new Map();
  for (const link of anchors(html)) {
    let url;
    try { url = new URL(link.href, origin + '/'); } catch { continue; }
    if (url.origin === origin && link.label && !found.has(link.href)) found.set(link.href, link);
  }
  return [...found.values()];
}

function footerNotes(html) {
  // Keep the existing price, professional-qualification and revision notes.
  // The shared role disclosure is generated separately and is never duplicated.
  const withoutDisclosure = html.replace(/<aside\b[^>]*class="[^"]*\brole-disclosure\b[^"]*"[^>]*>[\s\S]*?<\/aside>/gi, '');
  return [...new Set([...withoutDisclosure.matchAll(/<(p|small|span)\b[^>]*>([^<>]*)<\/\1>/gi)]
    .map(match => text(match[2]))
    .filter(note => /^(?:Preț|Pregătire profesională|Politică revizuită)/i.test(note)))];
}

function sharedFooter(name, original) {
  const prefix = name === '404.html' ? '/' : '';
  const commonHrefs = new Set([`${prefix}index.html`, `${prefix}despre-mine.html`, `${prefix}politica-confidentialitate.html`]);
  const related = internalLinks(original).filter(link => !commonHrefs.has(link.href));
  const notes = footerNotes(original);
  return `<!-- shared-footer:start -->
<footer class="inner-footer"><div class="inner-shell">
  <div class="inner-footer-main"><a class="inner-footer-brand" href="${prefix}index.html"><img src="${prefix}assets/images/logo-mark.png" alt="" width="56" height="44" aria-hidden="true"><span>AgentulDeVacante.ro</span></a><p>Consultanță personalizată · Căutare prin Destine Holidays</p></div>
  <nav class="inner-footer-links" aria-label="Contact și informații"><a href="tel:+40774171971">0774 171 971</a><a href="mailto:contact@agentuldevacante.ro">contact@agentuldevacante.ro</a><a href="${prefix}despre-mine.html">Despre Robert</a><a href="${prefix}politica-confidentialitate.html">Confidențialitate</a><button type="button" data-cookie-settings>Setări cookie</button></nav>
  ${related.length ? `<nav class="inner-footer-related" aria-label="Mai multe pagini utile">${related.map(link => `<a href="${escape(link.href)}">${link.label}</a>`).join('')}</nav>` : ''}
  ${notes.map(note => `<p class="inner-footer-note">${note}</p>`).join('\n  ')}
  <aside class="role-disclosure" aria-label="Rolul site-ului"><p>AgentulDeVacante.ro este site-ul personal de promovare al lui Stoica Robert Iulian și nu este agenție de turism. Pachetele se contractează prin Destine Holidays sau agenția indicată în oferta finală. Organizatorul, serviciile, prețul și condițiile se confirmă înainte de rezervare.</p></aside>
  <p class="inner-copyright">© 2026 AgentulDeVacante.ro · Stoica Robert Iulian</p>
</div></footer>
<!-- shared-footer:end -->`;
}

function removeSearchBoilerplate(html) {
  html = html.replace(/\s*<p\b[^>]*class="[^"]*\b(?:affiliate-disclosure|home-affiliate-note|adv-card-disclosure|partner-search-note)\b[^"]*"[^>]*>[\s\S]*?<\/p>/gi, '');
  // Oferte had its new-tab cue in a visible paragraph. Move that cue into the
  // link's accessible name before removing its obsolete aria-describedby.
  return html.replace(/<a\b[^>]*\bdata-affiliate-search="[^"]*"[^>]*>/gi, tag => {
    if (!/\baria-describedby="(?:offers-partner-note|home-partner-note)"/.test(tag)) return tag;
    const updated = tag.replace(/\s+aria-describedby="(?:offers-partner-note|home-partner-note)"/, '');
    return /\baria-label=/.test(updated) ? updated : updated.replace(/>$/, ' aria-label="Caută vacanțe online pe Destine Holidays, prin link de afiliere, într-o filă nouă">');
  });
}

function articleHero(html) {
  if (/class="inner-article-hero"/.test(html) || !/<body\b[^>]*class="[^"]*\blegacy-content\b/.test(html)) return html;
  return html.replace(/(<main\b[^>]*>\s*<article\b[^>]*>)([\s\S]*?<\/h1>)/i, (match, opening, preamble) => {
    // Two older templates put the image/meta in article-header after the H1.
    // Reopen that existing wrapper below the new masthead so its closing div
    // remains balanced, and the image/meta stay in the white reading column.
    let tailOpening = '';
    const hero = preamble.replace(/<div\b[^>]*class="article-header"[^>]*>/i, tag => { tailOpening = tag; return ''; });
    return `${opening}\n<div class="inner-article-hero">${hero}</div>${tailOpening ? `\n${tailOpening}` : ''}`;
  });
}

function localImages(html) {
  return html.replace(/<img\b[^>]*\bsrc="([^"]+)"[^>]*\/?\s*>/gi, (tag, src) => {
    const image = imageMap[decode(src)];
    if (!image) return tag;
    let updated = tag.replace(/src="[^"]*"/, `src="${image.fallback}"`)
      .replace(/alt="[^"]*"/, `alt="${escape(image.recommendedAlt)}"`)
      .replace(/\s+(?:width|height|loading|decoding|fetchpriority)="[^"]*"/g, '')
      .replace(/\/?\s*>$/, ` width="${image.width}" height="${image.height}" loading="eager" decoding="async" fetchpriority="high">`);
    return `<picture class="inner-photo"><source type="image/webp" srcset="${image.webpSrcset}" sizes="(max-width:680px) calc(100vw - 32px), 880px">${updated}</picture>`;
  });
}

function transform(name, original) {
  const prefix = name === '404.html' ? '/' : '';
  let html = localImages(removeSearchBoilerplate(original));
  html = html.replace(/<body\b([^>]*)>/i, (tag, attrs) => {
    const classes = new Set((attrs.match(/class="([^"]*)"/)?.[1] || '').split(/\s+/).filter(Boolean));
    classes.add('inner-v4');
    if (/\blegacy-content\b/.test(attrs) && /<main\b[^>]*>\s*<article\b/i.test(html)) classes.add('inner-article');
    if (['charter-craiova.html', 'vacante-last-minute-craiova.html'].includes(name)) classes.add('inner-landing');
    return `<body${attrs.replace(/\s*class="[^"]*"/, '')} class="${[...classes].join(' ')}">`;
  });
  html = html.replace(/<meta\b(?=[^>]*\bname="viewport")[^>]*>/i, '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">');
  if (/<meta\b(?=[^>]*\bname="theme-color")[^>]*>/i.test(html)) html = html.replace(/<meta\b(?=[^>]*\bname="theme-color")[^>]*>/i, '<meta name="theme-color" content="#36447a">');
  else html = html.replace(/<\/head>/i, '<meta name="theme-color" content="#36447a">\n</head>');
  html = html.replace(/\s*<link\b[^>]*href="https:\/\/fonts\.(?:googleapis|gstatic)\.com[^\"]*"[^>]*\/?\s*>/gi, '');
  html = html.replace(/\s*<link\b[^>]*href="\/?assets\/css\/pages\.css(?:\?[^\"]*)?"[^>]*>/gi, '');
  const css = `<link rel="stylesheet" href="${prefix}assets/css/pages.css?v=${version}">`;
  assert.ok(/<link\b[^>]*href="\/?assets\/css\/site\.css(?:\?[^\"]*)?"[^>]*>/i.test(html), `${name}: site.css lipsește.`);
  html = html.replace(/(<link\b[^>]*href="\/?assets\/css\/site\.css(?:\?[^\"]*)?"[^>]*>)/i, `$1\n  ${css}`);
  html = html.replace(/(assets\/js\/site\.js)(?:\?[^"\s]*)?/g, `$1?v=${version}`);
  html = articleHero(html);

  const previousFooter = html.match(footerMarkers)?.[1] || html.match(footerPattern)?.[0] || '';
  const footer = sharedFooter(name, previousFooter);
  if (footerMarkers.test(html)) html = html.replace(footerMarkers, footer);
  else if (footerPattern.test(html)) html = html.replace(footerPattern, footer);
  else html = html.replace(/<\/body>/i, `${footer}\n</body>`);

  // Keep the original related-reading block, placed outside the footer markers.
  const footerEnd = html.search(/<\/footer>/i);
  if (footerEnd >= 0) {
    const split = footerEnd + '</footer>'.length;
    const afterFooter = html.slice(split);
    const relatedPattern = /<div\b[^>]*class="related-articles"[^>]*>[\s\S]*?<\/div>\s*<\/div>/gi;
    const related = afterFooter.match(relatedPattern) || [];
    if (related.length) html = html.slice(0, split).replace('<!-- shared-footer:start -->', `${related.join('\n')}\n<!-- shared-footer:start -->`) + afterFooter.replace(relatedPattern, '');
  }

  html = html.replace(new RegExp(`\\s*${dockMarkers.source}\\s*`), '\n');
  html = html.replace(/\s*<div\b[^>]*class="social-dock"[^>]*>[\s\S]*?<\/div>/gi, '');
  html = html.replace(/\s*<\/body>/i, `\n<!-- shared-social:start -->\n${dock}\n<!-- shared-social:end -->\n</body>`);
  return html.replace(/^[ \t]+(?=\r?$)/gm, '').replace(/(?:\r?\n){3,}/g, '\n\n');
}

let changed = 0;
for (const name of names) {
  const file = path.join(root, name);
  const before = await fs.readFile(file, 'utf8');
  const after = transform(name, before);
  const main = html => html.match(/<main\b[\s\S]*?<\/main>/i)?.[0]
    .replace(/\s*<div\b[^>]*class="social-dock"[^>]*>[\s\S]*?<\/div>/gi, '');
  const expectedMain = main(articleHero(localImages(removeSearchBoilerplate(before))));
  assert.equal(main(after).replace(/\s+/g, ' '), expectedMain.replace(/\s+/g, ' '), `${name}: conținutul principal s-a modificat neașteptat.`);
  for (const pattern of [/<h1\b[^>]*>[\s\S]*?<\/h1>/gi, /<title\b[^>]*>[\s\S]*?<\/title>/gi, /<link\b[^>]*rel="canonical"[^>]*>/gi, /<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi]) {
    assert.deepEqual(after.match(pattern), before.match(pattern), `${name}: H1, metadate sau JSON-LD alterate.`);
  }
  const originalFooter = before.match(footerPattern)?.[0] || '';
  const finalFooter = after.match(footerPattern)?.[0] || '';
  for (const { href } of internalLinks(originalFooter)) {
    assert.ok(anchors(finalFooter).some(link => link.href === href), `${name}: link intern de footer pierdut: ${href}`);
  }
  const related = html => [...html.matchAll(/<div\b[^>]*class="related-articles"[^>]*>[\s\S]*?<\/div>\s*<\/div>/gi)].map(match => match[0]);
  assert.deepEqual(related(after), related(before), `${name}: secțiune de articole recomandate alterată.`);
  const repeated = transform(name, after);
  if (repeated !== after) {
    let index = 0;
    while (index < after.length && after[index] === repeated[index]) index++;
    throw new Error(`${name}: sincronizarea nu este idempotentă la ${index}: ${JSON.stringify(after.slice(index - 60, index + 90))} / ${JSON.stringify(repeated.slice(index - 60, index + 90))}`);
  }
  if (after !== before) { await fs.writeFile(file, after); changed++; }
}
console.log(`Design sincronizat: ${names.length} pagini secundare, ${changed} modificate; conținutul, H1, metadatele și linkurile interne păstrate.`);
