import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const affiliateUrl = 'https://app.destine-holidays.ro/a/N2MxN2YxNmM2NzNjOTUzODA0ODc0NGU1MDllZmI2OWE';
const version = '20261205-home';
const pages = (await fs.readdir(root)).filter(name => name.endsWith('.html')).sort();
const destinations = {
  'antalya-vs-belek-vs-side-2026.html': 'Turcia',
  'ce-sa-vizitezi-in-antalya-2026.html': 'Turcia',
  'top-10-hoteluri-all-inclusive-antalya.html': 'Turcia',
  'top-10-hoteluri-all-inclusive-creta-2026.html': 'Grecia',
  'cat-costa-o-vacanta-in-grecia-2026.html': 'Grecia',
  'cele-mai-frumoase-plaje-din-thassos-2026.html': 'Grecia',
  'vacante-halkidiki-grecia-2026.html': 'Grecia',
  'vacante-bulgaria-cu-masina-craiova-2026.html': 'Bulgaria',
  'vacante-cipru-craiova-2026.html': 'Cipru',
  'vacante-hurghada-egipt-craiova-2026.html': 'Egipt',
  'vacante-tunisia-craiova-2026.html': 'Tunisia',
  'vacante-mallorca-palma-craiova-2026.html': 'Spania',
};

function searchLink(placement, className = '', label = 'Caută vacanțe online') {
  return `<a class="${className}" href="${affiliateUrl}" target="_blank" rel="sponsored noopener" data-affiliate-search="${placement}" aria-label="${label} pe Destine Holidays, prin link de afiliere, într-o filă nouă">${label}</a>`;
}

