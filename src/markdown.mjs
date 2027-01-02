import { esc, MATCH_LIVE } from './layout.mjs';
import { partnerVendor, bTekstlink, knop } from './lib/partnerlinks.js';
import { PTAG } from './wheelbases.mjs';

const MATCH_HASH = '/#setup-match';
const RIG_PATH = '/rig-configurator/';

/** Link HTML. External https → rel=noopener. Root-relative (/..., /#...) stay root-relative here;
 *  layout() runs withBase() over the whole page, so the BASE prefix (preview) is added exactly once.
 *  Links to the setup match carry data-quiz/data-cta so consent.js sends quiz_start. */
function link(text, href, cls) {
  if (href.startsWith('/')) {
    const quiz = href === MATCH_HASH ? ' data-cta="blog_match" data-quiz="start"' : '';
    return `<a href="${href}"${cls ? ` class="${cls}"` : ''}${quiz}>${text}</a>`;
  }
  const vendor = partnerVendor(href.replace(/&amp;/g, '&'));
  if (vendor) return `<a href="${href}" rel="sponsored nofollow noopener" data-vendor="${vendor}" data-cta="outbound">${text}</a>`;
  return `<a href="${href}" rel="noopener">${text}</a>`;
}

const LINK_RE = /\[([^\]]+)\]\(((?:https?:\/\/|\/)[^)\s]*)\)/g;

/** Minimal markdown → HTML for blog posts. Supports: # ## ###, paragraphs, **bold**, *italic*, [text](url) with https or root-relative URLs, lists, `code`. */
export function renderMarkdown(md, { afterH2, matchLive = MATCH_LIVE } = {}) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;
  const inline = (s) => esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(LINK_RE, (m, t, h) => link(t, h))
    .replace(/\{\{tekstlink:([a-z]+)(?:@([a-z0-9]+))?(?:\|([^}]+))?\}\}/g, (m, v, prod, t) => bTekstlink(v, t, prod)) // B: existing word, see partnerlinks.js
    .replace(/\{\{ptag\}\}/g, PTAG) // 'Official Partner' tag (label via CSS) right after a paying partner's name
    .replace(/\{\{knop:([^;}]+);([^}]+)\}\}/g, (m, label, href) => { // partner button in a table row (Dave 3-12): only approved partner links
      const h = href.replace(/&amp;/g, '&');
      // Asetek (GoAffPro, B programme): a product deep link with ?aff=SIMRACINGMATCH also gets a table button (Dave 3-12).
      const vendor = partnerVendor(h) || (/^https:\/\/www\.asetek\.com\/simsports\/(?:product|product-category)\/[a-z0-9-]+\/\?aff=SIMRACINGMATCH$/.test(h) ? 'asetek' : '');
      if (!vendor) throw new Error(`{{knop}} needs an approved partner link: ${h}`);
      return knop(href, 'blog_table', { partner: true, label, vendor, cls: 'btn' });
    });

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (line.startsWith('### ')) { out.push(`<h3>${inline(line.slice(4))}</h3>`); i++; continue; }
    if (line.startsWith('## ') || line.startsWith('# ')) { // H1 comes from the template
      const t = line.replace(/^#{1,2} /, '');
      out.push(/^sources$/i.test(t.trim()) ? `<h2 class="src-h">${inline(t)}</h2>` : `<h2>${inline(t)}</h2>`);
      if (afterH2 && line.startsWith('## ')) { const extra = afterH2(t.trim()); if (extra) out.push(extra); }
      i++; continue;
    }
    if (line.startsWith('|')) { // simple table: header row, separator row, body rows (first column = row header)
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) { rows.push(lines[i].trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'))); i++; }
      const [head, , ...body] = rows;
      out.push(`<div class="table-wrap" tabindex="0" role="region" aria-label="Table: ${esc(head[0])}"><table><thead><tr>${head.map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c, k) => (k === 0 ? `<th scope="row">${inline(c)}</th>` : `<td>${inline(c)}</td>`)).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (/^[-*] /.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*] /.test(lines[i])) { items.push(`<li>${inline(lines[i].slice(2))}</li>`); i++; }
      out.push(`<ul>${items.join('')}</ul>`);
      continue;
    }
    if (/^\d+\. /.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) { items.push(`<li>${inline(lines[i].replace(/^\d+\. /, ''))}</li>`); i++; }
      out.push(`<ol>${items.join('')}</ol>`);
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^#{1,3} /.test(lines[i]) && !/^[-*] /.test(lines[i]) && !lines[i].startsWith('|')) { para.push(lines[i]); i++; }
    const text = para.join(' ');
    // A paragraph made only of internal links that starts with the setup match → CTA box.
    const only = [...text.matchAll(LINK_RE)];
    if (only.length && only[0][2] === MATCH_HASH && text.replace(LINK_RE, '').replace(/[\s·|]/g, '') === '') {
      // Match nog niet live: blog-link als hoofdknop, match-link als 'Preview the 5 questions' (audit 20-10, F2).
      const items = matchLive || only.length < 2 ? only : [...only.slice(1), only[0]];
      out.push(`<p class="post-cta">${items.map(([, t, h], n) => link(esc(h === MATCH_HASH && !matchLive ? 'Preview the 5 questions' : t), h, n === 0 ? 'btn' : '')).join('')}</p>`);
      continue;
    }
    // Next-step box (6-12): a paragraph made only of internal links that starts with the rig configurator.
    if (only.length && only[0][2] === RIG_PATH && only.every(([, , h]) => h.startsWith('/')) && text.replace(LINK_RE, '').replace(/[\s·|]/g, '') === '') {
      out.push(`<p class="post-cta">${only.map(([, t, h], n) => `<a href="${h}"${n === 0 ? ' class="btn"' : ''} data-cta="next_step">${esc(t)}</a>`).join('')}</p>`);
      continue;
    }
    out.push(`<p>${inline(text)}</p>`);
  }
  return out.join('\n');
}
