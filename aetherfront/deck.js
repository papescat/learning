/*
 * AETHERFRONT shared data: card roster + ARToolKit 4x4_BCH_13_9_3 marker encoder.
 * Used by both index.html (the AR game) and markers.html (the print sheet).
 */
(function (global) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Unit types. Each owns a low-poly model, an attack style and range rules.
  // Distances are in marker widths: cards side by side are ~1.75 apart,
  // end to end ~2.45, diagonal ~3.0.
  // ---------------------------------------------------------------------------
  var TYPES = {
    KNIGHT:   { label: 'KNIGHT',   color: '#6f97c4', dark: '#1c2a3c', range: 'MELEE',  reachMin: 0,   reachMax: 3.3 },
    ARCHER:   { label: 'ARCHER',   color: '#6ea956', dark: '#1d3217', range: 'RANGED', reachMin: 0,   reachMax: Infinity },
    MAGE:     { label: 'MAGE',     color: '#9a74f0', dark: '#251842', range: 'RANGED', reachMin: 0,   reachMax: Infinity },
    DRAGON:   { label: 'DRAGON',   color: '#d4523c', dark: '#3b130e', range: 'RANGED', reachMin: 0,   reachMax: Infinity },
    CATAPULT: { label: 'CATAPULT', color: '#bf874c', dark: '#382412', range: 'SIEGE',  reachMin: 2.2, reachMax: Infinity },
    TOWER:    { label: 'TOWER',    color: '#a2a9b3', dark: '#282c33', range: 'RANGED', reachMin: 0,   reachMax: Infinity }
  };

  // Projectile / spell colours.
  var FX = {
    fire:   { core: '#fff2b8', glow: '#ff7417' },
    frost:  { core: '#f0fdff', glow: '#5ccfff' },
    arcane: { core: '#f4ebff', glow: '#a066ff' },
    poison: { core: '#efffd6', glow: '#69d23a' },
    storm:  { core: '#ffffff', glow: '#ffd93d' },
    holy:   { core: '#fffbe8', glow: '#ffcf40' },
    shadow: { core: '#dcd0ff', glow: '#6b3cff' },
    steel:  { core: '#ffffff', glow: '#cfe2ff' },
    stone:  { core: '#e0d3bf', glow: '#8a7a66' }
  };

  // ---------------------------------------------------------------------------
  // 24-card deck. Index = default marker ID (marker #0 -> card 0 ...).
  // The first six are one of each type, so a single printed page shows them all.
  // hero: true cards are boosted by "Hero Level-Up".
  // ---------------------------------------------------------------------------
  var DECK = [
    { name: 'Sir Aldric',   title: 'Knight-Captain',   type: 'KNIGHT',   hero: true,  atk: 4, hp: 9,  fx: 'steel',  color: '#2f5fa8', text: 'Held Harrow Ford for nine days.' },
    { name: 'Wren',         title: 'Thornwood Ranger', type: 'ARCHER',   hero: false, atk: 3, hp: 5,  fx: 'steel',  color: '#3f7a35', text: 'Never misses twice.' },
    { name: 'Elowen',       title: 'Ember Mage',       type: 'MAGE',     hero: true,  atk: 5, hp: 5,  fx: 'fire',   color: '#b8361f', text: 'Her lessons leave scorch marks.' },
    { name: 'Cinderwing',   title: 'Elder Dragon',     type: 'DRAGON',   hero: false, atk: 6, hp: 10, fx: 'fire',   color: '#a8281c', text: 'The mountain sleeps. It does not.' },
    { name: 'Stonehurl',    title: 'Catapult',         type: 'CATAPULT', hero: false, atk: 5, hp: 6,  fx: 'stone',  color: '#9b6a3a', text: 'Walls are only a suggestion.' },
    { name: 'Harrow Watch', title: 'Guard Tower',      type: 'TOWER',    hero: false, atk: 3, hp: 12, fx: 'steel',  color: '#b33a2e', text: 'Its archers never sleep.' },
    { name: 'Dame Isolde',  title: 'Oathsworn Paladin',type: 'KNIGHT',   hero: true,  atk: 3, hp: 11, fx: 'holy',   color: '#e8e2d2', text: 'Her shield remembers every oath.' },
    { name: 'Greywood',     title: 'Longbowmen',       type: 'ARCHER',   hero: false, atk: 4, hp: 4,  fx: 'steel',  color: '#56603a', text: 'A storm of grey feathers.' },
    { name: 'Morwen',       title: 'Frost Witch',      type: 'MAGE',     hero: true,  atk: 4, hp: 6,  fx: 'frost',  color: '#2f6f9e', text: 'Winter comes when she calls.' },
    { name: 'Verdigris',    title: 'Bog Wyrm',         type: 'DRAGON',   hero: false, atk: 5, hp: 11, fx: 'poison', color: '#3f7a2a', text: 'Breath like a drowned marsh.' },
    { name: 'Ironbrace',    title: 'Fire Trebuchet',   type: 'CATAPULT', hero: false, atk: 6, hp: 5,  fx: 'fire',   color: '#7a4b26', text: 'Pitch, flame, and patience.' },
    { name: 'Calder Keep',  title: 'Bastion Tower',    type: 'TOWER',    hero: false, atk: 2, hp: 14, fx: 'steel',  color: '#2f5fa8', text: 'Nine sieges. Nine failures.' },
    { name: 'The Warden',   title: 'Fallen Knight',    type: 'KNIGHT',   hero: false, atk: 6, hp: 7,  fx: 'shadow', color: '#3a2a52', text: 'His oath broke. His sword did not.' },
    { name: 'Fennick',      title: 'Scout Archer',     type: 'ARCHER',   hero: false, atk: 2, hp: 4,  fx: 'steel',  color: '#8a6a2f', text: 'First to see, first to shoot.' },
    { name: 'Aurelian',     title: 'Storm Sage',       type: 'MAGE',     hero: true,  atk: 6, hp: 4,  fx: 'storm',  color: '#d6a51c', text: 'Speaks, and the sky answers.' },
    { name: 'Ashmaw',       title: 'Hatchling Drake',  type: 'DRAGON',   hero: false, atk: 3, hp: 6,  fx: 'fire',   color: '#d26a1f', text: 'Small, furious, flammable.' },
    { name: 'Grimjaw',      title: 'Mangonel',         type: 'CATAPULT', hero: false, atk: 4, hp: 7,  fx: 'stone',  color: '#6b4a2b', text: 'It chews boulders and spits them.' },
    { name: 'Rookspire',    title: 'Watchtower',       type: 'TOWER',    hero: false, atk: 4, hp: 9,  fx: 'steel',  color: '#3f7a35', text: 'Sees the enemy a day early.' },
    { name: 'Brother Hale', title: 'Templar',          type: 'KNIGHT',   hero: false, atk: 4, hp: 8,  fx: 'holy',   color: '#a3241c', text: 'Prays before. Never after.' },
    { name: 'Silvan',       title: 'Elven Bowmen',     type: 'ARCHER',   hero: false, atk: 5, hp: 3,  fx: 'steel',  color: '#2e6e62', text: 'Arrows like falling leaves.' },
    { name: 'Old Tamsin',   title: 'Hedge Witch',      type: 'MAGE',     hero: false, atk: 3, hp: 7,  fx: 'poison', color: '#4d5a2a', text: 'Mind the tea.' },
    { name: 'Skarnvold',    title: 'Frost Wyrm',       type: 'DRAGON',   hero: false, atk: 7, hp: 9,  fx: 'frost',  color: '#7fb2cc', text: 'Where it flies, rivers stop.' },
    { name: 'Ramshackle',   title: 'Siege Engine',     type: 'CATAPULT', hero: false, atk: 5, hp: 5,  fx: 'stone',  color: '#8a5a32', text: 'Held together by spite.' },
    { name: 'Highgate',     title: 'Gatehouse',        type: 'TOWER',    hero: false, atk: 3, hp: 13, fx: 'steel',  color: '#6b2f7a', text: 'None pass without leave.' }
  ];

  // ---------------------------------------------------------------------------
  // ARToolKit AR_MATRIX_CODE_4x4_BCH_13_9_3 encoder.
  //
  // Derived from ARToolKit5 lib/SRC/AR/arPattGetID.c (get_matrix_code + decode_bch):
  //  * 4x4 data grid sits inside a black border (patternRatio 0.5 -> border = 25%
  //    of marker width on each side, grid = middle 50%).
  //  * Orientation corners: top-left BLACK, bottom-left BLACK, bottom-right WHITE.
  //    The top-right corner is an ordinary data cell.
  //  * Remaining 13 cells are read row-major (top->bottom, left->right), first cell
  //    = MSB of a 13-bit word. Black cell = 1.
  //  * The word is a BCH(15,11) codeword shortened to 13 bits, generator
  //    g(x) = x^4 + x + 1 (GF(16) primitive polynomial used by the decoder's
  //    alpha_to table). Bits 0..3 are parity, bits 4..12 are the 9-bit ID.
  //  * No XOR mask is applied for this code type.
  // ---------------------------------------------------------------------------
  function bchEncode13_9(id) {
    if (id < 0 || id > 511 || id !== (id | 0)) throw new Error('BCH 13_9_3 IDs are 0..511');
    var r = id << 4;
    for (var b = 12; b >= 4; b--) {
      if ((r >> b) & 1) r ^= 0x13 << (b - 4); // 0x13 = x^4 + x + 1
    }
    return (id << 4) | (r & 0xF);
  }

  /** Returns a 4x4 array (rows top->bottom) of 1 (black) / 0 (white). */
  function barcodeMatrix(id) {
    var code = bchEncode13_9(id);
    var g = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
    g[0][0] = 1; g[3][0] = 1; g[3][3] = 0;
    var bit = 12;
    for (var row = 0; row < 4; row++) {
      for (var col = 0; col < 4; col++) {
        if ((row === 0 && col === 0) || (row === 3 && col === 0) || (row === 3 && col === 3)) continue;
        g[row][col] = (code >> bit) & 1;
        bit--;
      }
    }
    return g;
  }

  /**
   * SVG markup for a full marker (black border + 4x4 grid) in an 8x8 unit box:
   * border = 2 units (25%), each data cell = 1 unit. Size it with CSS.
   */
  function markerSVG(id, sizeCss) {
    var m = barcodeMatrix(id);
    var parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges"' +
      (sizeCss ? ' style="width:' + sizeCss + ';height:' + sizeCss + '"' : '') + ' aria-label="Barcode marker ' + id + '">'];
    parts.push('<rect x="0" y="0" width="8" height="8" fill="#000"/>');
    parts.push('<rect x="2" y="2" width="4" height="4" fill="#fff"/>');
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 4; c++) {
        if (m[r][c]) parts.push('<rect x="' + (2 + c) + '" y="' + (2 + r) + '" width="1" height="1" fill="#000"/>');
      }
    }
    parts.push('</svg>');
    return parts.join('');
  }

  global.AETHER_DATA = {
    TYPES: TYPES,
    FX: FX,
    DECK: DECK,
    MARKER_COUNT: 24,
    bchEncode13_9: bchEncode13_9,
    barcodeMatrix: barcodeMatrix,
    markerSVG: markerSVG
  };
})(window);
