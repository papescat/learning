# AETHERFRONT: WebAR Tabletop Card Game

AETHERFRONT is a multi-marker WebAR card game built with **A-Frame 1.6.0** and **AR.js 3.4.x** (`aframe-ar.js`). AR.js tracks markers with ARToolKit compiled to WebAssembly, using `4x4_BCH_13_9_3` barcode markers. It runs in iOS Safari and mobile Chrome, needs no build step and no marker training, and works from any static HTTPS host.

```
aetherfront/
├── index.html    ← the AR game (camera, 24 tracked cards, HUD, synergy loop)
├── markers.html  ← printable sheet: 24 poker-size cards with markers 0–23 + 2" calibration bar
├── deck.js       ← shared card roster + the 4x4_BCH_13_9_3 marker encoder
├── hand-worker.js ← runs hand tracking in a background thread
├── vendor/mediapipe/ ← MediaPipe Tasks Vision 1.4.0 (classic build) + hand_landmarker.task (Apache-2.0)
└── README.md
```

## 3-step deploy and test

### 1. Print the cards
Open `markers.html` in a desktop browser. Pick **US Letter** or **A4**, click **Print 24 cards**, and print at **100% / Actual size** with "Fit to page" turned off. You get 4 sheets of 6 cards.

Measure the **2-inch calibration bar** on any sheet. If it isn't exactly 2.00 in (50.8 mm), your printer scaled the page; fix the print settings and print again. Cut along the dashed lines; each card is 2.5 × 3.5 in. Matte paper or card stock tracks best.

### 2. Deploy the folder over HTTPS (camera access requires it)
Pick one:
- **Netlify Drop:** go to <https://app.netlify.com/drop> and drag the whole `aetherfront/` folder onto the page. You get an `https://…netlify.app` URL in a few seconds.
- **GitHub Pages:** push this repo, then open **Settings → Pages → Build and deployment → Deploy from a branch**, choose the branch and `/ (root)`, and save. The game will be at `https://<user>.github.io/<repo>/aetherfront/`.
- **Vercel:** run `npx vercel deploy aetherfront --prod`, or import the repo and set the root directory to `aetherfront`.

### 3. Play on iOS Safari (or Chrome on Android)
Open the HTTPS URL on the phone and tap **Allow** when Safari asks for the camera. If a "Start camera" button appears, tap it. Lay cards flat on a well-lit table and point the camera at them from about 30–60 cm.
- Each card is replaced by a medieval parchment card face, and a low-poly unit stands on it.
- **Attack:** tap one of your cards to select it (gold ring), then tap another card to attack it (red ring). Each unit has its own attack: the knight lunges with a sword, the archer looses an arrow that sticks in the target, the mage hurls a fire orb, the dragon breathes fire, the catapult lobs a boulder, and the tower fires a 3-arrow volley. Damage numbers float up, HP shields update, and a card at 0 HP is marked **DEFEATED**. Tap the selected card again to cancel.
- **Hand tracking** (default): Google's MediaPipe Hand Landmarker runs in the page and finds your hands in the camera image. Every card has two see-through circles on its bottom strip:
  - **Gold circle** (over the attack seal): point your fingertip at it and hold still for about half a second to select the card, attack it, or cancel.
  - **Blue circle** (over the health shield): point and hold to show the card's info, or to cancel a selected attack. On a **hero**, keep holding for about 1.5 s to level up.

  A glowing dot follows your fingertip and turns gold over a circle, and the circle fills while you hold. Your real hand is cut out of the camera picture and drawn over the 3D cards, so it doesn't vanish under them. The first load downloads about 22 MB (engine and model, served from `vendor/mediapipe/`); after that the browser caches it. Keep most of your hand in view: the model needs to see the hand, not just a fingertip.
- The **✋** pill under the status line cycles through:
  - **Hand tracking**.
  - **Card buttons**: a camera-pixel check under each circle, no model.
  - **Cover taps**: touch the barcode itself; tap = select/attack, double = info, triple = hero level-up, hold = stand down.
  - **Off**: screen taps only, which always work.
- Put two cards edge to edge. A gold beam connects them, and **⚡ +2/+2 SYNERGY ACTIVE** appears at the top.
- Use the HUD buttons: **3D Card Replace**, **3D Models**, **Shuffle & Rebind Deck** (starts a new battle and restores HP), and **Hero Level-Up**.

> If the camera does not start on iOS, check **Settings → Safari → Camera → Ask/Allow**, and make sure the URL starts with `https://`. A `file://` or plain `http://` URL cannot use the camera.

## Gameplay reference

| Unit | Model | Attack | Range |
|---|---|---|---|
| Knight | Armored knight, sword and cape | Lunge and sword slash | Neighbouring cards only (≤ 3.3 marker widths) |
| Archer | Hooded ranger with bow | Arrow that sticks in the target | Any distance |
| Mage | Robed mage, staff and orb | Glowing orb with a particle trail | Any distance |
| Dragon | Winged dragon | Breath stream (fire, frost or poison) | Any distance |
| Catapult | Wooden catapult | High-arc boulder, heavy impact | Not adjacent cards (≥ 2.2) |
| Tower | Stone guard tower with a sentry | 3-arrow volley | Any distance |

Damage equals the attacker's ATK. Heroes gain +1 ATK and +2 HP per level.

