// Gebruiksrecht van de logo's (nagekeken 30-10-2026 op de merkrichtlijn of perskit van de maker; SC 30-10).
// ZONDER_LOGO: de maker staat logogebruik alleen toe met toestemming, licentie of partnerovereenkomst.
// Die merken krijgen geen logo in de vergelijkingstabel: de naam blijft gewoon staan.
// (Het merkenblok op de home is ouder en valt hier buiten: besluit MM.)
// 'Geen gepubliceerde beperking gevonden' is geen toestemming: MM beslist; bij een bezwaar gaat het logo eruit.
export const ZONDER_LOGO = new Set(['fanatec', 'gt-omega', 'logitech-g', 'thrustmaster']);
export const LOGO_RECHTEN = {
  'asetek': { richtlijn: 'https://www.asetek.com/company/newsroom/media-resources-downloads/', status: 'logo: logo-downloads openbaar' },
  'fanatec': { richtlijn: 'https://www.fanatec.com/us/en/s/trademark-copyright', status: 'GEEN LOGO: Corsair-merk; ongeautoriseerd gebruik niet toegestaan, toestemming via Fanatec' },
  'gt-omega': { richtlijn: 'https://gtomega.refersion.com/', status: "GEEN LOGO: logo's alleen als goedgekeurde affiliate, met door GT Omega geleverd materiaal" },
  'logitech-g': { richtlijn: 'https://www.logitech.com/en-us/tos/trademark-guidelines', status: 'GEEN LOGO: logo alleen met uitdrukkelijke schriftelijke merklicentie' },
  'moza': { richtlijn: 'geen merkrichtlijn gevonden (mozaracing.com, 30-10)', status: 'logo: geen gepubliceerde beperking gevonden' },
  'sim-lab': { richtlijn: 'geen merkrichtlijn gevonden (sim-lab.eu, 30-10)', status: 'logo: geen gepubliceerde beperking gevonden' },
  'simucube': { richtlijn: 'geen merkrichtlijn gevonden (simucube.com, 30-10)', status: 'logo: perskit, geen gepubliceerde beperking gevonden' },
  'thrustmaster': { richtlijn: 'https://www.thrustmaster.com/en-us/general-terms-and-conditions-of-use/', status: 'GEEN LOGO: geen gebruik op andere sites zonder voorafgaande schriftelijke toestemming van Guillemot' },
};
