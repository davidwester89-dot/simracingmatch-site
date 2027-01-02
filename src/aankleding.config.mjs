// Which picture goes with which page (see aankleding.mjs). First matching rule wins. Files: src/assets/img/kop/<name>.webp (960) and <name>-k.webp (480).
// Product cut-outs come from src/assets/img/rig and /home; photos ('foto-') from the site itself. New blog posts without a rule get 'setup'.
export const REGELS = [
  [/^\/$/, null], [/^\/(prints|rig-configurator)\//, null],
  [/^\/blog\/$/, 'foto-rig'], [/^\/contact\//, 'stuur'], [/^\/(privacy|disclaimer)\//, 'pedalen'],
  [/^\/wheel-bases\/$/, 'bases'], [/wheel-bases\/compare/, 'bases-drie'], [/torque/, 'kracht'], [/belt/, 'aandrijving'], [/moza/, 'foto-moza'],
  [/handbrake/, 'handrem'], [/seat/, 'stoel'], [/triple|p1x|gtsl/, 'cockpit'], [/gt1-evo-vs/, 'gt1'], [/cockpit/, 'cockpits'], [/gloves/, 'foto-handen'],
  [/asetek/, 'asetek'], [/pedal/, 'pedalen'], [/hs-pro|shifter/, 'shifter'], [/pxn-v10/, 'aandrijving'], [/under-500/, 'onder500'], [/headset/, 'headset'],
  [/button-box/, 'knoppen'], [/speakers/, 'speakers'], [/gifts|posters/, 'foto-posters'], [/expo/, 'foto-rig'], [/ps5/, 'foto-moza'], [/^\//, 'setup'],
];
export const MIDDEN = [];
export const SLOT = {
  overslaan: /^\/(privacy|disclaimer|prints|rig-configurator)\//,
  beeld: () => 'foto-rig',
  blok: (pad, base) => ({ kop: 'Not sure what fits your setup?', zin: 'Answer five short questions and see which wheel, pedals and cockpit suit your platform and budget.', knop: `<a class="btn" href="${base}/#setup-match" data-cta="slot_match" data-quiz="start">Find your setup</a>` }),
};
export const KAART_OVERSLAAN = /^\//;
export const EIGEN = {
  // Related guides: a small picture for every link in the list.
  na: (html, pad, beeld, beeldVoor) => html.replace(/(<ul class="related">)([\s\S]*?)(<\/ul>)/g, (_, a, b, c) => a + b.replace(/<li><a href="(\/[^"]+)">/g, (t, h) => { const n = beeldVoor(h); return n ? `${t}<!--a--><span class="lijstb${n.startsWith('foto') ? ' foto' : ''}">${beeld(n, { klein: true })}</span><!--/a-->` : t; }) + c),
};