- **Synergy:** every 150 ms the game measures world-space distances between tracked cards. Two cards whose centers are closer than 2.6 marker widths (adjacent cards are about 1.75 apart) link with a beam, and both get +2/+2. Buffed stats turn green on the card face.
- **Shuffle & Rebind Deck:** randomly reassigns all 24 card identities across marker IDs. Every card currently on the table is guaranteed to get a new identity, along with a new texture and model. Shuffling also starts a new battle: all damage is cleared.
- **Hero Level-Up:** raises the hero level (LV 1 to LV 6, then back to 1). Each level adds +1 ATK and +2 HP, redraws the hero card faces live, and scales hero models by 12%.

## 📌 Table lock (steady, persistent cards)

On by default. Instead of drawing each card exactly where the camera last saw it, the game remembers
where every card sits on the table and treats them as one board:

- **Steady:** the board's position comes from all the cards together, and is filtered (calm when the
  phone is still, quick when you move it). Every card lies flat at the same tilt, so a single card
  can't wobble or "flip".
- **Persistent:** a card covered by your hand stays put for 4 s. A card outside the picture stays for
  30 s, so models don't pop in and out at the screen edge. If the camera loses every card, the board
  hides and comes back in the same places as soon as any card is seen again.
- **Moving cards still works:** slide a card and the board re-learns its spot within a few frames.

Tap **📌 Table lock** to switch back to raw tracking, where each card is drawn on its own.

## 🏰 Siege mode (tabletop tower defense)
Siege Line's core loop, played with the paper cards. Tap **🏰 Siege** under the status line:
1. **Setup:** tap the card that will be the **Enemy Gate** (it becomes a portal), then the card that will be **Your Keep** (it becomes a castle). A road appears between them. Lay them a few card-lengths apart.
2. **Place towers:** every other card is a tower with its unit's own attack. Coloured rings show each tower's range. Slide the paper cards next to the road.
3. **▶ Start wave:** grunts, wolves and shielded brutes march to the keep, and a horned **Warlord** boss comes every 5th wave. Towers fire automatically. Each enemy that reaches the keep costs lives (♥ 20). Waves never end; the HUD shows your best wave.
4. **Gold:** kills and cleared waves pay gold. Tap a tower (or point at its gold circle) to upgrade it to LV 4: more damage, range and speed. **▶ Call early** starts the next wave sooner for bonus gold.

| Tower | Range (card widths) | Notes |
|---|---|---|
| Knight | 2.0 | lunges with the sword at enemies close to it |
| Archer | 4.2 | arrow, single target |
| Mage | 3.6 | orb, applies its element |
| Dragon | 3.0 | breath splashes nearby enemies |
| Catapult | 1.4 – 5.5 | boulder with splash, cannot hit close enemies |
| Guard tower | 4.6 | 3-arrow volley |

Elements come from each card: fire burns, frost slows, poison stacks, storm chains to 2 more enemies, shadow weakens (+25% damage taken), holy deals double damage to bosses. Synergy (+2 ATK for touching cards) and Hero Level-Up also boost towers.

The road runs straight between the two cards' positions, because card positions are tracked much more accurately than card tilts. Either card alone keeps the road in place: the other card's last position is remembered relative to it. If both are out of view, the siege pauses.

## Technical notes
- **Marker geometry:** AR.js defaults to `patternRatio: 0.5` (set explicitly in `index.html`). The printed black border is therefore 25% of the marker width on each side, and the 4×4 grid fills the middle 50%. The marker is 1/1.75 of the card width, so the `1.75 × 2.45` AR plane exactly covers the physical card.
- **BCH codes:** `deck.js` encodes IDs with the real ARToolKit `AR_MATRIX_CODE_4x4_BCH_13_9_3` scheme rather than ArUco. That scheme is a BCH(15,11) code shortened to 13 bits with generator x⁴+x+1. The top-left and bottom-left corners are black, the bottom-right corner is white, and the other 13 cells are read row by row. The encoder was checked against the decoder logic in ARToolKit5's `arPattGetID.c` for all 512 IDs in all 4 rotations.
- **Card tracking resolution:** on phones AR.js guesses its "phone-normal" profile and searches for markers in a 320×240 image. `index.html` asks for a 640×480 camera picture and searches it at 640×480. The **🔭 Range** pill switches to Far: 1920×1440 searched at 1024×768, which gives more range and costs more processing. The choice is remembered on the phone.
- **Upright camera pictures of any shape:** in portrait AR.js assumes the camera picture is 3:4 and stretches anything else (phones often send 9:16), which pushes cards off their paper and loses barcodes. `patchPortraitCopy` draws the picture with its true proportions, and the 3D canvas is kept vertically aligned with the video.
- **Hand tracking off the main thread:** `hand-worker.js` runs MediaPipe in a Web Worker. Frames go to it as 320 px `ImageBitmap`s, 4 times a second until a hand appears and then 15 times a second, so the model never stalls card tracking or rendering.
- **Smoothing attributes:** the spec's `smoothCount` / `smoothTolerance` / `smoothThreshold` are written as `smooth-count`, `smooth-tolerance` and `smooth-threshold`. Those are the names the `a-marker` primitive maps. HTML lowercases attribute names, so the camelCase spelling would be silently ignored.
- **iOS video:** a small script runs before AR.js loads. It forces `muted`, `playsinline`, `webkit-playsinline` and `autoplay`, both as attributes and as DOM properties, on any `<video>` before `play()` is called. It also resumes the camera after tab switches and shows a tap-to-start gate if autoplay is refused.
- **Pinning AR.js:** `index.html` loads AR.js from `raw.githack.com/…/master` as specified. For a long-lived production deployment, pin a release instead, for example `https://cdn.jsdelivr.net/gh/AR-js-org/AR.js@3.4.8/aframe/build/aframe-ar.js`, so an upstream change can't break the game.
