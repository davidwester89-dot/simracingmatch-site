// GoodFellas Simracing team merch, sold on goodfellassimracing.nl through the same Mollie → Gelato chain.
// Gelato size codes: the SOL'S tee uses 'xxl' for 2XL, the Gildan sweater '2xl'.
// Black garments, white logo: small on the chest, large on the back (Gelato print 4-4 = front + back).
export const GF = 'https://www.goodfellassimracing.nl';
export const MERCH_FILES = { front: `${GF}/img/merch/print-front.png`, back: `${GF}/img/merch/print-back.png`, case: `${GF}/img/merch/print-case.png`, mug: `${GF}/img/merch/print-mug.png`, bottle: `${GF}/img/merch/print-bottle.png` };
// Drinkware (21-12): 11 oz ceramic mug with black inside, 20 oz insulated stainless bottle. Both printed all around.
export const DRINK_UIDS = { mug: 'mug_product_msz_11-oz_mmat_ceramic-black_cl_4-0', bottle: 'bottle_product_bsz_vogue-water-bottle-20-oz_bmat_stainless-steel_bcl_white_cl_4-0' };
export const MERCH_SIZES = ['S', 'M', 'L', 'XL', '2XL', '3XL'];
export const MERCH = {
  'gf-tee': {
    label: 'GoodFellas oversized T-shirt', eur: 49,
    uid: (s) => `apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_${s === '2XL' ? 'xxl' : s.toLowerCase()}_gco_deep-black_gpr_4-4_sols_03996`,
  },
  'gf-crew': {
    label: 'GoodFellas crewneck sweater', eur: 59,
    uid: (s) => `apparel_product_gca_sweatshirt_gsc_crewneck_gcu_unisex_gqa_classic_gsi_${s.toLowerCase()}_gco_black_gpr_4-4_gildan_18000`,
  },
  // Same tough case as the track prints: phone model instead of a size, product UID from GELATO_UIDS case:<model>.
  'gf-case': { label: 'GoodFellas phone case', eur: 35, phone: true },
  // One size, one wrap file: size stored as the product kind.
  'gf-mug': { label: 'GoodFellas mug', eur: 25, one: 'mug', uid: () => DRINK_UIDS.mug },
  'gf-bottle': { label: 'GoodFellas water bottle', eur: 39, one: 'bottle', uid: () => DRINK_UIDS.bottle },
};
