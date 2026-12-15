// AETHERFRONT hand tracking worker.
// Runs Google's MediaPipe Hand Landmarker off the main thread, so finding hands never stalls
// card tracking or rendering. The page posts small camera frames (ImageBitmap); the worker
// answers with up to two hands of 21 normalised [x, y] points each (point 8 = index fingertip).
/* global importScripts */
var exports = {}; // the classic (CommonJS-style) MediaPipe bundle attaches its classes here
var module = { exports: exports };
var lm = null;

self.onmessage = function (e) {
  var m = e.data;
  if (m.type === 'init') {
    try {
      importScripts(m.base + 'vision_bundle_classic.js');
    } catch (err) {
      self.postMessage({ type: 'error', msg: 'load: ' + err });
      return;
    }
    var mp = exports;
    mp.FilesetResolver.forVisionTasks(m.base + 'wasm').then(function (files) {
      var make = function (delegate) {
        return mp.HandLandmarker.createFromOptions(files, {
          baseOptions: { modelAssetPath: m.base + 'hand_landmarker.task', delegate: delegate },
          runningMode: 'VIDEO', numHands: 2,
          minHandDetectionConfidence: 0.5, minHandPresenceConfidence: 0.5, minTrackingConfidence: 0.5
        });
      };
      return make('GPU').then(function (l) { return [l, 'GPU']; }, function () {
        return make('CPU').then(function (l) { return [l, 'CPU']; });
      });
    }).then(function (r) {
      lm = r[0];
      self.postMessage({ type: 'ready', delegate: r[1] });
    }, function (err) {
      self.postMessage({ type: 'error', msg: 'init: ' + err });
    });
  } else if (m.type === 'frame') {
    var t0 = performance.now(), hands = [], err = null;
    try {
      var res = lm.detectForVideo(m.bitmap, m.ts);
      hands = ((res && res.landmarks) || []).map(function (h) {
        return h.map(function (p) { return [p.x, p.y]; });
      });
    } catch (x) { err = String(x); }
    if (m.bitmap.close) m.bitmap.close();
    self.postMessage({ type: 'result', hands: hands, ms: performance.now() - t0, err: err });
  }
};
