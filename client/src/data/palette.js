/**
 * Named colors -> 16x16 atlas swatches. Order defines the swatch index,
 * so append new colors at the END to keep existing meshes unchanged.
 */
const COLORS = {
  // skin + hair
  skinLight: '#f6d2b0', skinTan: '#e0a878', skinBrown: '#a9714b',
  hairBlack: '#2a2330', hairBrown: '#5b3a2b', hairAuburn: '#8a4a32', hairBlonde: '#e0b765',
  // ground (soft, light tones that still keep some color)
  grass: '#a2d989', grassDark: '#8bc97c', grassLight: '#bce699',
  sand: '#f6e8bd', sandWet: '#e4cfa1', path: '#eedcbc',
  water: '#67d8d4', waterLight: '#aef3e7',
  // materials
  wood: '#c29670', woodDark: '#997153', trunk: '#a97f5e',
  stone: '#c0c5cd', stoneDark: '#979da8',
  // houses
  roofRed: '#e7857a', roofBlue: '#84a6dd', roofTeal: '#78c2b9', roofPurple: '#ab91d2',
  wallCream: '#fcf3e2', wallPink: '#fadbdd', wallYellow: '#faeab5', wallBlue: '#dbeaf9',
  // foliage
  leaf: '#7ec07b', leafLight: '#acdd8b', leafDark: '#65a970',
  leafPink: '#f8b9cf', leafPinkLight: '#fdd9e6',
  // general
  white: '#ffffff', black: '#2b2433', red: '#e85a5a', pink: '#f48fb1', yellow: '#ffd75e',
  blue: '#6aa6e8', navy: '#2f3b73', denim: '#4f74ab', purple: '#a58bd6', orange: '#f7a15b',
  green: '#6cc08b', cream: '#fff3df', lampGlow: '#ffe8a3', glass: '#cfe9f2',
  blush: '#f6a5a5', eye: '#2b2433',
  // appended later (keep order): her outfit and lips
  skinWheat: '#f6d0b2', kurtiBlue: '#d3e2f7', kurtiLight: '#ffffff', pantsBlack: '#c3bfdc',
  lipNatural: '#d4827a', lipBalm: '#ff6f96', gold: '#f2c14e', hairSoft: '#3b2c33',
  // cartoon sneakers + lace
  shoeMint: '#a6ecd2', shoePink: '#ffb3cf', shoeYellow: '#ffe27a', lace: '#fbfdff',
  lash: '#2a1f28',
  clipBlue: '#3f86e8', clipLight: '#bfe0ff',
  // house markers: teddy bear (open today) and turtle (acquired)
  bearFur: '#c99567', bearLight: '#f3dcc0', turtleShell: '#6fbf7e', turtleSkin: '#b9e39a',
  turtleShellDark: '#4f9e63',
  // him (from the photo): teal-grey tee, dark jeans, light stubble, bead necklace
  skinHim: '#e8b593', shirtTeal: '#557f7b', pantsHim: '#5a6274', stubble: '#b7917c',
  beadBrown: '#7a3d2c',
  // day 10 party wear + the rose
  partyRose: '#f7a9c6', partyRoseDark: '#e27fa7', blazer: '#3e4b6e', bowTie: '#b23a5a',
  pantsParty: '#303346', roseRed: '#e84a70', roseDark: '#b8304f',
  // soft pastels for the birthday decorations (easy on the eyes)
  pastelPink: '#f9c6d8', pastelYellow: '#fbe7a6', pastelBlue: '#bcd6f5', pastelLilac: '#d8c8f0',
  pastelMint: '#bfe8d2', pastelPeach: '#fbd0b4',
  // day 10 story ("if we were together")
  sunPetal: '#ffc23d', sunCenter: '#6b4426', road: '#8f8c99', noodle: '#f3d27c',
  roti: '#e8c07a', rotiBurnt: '#4b3b35', hairGray: '#c9c4cc', scooty: '#ef8f8f',
  smoke: '#d9d6de', packetPulse: '#7fcf6e', packetCrax: '#ffb43d', kidBlue: '#8fc1f2',
};

export const PALETTE = Object.values(COLORS);

/** name -> swatch index */
export const SWATCH = Object.freeze(
  Object.fromEntries(Object.keys(COLORS).map((name, i) => [name, i])),
);
