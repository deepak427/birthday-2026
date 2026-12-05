/**
 * Character looks. All color names come from data/palette.js.
 *   hair.style: 'bob' | 'long' | 'bun' | 'short' | 'lowtail'
 *   bottom.type: 'skirt' | 'pants' (pants may set wide: true)
 *   shoes: a color, or { style: 'cartoon', base, sole, accent }
 *   Optional: pattern (color) + patternStyle ('floral' | 'stripes'), tunic, lace (color),
 *             sleeves ('short' | 'threeQuarter'), necklace, lashes
 *   accessories: 'flower' | 'earrings' | 'noseStud'
 * Tweak these to match the two of you.
 */
export const LOOKS = {
  // Based on her photos: powder-blue kurti with a white floral print and lace placket,
  // short open hair, tiny nose stud, cartoon sneakers.
  her: {
    skin: 'skinWheat',
    hair: { style: 'bob', color: 'hairSoft' },
    top: 'kurtiBlue',
    pattern: 'kurtiLight',
    patternStyle: 'floral',
    lace: 'lace',
    tunic: true, // kurti length below the hips
    sleeves: 'threeQuarter',
    bottom: { type: 'pants', color: 'pantsBlack', wide: true },
    shoes: { style: 'cartoon', base: 'white', sole: 'shoeMint', accent: 'shoePink' },
    glasses: false,
    necklace: false,
    lashes: true,
    accessories: ['noseStud'],
    hairClip: { color: 'clipBlue', accent: 'clipLight' }, // used to pick the door locks
  },
  // Him (from the photo): hair down to just below the neck, very light stubble,
  // teal-grey tee with a small white print, dark jeans, white sneakers, bead necklace.
  him: {
    skin: 'skinHim',
    hair: { style: 'medium', color: 'hairSoft' },
    top: 'shirtTeal',
    chestPrint: 'white',
    sleeves: 'short',
    bottom: { type: 'pants', color: 'pantsHim' },
    shoes: 'white',
    glasses: false,
    stubble: true,
    beads: true,
    accessories: [],
  },
};

/**
 * Day 10 (birthday) party wear. She: a soft rose-pink gown with gold sparkles and a gold
 * sash, pink cartoon sneakers. He: navy blazer, white shirt, rose-red bow tie, dark trousers.
 */
LOOKS.herParty = {
  ...LOOKS.her,
  top: 'partyRose',
  pattern: null,
  lace: null,
  tunic: false,
  sleeves: 'short',
  bottom: { type: 'gown', color: 'partyRose' },
  sparkles: 'gold',
  sash: 'gold',
  shoes: { style: 'cartoon', base: 'white', sole: 'shoePink', accent: 'partyRoseDark' },
};
LOOKS.himParty = {
  ...LOOKS.him,
  top: 'blazer',
  chestPrint: null,
  beads: false,
  sleeves: 'long',
  shirtFront: { shirt: 'white', tie: 'bowTie', pocket: 'partyRose' },
  bottom: { type: 'pants', color: 'pantsParty' },
  shoes: 'black',
};
