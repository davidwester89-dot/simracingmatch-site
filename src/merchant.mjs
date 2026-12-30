// Google Shopping: one list of poster variants feeds both the product file for Merchant Center (FEED_PATH, fetched daily)
// and the product data (JSON-LD) on every circuit page. Same id, price and link in both, or Google rejects the product.
// Prices come from lib/poster.js. Delivery and returns must match the shop terms (src/shop-terms.mjs) and the settings in Merchant Center.
import { readFileSync } from 'node:fs';
import { SITE } from './layout.mjs';
import { STYLES, SIZES, FRAMES, COUNTRIES, priceFor } from './lib/poster.js';

export const FEED_PATH = 'merchant/google-shopping.xml';
const TRACKS = JSON.parse(readFileSync(new URL('./data/tracks.json', import.meta.url), 'utf8'));
const COLOR = { night: 'Black', paper: 'Cream', kerb: 'Red/Cream', racing: 'Green' };
const LOOK = { night: 'white line on black', paper: 'black line on cream', kerb: 'red-and-white kerb line on cream', racing: 'cream line on racing green' };
const FRAME_COLOR = { black: 'Black', white: 'White/Black', oak: 'Brown/Black' };
const FRAME_NAME = { black: 'Black', white: 'White', oak: 'Natural Wood' };
const page = (t) => `${SITE.domain}/prints/${t.id}/`;
const groupId = (t) => `srm-print-${t.id}`;

// 12 posters without a frame (4 styles x 3 sizes) and 9 framed (3 frames x 3 sizes, Night style: the only style with a framed picture).
export function posterVariants(t) {
  const out = [];
  const add = (style, frame, size) => {
    const framed = frame !== 'none', cm = SIZES[size].label.replace('×', 'x');
    out.push({
      id: `${groupId(t)}-${style}-${size}${framed ? '-' + frame : ''}`, framed, size: cm, price: priceFor(size, frame),
      color: framed ? FRAME_COLOR[frame] : COLOR[style], material: framed ? 'Wood/Plexiglass/Paper' : 'Paper',
      title: framed ? `Framed ${t.title} Circuit Poster, ${FRAME_NAME[frame]} Frame, ${cm}` : `${t.title} Circuit Poster, ${STYLES[style].label} Style, ${cm}`,
      link: `${page(t)}?size=${size}&style=${style}&frame=${frame}`,
      image: `${SITE.domain}/img/prints/${framed ? `framed/${t.id}-${frame}` : `${t.id}-${style}`}.webp`,
      description: `Minimalist poster of the ${t.title} race track in ${t.country}, drawn from real track coordinates: ${LOOK[style]}, with the circuit name, coordinates${t.length_m ? ', lap length' : ''} and start/finish line. `
        + (framed ? `Printed on 200 g/m² matte paper and delivered in a ${FRAMES[frame].label.toLowerCase()} made of pine with a plexiglass front, ready to hang. Hanging kit included. ` : 'Printed on 200 g/m² matte paper, without frame. ')
        + `Size ${cm} (${SIZES[size].in.replace('×', 'x')}). Printed to order close to you.`,
    });
  };
  for (const style of Object.keys(STYLES)) for (const size of Object.keys(SIZES)) add(style, 'none', size);
  for (const frame of Object.keys(FRAME_COLOR)) for (const size of Object.keys(SIZES)) add('night', frame, size);
  return out;
}

const days = (min, max) => ({ '@type': 'QuantitativeValue', minValue: min, maxValue: max, unitCode: 'DAY' });

export function posterGraph(t) {
  const url = page(t), ship = { '@id': `${url}#shipping` }, returns = { '@id': `${url}#returns` };
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'ProductGroup', '@id': `${url}#product`, name: `${t.title} circuit poster`, url, productGroupID: groupId(t), brand: { '@type': 'Brand', name: SITE.name },
      description: `Minimalist poster of the ${t.title} circuit in ${t.country}, printed on matte paper. Optional frame, driver name and lap time.`,
      variesBy: ['https://schema.org/size', 'https://schema.org/color', 'https://schema.org/material'],
      hasVariant: posterVariants(t).map((v) => ({ '@type': 'Product', sku: v.id, mpn: v.id, name: v.title, image: v.image, size: v.size, color: v.color, material: v.material,
        offers: { '@type': 'Offer', url: v.link, priceCurrency: 'EUR', price: v.price.toFixed(2), availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', shippingDetails: ship, hasMerchantReturnPolicy: returns } })) },
    { '@type': 'OfferShippingDetails', ...ship, shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: 'EUR' },
      shippingDestination: Object.keys(COUNTRIES).map((c) => ({ '@type': 'DefinedRegion', addressCountry: c })),
      deliveryTime: { '@type': 'ShippingDeliveryTime', handlingTime: days(2, 4), transitTime: days(2, 6) } },
    { '@type': 'MerchantReturnPolicy', ...returns, applicableCountry: Object.keys(COUNTRIES), returnPolicyCountry: 'NL', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 14,
      returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility', merchantReturnLink: `${SITE.domain}/prints/terms/` },
  ] };
}

const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function merchantFeed() {
  const items = TRACKS.flatMap((t) => posterVariants(t).map((v) => {
    const f = { id: v.id, item_group_id: groupId(t), title: v.title, description: v.description, link: `${v.link}&utm_source=google-shopping`, canonical_link: page(t), image_link: v.image,
      availability: 'in_stock', price: `${v.price.toFixed(2)} EUR`, condition: 'new', brand: SITE.name, mpn: v.id, color: v.color, size: v.size, material: v.material,
      google_product_category: 'Home & Garden > Decor > Artwork > Posters, Prints, & Visual Artwork', product_type: `Circuit posters > ${v.framed ? 'Framed' : 'Unframed'} > ${t.title}` };
    return `<item>${Object.entries(f).map(([k, val]) => `<g:${k}>${x(val)}</g:${k}>`).join('')}</item>`;
  }));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>${x(SITE.name)} circuit posters</title><link>${SITE.domain}/prints/</link><description>Circuit posters, framed and unframed</description>\n${items.join('\n')}\n</channel></rss>\n`;
}