function header(name) {
  // Root-relative links also work when GitHub serves 404.html for nested paths.
  const prefix = name === '404.html' ? '/' : '';
  const links = [
    ['index.html', 'Acasă'],
    ['pachete-turistice.html', 'Oferte'],
    ['index.html#destinatii', 'Destinații'],
    ['index.html#ghiduri', 'Ghiduri'],
    ['despre-mine.html', 'Despre'],
  ];
  const navigation = links.map(([href, label]) => `<a href="${prefix}${href}"${href === name ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<!-- affiliate-header:start -->
<header class="adv-site-header" id="navbar">
  <div class="adv-header-inner">
    <a class="adv-brand" href="${prefix}index.html" aria-label="AgentulDeVacante.ro - Acasă"><img src="${prefix}assets/images/logo-mark.png" alt="" width="56" height="44" aria-hidden="true"><span>Agentul<span>DeVacante</span><small>.ro</small></span></a>
    <nav class="adv-desktop-nav" aria-label="Navigație principală">${navigation}</nav>
    <a class="adv-header-phone" href="tel:+40774171971" aria-label="Sună la 0774 171 971"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 3 4 5c-1 6 9 16 15 15l2-3-5-3-2 2c-3-1-5-3-6-6l2-2-3-5Z"/></svg><span>0774 171 971</span></a>
    ${searchLink('header', 'adv-header-search')}
    <button class="adv-menu-toggle" type="button" data-menu-toggle aria-controls="adv-mobile-menu" aria-expanded="false" aria-label="Deschide meniul">☰</button>
    <nav class="adv-mobile-nav" data-mobile-nav id="adv-mobile-menu" aria-label="Navigație mobilă">${navigation}${searchLink('mobile_nav')}<a href="${prefix}index.html#cerere-oferta">Cere ajutorul lui Robert</a><a href="tel:+40774171971">Sună: 0774 171 971</a></nav>
  </div>
</header>
<!-- affiliate-header:end -->`;
}

function contentCard(name) {
  const prefix = name === '404.html' ? '/' : '';
  const destination = destinations[name];
  const title = name === 'asigurare-calatorie-craiova.html' ? 'Cauți și o vacanță?' : name === '404.html' ? 'Continuă cu o căutare de vacanță' : destination ? `Caută o vacanță în ${destination}` : 'Caută vacanța potrivită pentru tine';
  const description = destination ? `Alege ${destination} ca destinație în platforma Destine Holidays, apoi selectează perioada, plecarea și călătorii. Linkul deschide căutarea generală; filtrele le alegi acolo.` : 'Alege destinația, perioada, plecarea și călătorii direct în platforma Destine Holidays. Dacă vrei să discutăm variantele, îmi poți trimite o cerere personalizată.';
  const historical = !['404.html', 'despre-mine.html', 'asigurare-calatorie-craiova.html'].includes(name);
  return `<!-- affiliate-card:start -->
<aside class="adv-affiliate-card" aria-labelledby="adv-search-title">
  <span class="adv-card-kicker">Căutare online · Destine Holidays</span>
  <h2 id="adv-search-title">${title}</h2>
  <p>${description}</p>
  ${historical ? '<p class="adv-historical-note">Informațiile din ghidurile pentru sezonul 2026 sunt de reconfirmat. Tarifele, zborurile și facilitățile menționate nu reprezintă o ofertă actuală confirmată.</p>' : ''}
  <div class="adv-card-actions">${searchLink('content', 'adv-search-button')}<a class="adv-help-link" href="${prefix}index.html#cerere-oferta">Cere ajutorul lui Robert</a></div>
  <p class="adv-card-disclosure">Se deschide pe Destine Holidays într-o filă nouă. Link de afiliere: rezervările pornite prin el pot fi asociate profilului meu.</p>
</aside>
<!-- affiliate-card:end -->`;
}

for (const name of pages) {
  const file = path.join(root, name);
  let html = await fs.readFile(file, 'utf8');
  const hadModernHeader = html.includes('class="site-header"');
  const isLegacy = !/class="site-v2\b/.test(html);
  const newHeader = header(name);
  if (html.includes('<!-- affiliate-header:start -->')) {
    html = html.replace(/<!-- affiliate-header:start -->[\s\S]*?<!-- affiliate-header:end -->/, newHeader);
  } else if (hadModernHeader) {
    html = html.replace(/<header\b[^>]*>[\s\S]*?<\/header>/i, newHeader);
  } else if (/<nav\b/i.test(html)) {
    html = html.replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/i, newHeader);
  } else {
    html = html.replace(/(<body\b[^>]*>)/i, `$1\n${newHeader}`);
  }
  html = html.replace(/<body\b([^>]*)>/i, (match, attributes) => {
    const classes = new Set((attributes.match(/class="([^"]*)"/)?.[1] || '').split(/\s+/).filter(Boolean));
    classes.add('has-affiliate-header');
    if (isLegacy) classes.add('legacy-content');
    if (name === '404.html') classes.add('error-page');
    const otherAttributes = attributes.replace(/\s*class="[^"]*"/, '');
    return `<body${otherAttributes} class="${[...classes].join(' ')}">`;
  });
  if (!html.includes('class="skip-link"')) html = html.replace(/(<body\b[^>]*>)/i, '$1\n<a class="skip-link" href="#main">Sari la conținut</a>');
  if (!/<main\b/i.test(html)) {
    if (/<article\b/i.test(html)) {
      html = html.replace(/<article\b/i, '<main id="main"><article').replace(/<\/article>/i, '</article></main>');
    } else {
      html = html.replace('<!-- affiliate-header:end -->', '<!-- affiliate-header:end -->\n<main id="main">');
      html = /<footer\b/i.test(html) ? html.replace(/<footer\b/i, '</main>\n<footer') : html.replace(/<script>\s*const movedPages/i, '</main>\n<script>\n  const movedPages');
    }
  } else {
    html = html.replace(/<main>/i, '<main id="main">');
  }
  if (!['index.html', 'pachete-turistice.html', 'politica-confidentialitate.html'].includes(name)) {
    const card = contentCard(name);
    if (html.includes('<!-- affiliate-card:start -->')) {
      html = html.replace(/<!-- affiliate-card:start -->[\s\S]*?<!-- affiliate-card:end -->/, card);
    } else if (name === '404.html') {
      html = html.replace('<div class="links">', `${card}\n<div class="links">`);
    } else if (name === 'despre-mine.html') {
      html = html.replace('</main>', `<div class="container adv-card-container">${card}</div></main>`);
    } else if (/<article\b/i.test(html)) {
      const bodyStart = html.indexOf('<main');
      const before = html.slice(0, bodyStart);
      const body = html.slice(bodyStart);
      html = before + body.replace(/<h2\b/i, `${card}\n<h2`);
    } else {
      html = html.replace(/<\/section>/i, `</section>\n<div class="adv-card-container">${card}</div>`);
    }
  }
  html = html.replaceAll('index.html#contact', 'index.html#cerere-oferta').replaceAll('index.html#servicii', 'index.html#destinatii');
  html = html.replace(/(assets\/css\/site\.css)(?:\?[^"\s]*)?/g, `$1?v=${version}`);
  html = html.replace(/(assets\/js\/site\.js)(?:\?[^"\s]*)?/g, `$1?v=${version}`);
  html = html.replace(/^[ \t]+(?=\r?$)/gm, '');
  await fs.writeFile(file, html);
}
console.log(`Afiliere sincronizată: ${pages.length} pagini, antet desktop/mobil și linkuri HTML directe.`);
