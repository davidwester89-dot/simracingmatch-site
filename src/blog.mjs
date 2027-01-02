import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { AUTEUR } from './auteurs.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, esc, ORG, AUTHOR, fmtDate, MATCH_CTA } from './layout.mjs';
import { renderMarkdown } from './markdown.mjs';
import { POST_IMAGES, figure } from './post-images.mjs';
import { amazonBlok } from './lib/partnerlinks.js';

// Card photo on /blog/: the post's own hero, else a product photo from the rig configurator (transparent cut-out).
const CARD_PIC = {
  'asetek-la-prima-vs-forte-vs-invicta': 'asetek-invicta-pedals', 'best-direct-drive-wheel-base-under-500': 'asetek-initium', 'best-sim-racing-gloves': 'pxn-wds',
  'best-sim-racing-handbrake': 'simsonn-hbpro', 'best-sim-racing-seat': 'simlab-s1enduro', 'best-direct-drive-wheel-for-xbox': 'asetek-dd10', 'pxn-v10-pro-vs-logitech-g923': 'pxn-v10', 'pxn-vd6-vs-thrustmaster-t598': 'pxn-vd6', 'pxn-v10-pro-review': 'pxn-v10', 'razer-headset-sim-racing': 'razer-bsv3',
  'sim-lab-gt1-evo-vs-gt1-pro': 'simlab-gt1evo', 'sim-racing-button-box': 'apex-rdxl', 'sim-racing-setup-cost': 'asetek-initium-bundle', 'simsonn-hs-pro-vs-sq-pro': 'simsonn-hspro', 'teufel-speakers-sim-racing': 'teufel-c25-21',
  'best-triple-monitor-stand-sim-racing': 'simlab-p1xpro', 'sim-lab-cockpit-comparison': 'simlab-gt1pro', 'sim-lab-gtsl-ultimate-vs-gtsl-pro': 'simlab-p1xpro', 'sim-racing-cockpit-guide': 'simlab-gt1evo',
};
const cardPic = (slug, n) => {
  const h = POST_IMAGES[slug]?.hero, f = CARD_PIC[slug] ? '' : h ? `blog/${h.file}-${n ? 600 : 900}` : slug === 'gifts-for-sim-racers' ? 'prints/hero' : `blog/ps5-moza-ps5-lineup-press-${n ? 600 : 900}`, load = n < 3 ? '' : ' loading="lazy"';
  if (f) return `<span class="card-pic"><img src="/img/${f}.webp" width="${f.startsWith('prints') ? 1280 : n ? 600 : 900}" height="${f.startsWith('prints') ? 896 : n ? 400 : 600}" alt=""${load} decoding="async"></span>`;
  const c = CARD_PIC[slug];
  return `<span class="card-pic"><img class="cut" src="/img/rig/${c}.webp" width="320" height="320" alt=""${load} decoding="async"></span>`;
};

/** Reading time from the real word count (≈220 words per minute). */
// FAQPage-schema uit de zichtbare "## FAQ"-sectie van een post (### vraag + antwoord). AEO, 17-12-2026.
function faqFromMd(md) {
  const m = md.match(/^##\s+(?:FAQ|Frequently asked questions)\s*$([\s\S]*?)(?=^##\s|(?![\s\S]))/mi);
  if (!m) return null;
  const items = [...m[1].matchAll(/^###\s+(.+?)\s*$([\s\S]*?)(?=^###\s|(?![\s\S]))/gm)]
    .map(([, q, a]) => [q.trim(), a.replace(/\{\{[^}]*\}\}/g, '').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '').replace(/\s+/g, ' ').trim()])
    .filter(([q, a]) => q && a);
  return items.length >= 2 ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) } : null;
}

