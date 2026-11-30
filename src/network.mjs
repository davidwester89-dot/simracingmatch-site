// Netwerk-footer ("Also from us"). Alleen live match-sites.
// Niet: deze site zelf (networkFor), Goodfellas, vanlangenart.nl.
// Taglines Engels, 2–3 woorden, op de meta description van die site. Canonical URL zonder redirect.
export const NETWORK = [
  { naam: 'BoekhoudMatch', logo: 'Boekhoud<b>Match</b>.nl', url: 'https://boekhoudmatch.nl/', wat: 'Choose accounting software' },
  { naam: 'VerduurzaamMatch', logo: 'Verduurzaam<b>Match</b>.nl', url: 'https://verduurzaammatch.nl/', wat: 'Green your home' },
  { naam: 'ShopMatch', logo: 'Shop<b>Match</b>.nl', url: 'https://shopmatch.nl/', wat: 'Choose a webshop' },
  { naam: 'WarmtepompenMatch', logo: 'Warmtepompen<b>Match</b>.nl', url: 'https://warmtepompenmatch.nl/', wat: 'Choose heat pumps' },
  { naam: 'ThuisaccuMatch', logo: 'Thuisaccu<b>Match</b>.nl', url: 'https://thuisaccumatch.nl/', wat: 'Choose home batteries' },
  { naam: 'KassaMatch', logo: 'Kassa<b>Match</b>.nl', url: 'https://kassamatch.nl/', wat: 'Choose POS systems' },
  { naam: 'ToolMatch', logo: 'Tool<b>Match</b>.nl', url: 'https://toolmatch.nl/', wat: 'Choose AI tools' },
  { naam: 'SimracingMatch', logo: 'Simracing<span class="wm-match">match</span>.com', url: 'https://simracingmatch.com/', wat: 'Choose sim setup' },
];
export const networkFor = (self) => NETWORK.filter((s) => !s.url.includes(self));
