/**
 * Photos for blog posts + licence record (one entry per image).
 * Only photos that show real sim racing hardware (wheel, pedals, rig, cockpit): manufacturer/event press
 * photos from their own press release or press page (licence 'Press image', no credit line), else free-licence photos (Wikimedia Commons,
 * Unsplash, Pexels). No generic mood stock, no generated product images, no standalone logos. Captions must say what the photo really shows; a photo of a
 * different product than the one in the section says so. All files: src/assets/img/blog/*.webp,
 * cropped + resized by us. Since 1-12-2026 (Dave) no CC BY/BY-SA photos and no photo-credit lines:
 * CC photos were replaced by manufacturer press images; Pexels needs no attribution.
 * Keys of `sections` are the exact H2 text in the post. Sections without a usable licensed photo
 * are listed in `noPhoto` (documentation only).
 * Every photo records author/licence/site/source here (documentation only, not rendered).
 */
const L = {
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
  CC0: 'https://creativecommons.org/publicdomain/zero/1.0/',
  'Pexels License': 'https://www.pexels.com/license/',
};
const img = (o) => ({ widths: [1200, 900, 600], width: 1200, height: 800, licenceUrl: L[o.licence], ...o });

export const POST_IMAGES = {
  'race-track-posters': {
    hero: img({
      file: 'posters-hero-three-circuits-on-wall', own: true,
      alt: 'Three framed race track posters on a wall: Spa Francorchamps in Night style, Suzuka in Kerb style and Zandvoort in Racing Green',
      caption: 'Spa, Suzuka and Zandvoort in three styles and frames.',
      author: 'SimracingMatch', licence: 'Own image', site: 'SimracingMatch',
      source: 'eigen beeld SimracingMatch',
    }),
    sections: {
      'Four styles: which one fits your room?': img({
      file: 'posters-four-styles-monza', own: true,
      alt: 'The Monza circuit poster in four styles side by side: Night, Paper, Kerb and Racing Green',
      caption: 'Monza in Night, Paper, Kerb and Racing Green.',
      author: 'SimracingMatch', licence: 'Own image', site: 'SimracingMatch',
      source: 'eigen beeld SimracingMatch',
    }),
      'Personalised race track posters: name, lap time and car number': img({
      file: 'posters-personalised-nurburgring', own: true,
      alt: 'Framed Nürburgring Grand Prix circuit poster in Paper style with car number, driver name and best lap time printed under the circuit name',
      caption: 'A personalised Nürburgring poster with car number, name and lap time.',
      author: 'SimracingMatch', licence: 'Own image', site: 'SimracingMatch',
      source: 'eigen beeld SimracingMatch',
    }),
    },
    noPhoto: ['Race track posters at a glance', 'What makes a good race track poster?', 'Which circuits are most popular as posters?', 'Which size fits above a sim rig?', 'A track poster as a gift for a sim racer', 'Light-up, LED and printable track posters', 'FAQ'],
  },
  'ps5-direct-drive-wheels-2026': {
    hero: img({
      file: 'ps5-hero-sim-racing-pedals-close-up',
      alt: 'Close-up of metal sim racing pedals with drilled pedal faces under blue light',
      caption: 'Sim racing pedals under blue light. Shown as a general example of racing hardware.',
      author: 'Gergő', licence: 'Pexels License', site: 'Pexels',
      source: 'https://www.pexels.com/photo/9787475/',
    }),
    sections: {
      'Why PS5 sim racers had fewer direct drive options': img({
        file: 'ps5-logitech-g923-playstation-press', height: 1067,
        alt: 'Logitech G923 steering wheel, PlayStation version, front view with PlayStation buttons on the hub',
        caption: 'The PlayStation version of the Logitech G923 has PlayStation buttons on the hub. It is a gear-driven wheel, not direct drive.',
        author: 'Logitech G', licence: 'Press image', site: 'Logitech press',
        source: 'https://press.logitech.eu/de-de/logitech-g-bringt-mit-trueforce-lenkrad-ultrarealistische-rennsimulation-auf-playstation4-playstation5-und-pc/',
      }),
      "Moza R5S Pro and R16S Ultra: on sale since 10 December": img({
        file: 'ps5-moza-ps5-lineup-press', height: 675,
        alt: 'MOZA Racing PS5 line-up: two direct drive wheel bases, two steering wheels and a pedal set, with the PlayStation Official Licensed Product badge',
        caption: 'Official MOZA image of its first PS5 line-up, with the new wheel bases, steering wheels and pedals.',
        author: 'MOZA Racing', licence: 'Press image', site: 'MOZA Racing news',
        source: 'https://mozaracing.com/blogs/news/moza-tgs-2026',
      }),
      'Thrustmaster T-GT III: €699.99, sales from 3 December': img({
        file: 'ps5-thrustmaster-t-gt-iii-press', height: 675,
        alt: 'Thrustmaster T-GT III: T-GT steering wheel with the Gran Turismo emblem on the Direct Axial Drive wheel base',
        caption: 'The Thrustmaster T-GT III: the T-GT wheel on the new Direct Axial Drive base. Official image from Thrustmaster.',
        author: 'Thrustmaster', licence: 'Press image', site: 'Thrustmaster press',
        source: 'https://www.thrustmaster.com/en-us/t-gt-iii/',
      }),
      'How to choose: torque, platform, budget, space': img({
        file: 'ps5-sim-racing-shifter-knob',
        alt: 'Close-up of a metal H-pattern gear shifter knob on a dark background',
        caption: 'Budget for more than the wheel base: pedals, a shifter, a cockpit, a seat and screens all add to the total.',
        author: 'Gergő', licence: 'Pexels License', site: 'Pexels',
        source: 'https://www.pexels.com/photo/9787472/',
      }),
    },
    noPhoto: ['Fanatec: bundle prices changed on 1 October', 'Other PS5-compatible direct drive options today'],
  },
  'load-cell-pedals': {
    // 3-12-2026 (Dave): Sim-Lab product photo supplied by the site owner replaces the Pexels hero. Product cut out and placed on a dark studio backdrop with floor reflection (3:2).
    hero: img({
      file: 'sim-lab-pedal-set',
      alt: 'Sim-Lab sim racing pedal set with three black pedals on a dark studio background',
      caption: 'A Sim-Lab pedal set with throttle, brake and clutch.',
      author: 'Sim-Lab', licence: 'Press image', site: 'Sim-Lab',
      source: 'https://sim-lab.eu/', // Sim-Lab product photo, file supplied by the site owner
    }),
    sections: {},
    noPhoto: ['What is a load cell pedal?', 'Are load cell pedals worth it?', 'Load cell pedal sets compared', 'Which pedals work with your wheel base and console?', 'Hydraulic and active pedals: the step after load cell', 'Which set fits you?'],
  },
  'sim-lab-p1x-pro-vs-ultimate': {
    hero: img({
      file: 'sim-lab-p1x-pro-cockpit',
      alt: 'Sim-Lab P1X Pro cockpit with a blue bucket seat, steering wheel and curved monitor on the monitor stand',
      caption: 'The Sim-Lab P1X Pro with a curved monitor on the monitor stand.',
      author: 'Sim-Lab', licence: 'Press image', site: 'Sim-Lab',
      source: 'https://sim-lab.eu/products/p1x-pro-sim-racing-cockpit', // 3-12-2026 (Dave): official Sim-Lab product photo, widened to 3:2 with extended dark backdrop
    }),
    sections: {},
    noPhoto: ['Quick comparison table', 'Frame and build', 'Mounting: front mount, wheel deck, pedal plate', 'Price (sim-lab.eu, euro)', 'Which bases and pedals fit', 'Which one fits you'],
  },
  'sim-lab-cockpit-comparison': {
    hero: img({
      file: 'sim-lab-p1x-pro-cockpit',
      alt: 'Sim-Lab P1X Pro cockpit with a blue bucket seat, steering wheel and curved monitor on the monitor stand',
      caption: 'The Sim-Lab P1X Pro, one of four Sim-Lab profile cockpits.',
      author: 'Sim-Lab', licence: 'Press image', site: 'Sim-Lab',
      source: 'https://sim-lab.eu/products/p1x-pro-sim-racing-cockpit', // 3-12-2026 (Dave): official Sim-Lab product photo, widened to 3:2 with extended dark backdrop
    }),
    sections: {},
    noPhoto: ['All four Sim-Lab cockpits at a glance', 'What is the cheapest Sim-Lab cockpit?', 'GT1 Pro or P1X Pro: is the extra €140 worth it?', 'P1X Pro or P1X Ultimate?', 'Which Sim-Lab cockpit fits you?'],
  },
  'sim-racing-cockpit-guide': {
    hero: img({
      file: 'sim-lab-p1x-pro-cockpit',
      alt: 'Sim-Lab P1X Pro cockpit with a blue bucket seat, steering wheel and curved monitor on the monitor stand',
      caption: 'A Sim-Lab P1X Pro aluminium profile cockpit.',
      author: 'Sim-Lab', licence: 'Press image', site: 'Sim-Lab',
      source: 'https://sim-lab.eu/products/p1x-pro-sim-racing-cockpit', // 3-12-2026 (Dave): official Sim-Lab product photo, widened to 3:2 with extended dark backdrop
    }),
    sections: {},
    noPhoto: ['Profile rig, tube frame or wheel stand', 'Rigidity and direct drive torque', 'Seat, monitor mount and pedal plate', 'Space and foldable options', 'Price ranges (brand pages only)', 'Which rig fits you'],
  },
  'simracing-expo-2026-announcements': {
    hero: img({
      file: 'expo-hero-sim-racing-pedals-blue-light',
      alt: 'Three metal sim racing pedals with drilled pedal faces, lit from the side by blue light',
      caption: 'A set of sim racing pedals under blue light. Not a photo of SimRacing Expo 2026.',
      author: 'Gergő', licence: 'Pexels License', site: 'Pexels',
      source: 'https://www.pexels.com/photo/9787476/',
    }),
    sections: {
      "Moza brings direct drive to PS5 (R5S Pro, R16S Ultra)": img({
        file: 'ps5-moza-ps5-lineup-press', height: 675,
        alt: 'MOZA Racing PS5 line-up: two direct drive wheel bases, two steering wheels and a pedal set, with the PlayStation Official Licensed Product badge',
        caption: 'Official MOZA image of its first PS5 line-up, with the new wheel bases, steering wheels and pedals.',
        author: 'MOZA Racing', licence: 'Press image', site: 'MOZA Racing news',
        source: 'https://mozaracing.com/blogs/news/moza-tgs-2026',
      }),
      'Fanatec Project Obsidian and Trak Racer': img({
        file: 'expo-sim-racing-cockpits-row',
        alt: 'Row of empty sim racing cockpits with bucket seats and pedal sets under blue light',
        caption: 'A row of sim racing cockpits at a gaming event. Not from SimRacing Expo.',
        author: 'Matheus Bertelli', licence: 'Pexels License', site: 'Pexels',
        source: 'https://www.pexels.com/photo/28993113/',
      }),
    },
    noPhoto: ['What happened at SimRacing Expo Frankfurt (16–18 October 2026)', 'Asetek DD10: €499 direct drive, launching 27 October', 'Asetek GT Nova wheel (March 2027, €299.99)', 'PXN S16 and S23: first hands-on in Europe', "What this means if you're buying a wheelbase now"],
  },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const src = (im, w) => `/img/blog/${im.file}${w === im.widths[0] ? '' : `-${w}`}.webp`;

/** <figure> for one image. Geen bronregel onder de foto (Dave 1-12-2026); Hero: eager + fetchpriority=high (LCP); others lazy. */
export function figure(im, { hero = false } = {}) {
  const srcset = [...im.widths].reverse().map((w) => `${src(im, w)} ${w}w`).join(', ');
  const sizes = im.portrait ? '(max-width: 520px) 100vw, 420px' : '(max-width: 760px) 100vw, 704px';
  const load = hero ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';
  return `<figure class="post-fig${hero ? ' post-hero' : ''}${im.portrait ? ' post-fig-portrait' : ''}"><img src="${src(im, im.widths[0])}" srcset="${srcset}" sizes="${sizes}" width="${im.width}" height="${im.height}" alt="${esc(im.alt)}" ${load}><figcaption>${esc(im.caption)}</figcaption></figure>`;
}

