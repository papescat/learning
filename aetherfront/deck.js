/*
 * AETHERFRONT shared data: card roster + ARToolKit 4x4_BCH_13_9_3 marker encoder.
 * Used by both index.html (the AR game) and markers.html (the print sheet).
 */
(function (global) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Roles: each role owns a hologram style and a colour palette.
  // ---------------------------------------------------------------------------
  var ROLES = {
    HERO:     { label: 'HERO',     color: '#ffc531', dark: '#5a3a00', glow: '#ffe28a', glyph: '❂' },
    LANDMARK: { label: 'LANDMARK', color: '#a855f7', dark: '#2a0f4a', glow: '#d8b4fe', glyph: '▲' },
    UNIT:     { label: 'UNIT',     color: '#22d3ee', dark: '#06303a', glow: '#a5f3fc', glyph: '⬢' },
    SPELL:    { label: 'SPELL',    color: '#f43fd0', dark: '#4a0a3d', glow: '#f9a8e8', glyph: '✦' }
  };

  // ---------------------------------------------------------------------------
  // 24-card deck. Index = default marker ID binding (marker #0 -> card 0 ...).
  // ---------------------------------------------------------------------------
  var DECK = [
    { name: 'Kaelen',     title: 'Sunsmith',         role: 'HERO',     atk: 4, hp: 7, text: 'Forges dawnlight into blades.' },
    { name: 'Arcane',     title: 'Spire',            role: 'LANDMARK', atk: 0, hp: 9, text: 'Allies near it channel aether.' },
    { name: 'Skyclaw',    title: 'Griffin',          role: 'UNIT',     atk: 3, hp: 4, text: 'Strikes from above the clouds.' },
    { name: 'Aether',     title: 'Bolt',             role: 'SPELL',    atk: 5, hp: 1, text: 'A lance of raw starfire.' },
    { name: 'Vessa',      title: 'Tidecaller',       role: 'HERO',     atk: 3, hp: 8, text: 'The sea answers her hymn.' },
    { name: 'Gloomwater', title: 'Keep',             role: 'LANDMARK', atk: 1, hp: 8, text: 'Mist hides its garrison.' },
    { name: 'Stormhide',  title: 'Drake',            role: 'UNIT',     atk: 4, hp: 5, text: 'Its scales hum with thunder.' },
    { name: 'Prism',      title: 'Shield',           role: 'SPELL',    atk: 1, hp: 6, text: 'Splits every blow into light.' },
    { name: 'Orrin',      title: 'Ashwarden',        role: 'HERO',     atk: 5, hp: 6, text: 'Walks unburnt through ruin.' },
    { name: 'Sunken',     title: 'Observatory',      role: 'LANDMARK', atk: 0, hp: 10, text: 'Charts stars beneath the waves.' },
    { name: 'Ironbark',   title: 'Sentinel',         role: 'UNIT',     atk: 2, hp: 7, text: 'Roots deeper than mountains.' },
    { name: 'Chrono',     title: 'Rift',             role: 'SPELL',    atk: 3, hp: 3, text: 'Borrow a moment. Repay two.' },
    { name: 'Lyra',       title: 'Starwright',       role: 'HERO',     atk: 4, hp: 6, text: 'Stitches constellations.' },
    { name: 'Ember',      title: 'Citadel',          role: 'LANDMARK', atk: 2, hp: 7, text: 'Its walls never cool.' },
    { name: 'Glasswing',  title: 'Moth',             role: 'UNIT',     atk: 2, hp: 3, text: 'Drawn to every flame.' },
    { name: 'Starfall',   title: 'Volley',           role: 'SPELL',    atk: 6, hp: 1, text: 'The sky, briefly, is a weapon.' },
    { name: 'Thane',      title: 'Ironvow',          role: 'HERO',     atk: 3, hp: 9, text: 'His oath outlasts his shield.' },
    { name: 'Verdant',    title: 'Sanctum',          role: 'LANDMARK', atk: 1, hp: 9, text: 'Blooms where blood was spilled.' },
    { name: 'Duskfang',   title: 'Prowler',          role: 'UNIT',     atk: 5, hp: 3, text: 'Hunts only at twilight.' },
    { name: 'Mana',       title: 'Surge',            role: 'SPELL',    atk: 2, hp: 4, text: 'Overflowing, overwhelming.' },
    { name: 'Mira',       title: 'Dawnblade',        role: 'HERO',     atk: 6, hp: 5, text: 'First light, final cut.' },
    { name: 'Hollow',     title: 'Lighthouse',       role: 'LANDMARK', atk: 0, hp: 11, text: 'Guides lost souls home.' },
    { name: 'Cinder',     title: 'Golem',            role: 'UNIT',     atk: 4, hp: 6, text: 'Built from a dying forge.' },
    { name: 'Void',       title: 'Lance',            role: 'SPELL',    atk: 7, hp: 1, text: 'Pierces what light cannot.' }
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
    ROLES: ROLES,
    DECK: DECK,
    MARKER_COUNT: 24,
    bchEncode13_9: bchEncode13_9,
    barcodeMatrix: barcodeMatrix,
    markerSVG: markerSVG
  };
})(window);