export const readMin = (md) => Math.max(1, Math.round(md.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').split(/\s+/).filter((w) => w && !/^(\||-{3,})$/.test(w)).length / 220)); // table pipes/separators are not words

const POSTS_DIR = join(dirname(fileURLToPath(import.meta.url)), 'posts');

/** Parse YAML-like front-matter between --- lines. Keys: title, description, slug, datePublished, keyword (optional dateModified; optional updatedLine: true shows the Updated line also when it equals datePublished, as on the wheel base pages). */
export function parseFrontMatter(raw) {
  if (!raw.startsWith('---')) throw new Error('Post must start with --- front-matter');
  const end = raw.indexOf('\n---', 3);
  if (end < 0) throw new Error('Front-matter not closed');
  const fm = raw.slice(3, end).trim();
  const body = raw.slice(end + 4).replace(/^\n/, '');
  const meta = {};
  for (const line of fm.split('\n')) {
    const m = line.match(/^([a-zA-Z][a-zA-Z0-9_]*)\s*:\s*(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    meta[m[1]] = v;
  }
  for (const k of ['title', 'description', 'slug', 'datePublished']) {
    if (!meta[k]) throw new Error(`Missing front-matter key: ${k}`);
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(meta.slug)) throw new Error(`Invalid slug: ${meta.slug}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.datePublished)) throw new Error(`Invalid datePublished: ${meta.datePublished}`);
  return { meta, body };
}

export function loadPosts() {
  if (!existsSync(POSTS_DIR)) return [];
  const files = readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md')).sort();
  const posts = files.map((f) => {
    const { meta, body } = parseFrontMatter(readFileSync(join(POSTS_DIR, f), 'utf8'));
    return { ...meta, dateModified: meta.dateModified || meta.datePublished, body, file: f };
  });
  posts.sort((a, b) => (a.datePublished < b.datePublished ? 1 : a.datePublished > b.datePublished ? -1 : 0));
  return posts;
}

export function blogIndexPage(posts) {
  // Hub date: follows the hub's own body only (bodyOnlyHubs, l7.config). The cards show datePublished, so the newest
  // datePublished sets the visible Updated line and the sitemap lastmod; a later update of a post does not lift /blog/ (techronde 19-11).
  // HUB_BODY: last change of the hub's own body (a card's read time changed: gift guide + track prints 19-12).
  const HUB_BODY = '2026-12-27'; // 27-12: photo on every card; kaart race-track-posters (42 circuits) 26-12; SEO-ronde 20-12: kaarttitels/-meta en leestijden van de posts gewijzigd (was 19-12)
  const newest = [...posts.map((p) => p.datePublished), ...(posts.length ? [HUB_BODY] : [])].sort().at(-1);
  const updated = newest ? `<p class="muted">Updated <time datetime="${newest}">${fmtDate(newest)}</time></p>` : '';
  const list = posts.length
    ? `<ul class="blog-list">${posts.map((p, n) => `<li><a class="card" href="/blog/${p.slug}/">${cardPic(p.slug, n)}<div class="card-tx"><p class="meta"><time datetime="${p.datePublished}">${fmtDate(p.datePublished)}</time> · ${readMin(p.body)} min read</p><h2>${esc(p.title)}</h2><p class="muted">${esc(p.description)}</p><span class="more">Read article <span aria-hidden="true">→</span></span></div></a></li>`).join('')}</ul>`
    : `<p class="muted">No posts yet. Check back soon — or <a href="/#setup-match" data-cta="blog_empty_match" data-quiz="start">${MATCH_CTA}</a>.</p>`;
  return {
    path: '/blog/',
    title: 'Blog | SimracingMatch',
    h1: 'Blog',
    crumb: 'Blog',
    og: 'home',
    lastmod: newest,
    // L7 (SEO 23-11): every lastmod lift also as JSON-LD dateModified; hub dateModified = lastmod = visible Updated line.
    schema: newest ? [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Blog', url: `${SITE.domain}/blog/`, dateModified: newest, publisher: ORG, inLanguage: 'en' }] : [],
    description: 'Guides and explainers from SimracingMatch: sim racing setups, wheel bases and pedals — manufacturer data only, no invented scores.',
    hreflangNl: '',
    // Keep index out of sitemap until there is at least one post (thin otherwise).
    noindex: posts.length === 0,
    body: `<article class="prose blog-hub"><h1>Blog</h1><p class="lead">Practical guides for choosing sim racing gear. Specs and prices from manufacturers, with check dates.</p><p class="post-cta"><a href="/rig-configurator/" class="btn" data-cta="next_step">Build your rig in the configurator</a><a href="/blog/gifts-for-sim-racers/" data-cta="next_step">Gift ideas for sim racers</a><a href="/blog/best-direct-drive-wheel-base-under-500/" data-cta="next_step">Best direct drive base under €500</a></p><p>Here you find buying guides per platform, such as which direct drive wheel bases work on PS5, and news on new wheel bases, wheels and pedals with their prices and launch dates. Every post links to the manufacturer pages it is based on. Not sure where to start? <a href="/#setup-match" data-cta="blog_intro_match" data-quiz="start">${MATCH_CTA}</a>.</p>${list}${updated}</article>`,
  };
}

// Related guides (SEO 20-12): internal links within a topic cluster, so strong posts (P1X, PS5) lift the rest.
const CLUSTERS = [
  ['ps5-direct-drive-wheels-2026', 'best-direct-drive-wheel-base-under-500', 'pxn-v10-pro-review', 'moza-ford-mustang-gtd-wheel', 'simracing-expo-2026-announcements'],
  ['sim-lab-p1x-pro-vs-ultimate', 'sim-lab-gt1-evo-vs-gt1-pro', 'sim-lab-cockpit-comparison', 'sim-racing-cockpit-guide', 'sim-racing-setup-cost'],
  ['load-cell-pedals', 'asetek-la-prima-vs-forte-vs-invicta', 'simsonn-hs-pro-vs-sq-pro', 'sim-racing-button-box', 'razer-headset-sim-racing', 'teufel-speakers-sim-racing'],
];
const EXTRA = { 'sim-lab-gtsl-ultimate-vs-gtsl-pro': ['moza-ford-mustang-gtd-wheel', 'sim-lab-cockpit-comparison', 'sim-racing-button-box'], 'pxn-v10-pro-vs-logitech-g923': ['pxn-v10-pro-review', 'best-direct-drive-wheel-for-xbox', 'ps5-direct-drive-wheels-2026'], 'pxn-vd6-vs-thrustmaster-t598': ['best-direct-drive-wheel-base-under-500', 'ps5-direct-drive-wheels-2026', 'best-direct-drive-wheel-for-xbox'], 'best-direct-drive-wheel-for-xbox': ['best-direct-drive-wheel-base-under-500', 'pxn-v10-pro-review', 'ps5-direct-drive-wheels-2026'], 'gifts-for-sim-racers': ['race-track-posters', 'sim-racing-setup-cost', 'best-direct-drive-wheel-base-under-500'], 'race-track-posters': ['gifts-for-sim-racers', 'sim-racing-cockpit-guide', 'sim-racing-setup-cost'], 'best-sim-racing-gloves': ['load-cell-pedals', 'sim-racing-cockpit-guide', 'gifts-for-sim-racers'], 'best-sim-racing-handbrake': ['simsonn-hs-pro-vs-sq-pro', 'sim-racing-cockpit-guide', 'load-cell-pedals'], 'best-triple-monitor-stand-sim-racing': ['sim-lab-cockpit-comparison', 'sim-racing-cockpit-guide', 'sim-lab-gt1-evo-vs-gt1-pro'], 'best-sim-racing-seat': ['sim-racing-cockpit-guide', 'sim-lab-cockpit-comparison', 'best-triple-monitor-stand-sim-racing'] };
function related(slug, posts) {
  const bySlug = Object.fromEntries(posts.map((p) => [p.slug, p]));
  const c = CLUSTERS.find((x) => x.includes(slug)) || [];
  const i = c.indexOf(slug);
  const own = i < 0 ? (EXTRA[slug] || []) : [...c.slice(i + 1), ...c.slice(0, i)].slice(0, 3);
  const links = own.filter((s) => bySlug[s]).map((s) => [`/blog/${s}/`, bySlug[s].title]);
  links.push(c === CLUSTERS[1] ? ['/blog/load-cell-pedals/', bySlug['load-cell-pedals']?.title] : ['/wheel-bases/', 'Sim racing wheel bases: brands, torque and prices']);
  return `<h2>Related guides</h2><ul class="related">${links.filter(([, t]) => t).map(([h, t]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}</ul>`;
}

export function blogPostPages(posts) {
  return posts.map((p) => {
    const path = `/blog/${p.slug}/`;
    const imgs = POST_IMAGES[p.slug];
    const used = new Set();
    const html = renderMarkdown(p.body, imgs ? { afterH2: (t) => { const im = imgs.sections[t]; if (!im) return ''; used.add(t); return figure(im); } } : {});
    if (imgs) for (const k of Object.keys(imgs.sections)) if (!used.has(k)) throw new Error(`${p.slug}: no H2 "${k}" for its photo`);
    const htmlA = html.replace(/<p>\{\{amazon:([A-Z0-9,]+)\}\}<\/p>/g, (_, a) => amazonBlok(a.split(','), 'blog_amazon')); // {{amazon:ASIN,ASIN}} on its own line
    const hero = imgs?.hero ? figure(imgs.hero, { hero: true }) : '';
    return {
      path,
      title: p.title.length <= 60 ? p.title : p.title.slice(0, 57) + '…',
      // Prefer full title in H1 even if truncated in <title>
      h1: p.title.replace(/\s*\|\s*SimracingMatch\s*$/i, '') || p.title,
      crumb: p.title.replace(/\s*\|\s*SimracingMatch\s*$/i, ''),
      description: p.description,
      og: 'home',
      ogType: 'article',
      lastmod: p.dateModified,
      article: { date: p.datePublished, updated: p.dateModified },
      parents: [['/blog/', 'Blog']],
      hreflangNl: '',
      schema: [{
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: p.title,
        description: p.description,
        datePublished: p.datePublished,
        dateModified: p.dateModified,
        author: AUTHOR,
        publisher: ORG,
        mainEntityOfPage: SITE.domain + path,
        inLanguage: 'en',
        keywords: p.keyword || undefined,
        image: imgs?.hero ? SITE.domain + `/img/blog/${imgs.hero.file}.webp` : undefined,
      }, faqFromMd(p.body)].filter(Boolean),
      body: `<article class="article-body prose"><header class="article-head"><p class="meta"><span class="kicker">Blog</span><time datetime="${p.datePublished}">${fmtDate(p.datePublished)}</time>${p.dateModified !== p.datePublished || p.updatedLine === 'true' ? ` · Updated <time datetime="${p.dateModified}">${fmtDate(p.dateModified)}</time>` : ''} · ${readMin(p.body)} min read</p><h1>${esc(p.title.replace(/\s*\|\s*SimracingMatch\s*$/i, ''))}</h1>
<p class="src author">By ${AUTEUR}</p></header>
${hero}${htmlA}
${related(p.slug, posts)}
</article>`,
    };
  });
}
