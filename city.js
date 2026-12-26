/* The city: smashable buildings, powers that unlock as the city falls, two giant robots and King Blorg.
   It is drawn on two canvases, one behind the boys (#city) and one in front (#air). It uses the helpers in index.html. */
const GY = 606, TOWN = 9000, ALL = 13200, LAIR = 11100; // ground line, end of town, end of downtown, where the monster waits
const cityCv = $('#city'), cg = cityCv.getContext('2d');
let K = cg; // whichever canvas is being drawn on
let size = 0; // 0 is the town. The bigger sizes live in sizes.js

/* ---------- canvas drawing helpers, same pencil look ---------- */
const kept = new Map(), pathOf = d => { let p = kept.get(d); if (!p) { if (kept.size > 1500) kept.clear(); kept.set(d, p = new Path2D(d)); } return p; };
const ink = (w, c = INK) => { if (w) { K.lineWidth = w; K.strokeStyle = edge(c); K.stroke(); } };
const kp = (d, f, w = 5, c = INK) => { const p = pathOf(d); if (f) { K.fillStyle = f; K.fill(p); } if (w) { K.lineWidth = f ? thin(w) : w; K.strokeStyle = edge(c); K.stroke(p); } };
const kr = (x, y, w, h, f, r = 0, lw = 5, c = INK) => { K.beginPath(); if (r && K.roundRect) K.roundRect(x, y, w, h, r); else K.rect(x, y, w, h); if (f) { K.fillStyle = f; K.fill(); } ink(f ? thin(lw) : lw, c); };
const ke = (x, y, a, b, f, lw = 5, c = INK) => { K.beginPath(); K.ellipse(x, y, a, b, 0, 0, 7); if (f) { K.fillStyle = f; K.fill(); } ink(f ? thin(lw) : lw, c); };
const kl = (pts, c, w) => { K.beginPath(); pts.forEach((p, i) => i ? K.lineTo(p[0], p[1]) : K.moveTo(p[0], p[1])); ink(w, c); };
const kt = (s, x, y, size, f = '#fffdf6', edge = 0) => { K.font = fontOf(size); K.textAlign = 'center'; if (edge) { K.lineWidth = edge; K.strokeStyle = INK; K.strokeText(s, x, y); } K.fillStyle = f; K.fillText(s, x, y); };
const at = (x, y, rot, kx, fn, ky = Math.abs(kx)) => { K.save(); K.translate(x, y); if (rot) K.rotate(rot); if (kx !== 1 || ky !== 1) K.scale(kx, ky); fn(); K.restore(); };
const bone = (a, m, b, w, c) => { kl([a, m, b], INK, w + 16); kl([a, m, b], c, w); };
const bend = (a, b, l1, l2, side) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 1), n = Math.atan2(dy, dx), q = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * side; return [a[0] + cos(n + q) * l1, a[1] + sin(n + q) * l1]; };

/* ---------- sound, made from nothing: a noise burst for bangs and a sliding note for the rest ---------- */
let ac = null, noise = null, lastBang = 0, save = { best: 0, won: false, quiet: false };
try { save = { ...save, ...JSON.parse(localStorage.getItem('boys-city') ?? '{}') }; } catch { /* a blocked or broken save just starts again */ }
const keep = () => { try { localStorage.setItem('boys-city', JSON.stringify(save)); } catch { /* private window */ } };
const SOUNDS = {}; let out, voices = 0; // real sci-fi sounds by Kenney (kenney.nl, free for any use). Until they have loaded, or without them, the game makes its own
function wakeSound() {
  if (save.quiet) return; const AC = window.AudioContext ?? window.webkitAudioContext; if (!AC) return;
  if (!ac) {
    ac = new AC(); noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    out = ac.createGain(); out.gain.value = .6; out.connect(ac.createDynamicsCompressor()).connect(ac.destination); // everything goes through one volume knob, and many sounds at once are held down
    for (const n of ['pop', 'crunch', 'big', 'deep', 'zap', 'pew', 'beam', 'ray', 'clank', 'tick']) fetch(`sounds/${n}.wav`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((yes, no) => ac.decodeAudioData(b, yes, no))).then(b => { SOUNDS[n] = b; }).catch(() => { /* the home-made sounds stay */ });
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
const vol = (v, d) => { const n = ac.createGain(), t = ac.currentTime; n.gain.setValueAtTime(v, t); n.gain.exponentialRampToValueAtTime(.001, t + d); n.connect(out); return n; };
const loud = () => ac && !save.quiet && ac.state === 'running';
const start = (s, t, ...more) => { voices++; s.onended = () => { voices--; }; s.start(t, ...more); };
function sample(n, v) { if (!SOUNDS[n]) return false; const s = ac.createBufferSource(), q = ac.createGain(); s.buffer = SOUNDS[n]; s.playbackRate.value = rand(.9, 1.1); q.gain.value = v; s.connect(q).connect(out); start(s, ac.currentTime); return true; }
function bang(v = 1, d = .5) { // small hits have to wait for each other, big ones always sound
  const big = v >= 1.6; if (!loud() || ac.currentTime - lastBang < (big ? .12 : .16) || voices > 9 && !big) return; const t = lastBang = ac.currentTime;
  if (d < .2 ? sample(v < .6 ? 'tick' : 'clank', .14 + v * .1) : sample(big ? 'big' : v < 1.1 ? 'pop' : 'crunch', big ? .75 : .16 + v * .16)) { if (big) sample('deep', .6); return; }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = noise; f.type = 'lowpass'; f.frequency.setValueAtTime(500 + 900 * v, t); f.frequency.exponentialRampToValueAtTime(60, t + d); s.connect(f).connect(vol(Math.min(.5, .16 + v * .22), d)); start(s, t, Math.random() * .4, d);
}
let lastZap = 0;
function note(f0, f1, d = .15, type = 'square', v = .05) {
  if (!loud() || voices > 12) return; const t = ac.currentTime, buzz = type === 'square' || type === 'sawtooth';
  if (buzz && f0 >= 600 && f1 < f0 * .6) { if (t - lastZap < .09) return; lastZap = t; if (sample(d < .16 ? 'zap' : d < .32 ? 'pew' : d < .8 ? 'beam' : 'ray', d < .32 ? .22 : .34)) return; } // a buzz that falls is a laser
  const s = ac.createOscillator(), f = ac.createBiquadFilter(); s.type = type; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); f.type = 'lowpass'; f.frequency.value = buzz ? 1100 : 6000; s.connect(f).connect(vol(buzz ? v * .7 : v, d)); start(s, t); s.stop(t + d); // the buzzing ones are softened
}
const tune = l => l.forEach((f, i) => setTimeout(() => note(f, f, .22, 'triangle', .13), i * 110));

/* ---------- building the city. Every place is something nobody will miss ---------- */
const SMALL = [['BROCCOLI SHOP', 'broccoli'], ['DENTIST', 'tooth'], ['SOCK SHOP', 'sock'], ['TIDY-UP CLUB', 'tank'], ['ITCHY JUMPERS', 'mast'], ['COLD PEAS', 'broccoli'], ['HAIRCUTS', 'mast']];
const MID = [['HOMEWORK FACTORY', 'pencil'], ['MATHS TEST HQ', 'pencil'], ['NAP HOTEL', 'moon'], ['ALARM CLOCKS', 'clock'], ['CHORES OFFICE', 'tank'], ['WAITING ROOM', 'clock'], ['VEGGIE BANK', 'broccoli']];
const TALL = [['BEDTIME TOWER', 'moon'], ['HOMEWORK TOWER', 'pencil'], ['SPELLING TESTS', 'mast'], ['VERY LONG MEETINGS', 'clock'], ['TOOTHPASTE TOWER', 'tooth']];
const WALL = ['#f7b267', '#f3a6a0', '#9fd8cf', '#f9e27d', '#b9c8f2', '#d9b8ea', '#a9d99a', '#f2c6a0'], FS = 1.15, EDGE = 60, ROOF = 170;
const ROOFS = {
  tank: w => { kl([[w * .3 - 34, 0], [w * .3 - 26, -40]], INK, 9); kl([[w * .3 + 34, 0], [w * .3 + 26, -40]], INK, 9); at(w * .3, -40, 0, 1, () => { kr(-44, -66, 88, 66, '#c98a5b', 6); kp('M-52 -66L0 -104L52 -66Z', '#8a5a3a'); }); },
  mast: w => { kl([[w * .7, 0], [w * .7, -120]], INK, 9); kl([[w * .7 - 26, -50], [w * .7 + 26, -50]], INK, 7); kl([[w * .7 - 16, -84], [w * .7 + 16, -84]], INK, 7); ke(w * .7, -128, 11, 11, '#e0453a'); },
  tooth: w => at(w / 2, -8, 0, 1, () => { kp('M-50 -76C-56 -122 -18 -126 0 -112C18 -126 56 -122 50 -76C46 -44 38 0 24 0C10 0 14 -40 0 -40S-10 0 -24 0C-38 0 -46 -44 -50 -76Z', '#fffdf6', 6); kl([[-26, -92], [-26, -72]], '#c9d4e6', 7); }),
  broccoli: w => at(w / 2, -4, 0, 1, () => { kp('M-20 0L-14 -56H14L20 0Z', '#a9d99a', 6); kp('M-56 -56C-84 -78 -58 -112 -34 -104C-30 -142 30 -142 34 -104C58 -112 84 -78 56 -56C30 -40 -30 -40 -56 -56Z', '#4fae57', 6); }),
  sock: w => at(w / 2, -6, 0, 1, () => { kp('M-30 -120H16V-50Q50 -40 60 -18Q58 0 30 0H-16Q-32 -6 -30 -34Z', '#e0453a', 6); kl([[-28, -98], [14, -98]], '#fffdf6', 10); kl([[-28, -74], [14, -74]], '#fffdf6', 10); }),
  pencil: w => at(w / 2, -34, -.12, 1, () => { kr(-90, -24, 150, 44, '#f8d12f', 4, 6); kp('M60 -24L104 -2L60 20Z', '#ffe6b0', 6); kp('M90 -9L104 -2L90 5Z', INK, 0); kr(-112, -24, 24, 44, '#ff9ac4', 8, 6); }),
  moon: w => { at(w / 2 - 14, -60, .3, 1, () => kp('M10 -56A58 58 0 1 0 50 26A46 46 0 0 1 10 -56Z', '#ffe066', 6)); kt('Z', w / 2 + 52, -74, 54, '#fffdf6', 9); kt('z', w / 2 + 88, -112, 40, '#fffdf6', 8); },
  clock: w => at(w / 2, -62, 0, 1, () => { ke(0, 0, 58, 58, '#fffdf6', 7); kl([[0, -32], [0, 0], [24, 12]], INK, 8); ke(-36, -58, 17, 13, '#e0453a'); ke(36, -58, 17, 13, '#e0453a'); }),
};
let builds = [], things = [], total = 1, done = 0, decals = [], news = 'WHAT A LOVELY QUIET DAY', skyline = [];
function block(x, w, h, [sign, roof], down) {
  const c = pick(size ? TOWER : WALL), b = { x, w, h, c, sign, roof, down, st: 0, t: 0, holes: 0, shake: 0, win: [], hp: w * h / 340 }; b.max = b.hp;
  const cols = Math.floor((w - 40) / 76), rows = Math.floor((h - 236) / 92), gap = (w - cols * 48) / (cols + 1);
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) b.win.push({ x: gap + i * (48 + gap), y: 100 + r * 92, ok: true });
  b.stuff = Array.from({ length: Math.round(h / 40) }, (_, i) => [rand(20, w - 70), Math.floor(i / 2.3) * 92 + 92, rand(24, 54), rand(20, 52), pick(['#e0453a', '#2f9be0', '#f8d12f', '#8a53d6', '#5dbb63', '#c98a5b'])]).filter(s => s[1] < h);
  return b;
}
function paint(b) { // the front of a building is a picture of its own, so a bite can be taken out of it
  const front = size ? paintTower : paintHouse, c = document.createElement('canvas'), w = b.w, h = b.h, q = b.fs ?? FS; c.width = Math.ceil((w + EDGE * 2) * q); c.height = Math.ceil((h + ROOF) * q); b.face = c; b.ctx = c.getContext('2d');
  const was = K; K = b.ctx; K.setTransform(q, 0, 0, q, EDGE * q, ROOF * q); K.lineCap = K.lineJoin = 'round'; front(b, w, h); K = was;
}
function paintHouse(b, w, h) {
  ROOFS[b.roof](w); kr(0, 0, w, h, b.c, 4, 7); K.fillStyle = '#3b2a2e1c'; K.fillRect(w - 26, 4, 22, h - 8);
  for (let i = 0; i < w * h / 9000; i++) { const x = rand(14, w - 60), y = rand(90, h - 150); kl([[x, y], [x + 22, y]], '#3b2a2e22', 5); }
  kr(-14, -14, w + 28, 26, '#fffdf6', 6, 6);
  K.font = '700 44px Gaegu,"Comic Sans MS",cursive'; const size = Math.min(44, 44 * (w - 64) / K.measureText(b.sign).width); kr(18, 28, w - 36, 54, pick(['#e0453a', '#2f6fc0', '#2f7f5f', '#8a53d6']), 10); kt(b.sign, w / 2, 55 + size * .32, size);
  for (const p of b.win) { kr(p.x, p.y, 48, 60, '#a5e0f5', 5, 5); kl([[p.x + 12, p.y + 30], [p.x + 26, p.y + 12]], '#fff', 5); kr(p.x - 6, p.y + 60, 60, 9, '#fffdf6', 3, 4); }
  const d = w / 2 - 34; kr(d, h - 112, 68, 112, '#8a5a3a', 6); ke(d + 54, h - 54, 5, 5, '#f8d12f', 3);
  for (const x of [22, w - 22 - (d - 44)]) kr(x, h - 100, d - 44, 66, '#a5e0f5', 6);
  for (let i = 0, n = Math.round((w - 8) / 34), k = (w - 8) / n; i < n; i++) { K.beginPath(); K.moveTo(4 + i * k, h - 134); K.lineTo(4 + (i + 1) * k, h - 134); K.lineTo(4 + (i + 1) * k, h - 112); K.arc(4 + (i + .5) * k, h - 112, k / 2, 0, PI); K.closePath(); K.fillStyle = i % 2 ? '#fffdf6' : '#e0453a'; K.fill(); ink(4); }
}
const CARC = ['#e0453a', '#2f9be0', '#5dbb63', '#8a53d6', '#ff9ac4', '#f8a51e'];
const wheelK = x => { ke(x, -20, 22, 22, '#3b3a42'); ke(x, -20, 9, 9, '#cfd6e6', 3); };
const THING = { // width, height, how hard it is, how it looks standing on (0, 0)
  car: [250, 120, 9, t => { kp('M-125 -22V-58Q-122 -72 -92 -76L-62 -112Q-56 -120 -44 -120H40Q52 -120 60 -112L88 -76Q122 -72 125 -50V-22Z', t.c); kp('M-76 -76L-50 -106H-6V-76Z', '#a5e0f5', 4); kp('M8 -76V-106H38L64 -76Z', '#a5e0f5', 4); ke(116, -50, 8, 9, '#ffe066', 3); wheelK(-74); wheelK(74); }],
  taxi: [250, 140, 9, t => { kr(-30, -140, 60, 24, '#fffdf6', 6, 4); kt('TAXI', 0, -121, 22, INK); THING.car[3]({ c: '#f8d12f' }); for (let i = 0; i < 9; i++) { K.fillStyle = i % 2 ? INK : '#fffdf6'; K.fillRect(-100 + i * 22, -52, 22, 11); } }],
  bus: [430, 190, 18, t => { kr(-215, -186, 430, 166, t.c, 20, 6); for (let i = 0; i < 5; i++) kr(-196 + i * 70, -166, 56, 54, '#a5e0f5', 6, 4); kr(160, -166, 44, 118, '#a5e0f5', 6, 4); kt('SCHOOL ON SUNDAY', -20, -66, 38, INK); ke(205, -40, 8, 9, '#ffe066', 3); wheelK(-130); wheelK(126); }],
  truck: [360, 190, 14, t => { kr(-180, -190, 240, 166, '#fffdf6', 8, 6); at(-60, -52, 0, .72, () => ROOFS.broccoli(0)); kt('VEGGIES', -60, -40, 34, INK); kp('M60 -140H122Q160 -130 172 -70V-24H60Z', t.c, 6); kp('M78 -126H116Q138 -118 146 -78H78Z', '#a5e0f5', 4); wheelK(-120); wheelK(112); }],
  lamp: [60, 330, 3, () => { kl([[0, 0], [0, -290], [16, -312], [52, -312]], INK, 15); kl([[0, 0], [0, -290], [16, -312], [52, -312]], '#7d8594', 8); kp('M36 -318H88L78 -292H46Z', '#ffe066'); }],
  tree: [150, 250, 4, () => { kp('M-13 0L-9 -110H9L13 0Z', '#8a5a3a'); kp('M-70 -110Q-96 -160 -50 -184Q-40 -240 10 -226Q66 -232 66 -180Q102 -150 64 -112Q20 -88 -70 -110Z', '#4fae57'); kl([[-36, -156], [-16, -162]], '#86d07f', 7); }],
  hydrant: [70, 80, 3, () => { kp('M-24 0V-54Q-24 -78 0 -78T24 -54V0Z', '#e0453a'); kr(-34, -48, 68, 15, '#e0453a', 6); kr(-30, -9, 60, 12, '#e0453a', 4); }],
  bin: [70, 96, 2, () => { kp('M-30 -80H30L24 0H-24Z', '#7d8594'); kr(-36, -94, 72, 15, '#a9b2c2', 7); kl([[-10, -64], [-8, -14]], INK, 4); kl([[10, -64], [8, -14]], INK, 4); }],
  post: [70, 130, 3, () => { kr(-8, -60, 16, 60, '#8a5a3a', 0); kp('M-34 -58V-104Q-34 -130 0 -130T34 -104V-58Z', '#2f6fc0'); kr(-20, -100, 40, 9, INK, 3, 0); }],
};
function makeCity() {
  builds = []; things = []; people = []; decals = []; done = 0; lastNews = ''; news = 'WHAT A LOVELY QUIET DAY';
  const decks = [SMALL, MID, TALL].map(l => [...l].sort(() => Math.random() - .5)), next = k => { const s = decks[k].shift(); decks[k].push(s); return s; };
  for (let x = 330, i = 0; x < TOWN - 360; i++) { const far = x / TOWN, k = i % 4 === 3 && far > .2 ? 2 : Math.random() < .75 - far * .7 ? 0 : 1, w = Math.round([rand(270, 330), rand(310, 380), rand(290, 340)][k]), h = Math.round([rand(290, 340), rand(420, 560), rand(640, 790)][k]); builds.push(block(x, w, h, next(k))); x += w + (i % 3 === 2 ? 190 : 34); }
  for (let x = TOWN + 260; x < ALL - 400;) { const w = Math.round(rand(300, 360)), h = Math.round(rand(620, 860)); builds.push(block(x, w, h, next(2), true)); x += w + rand(30, 120); }
  builds.forEach(paint);
  for (let x = 240, i = 0; x < ALL - 300; x += rand(130, 210), i++) add(pick(['lamp', 'lamp', 'tree', 'tree', 'hydrant', 'bin', 'post']), x, 644);
  for (let x = 900; x < ALL - 400; x += rand(430, 760)) add(pick(['car', 'car', 'car', 'taxi', 'bus', 'truck']), x, 706);
  total = builds.reduce((n, b) => n + (b.down ? 0 : b.max), 0) + things.reduce((n, t) => n + (t.x > TOWN ? 0 : t.wt * 3), 0);
  skyline = [.25, .5].map((f, i) => { const p = new Path2D(); for (let x = -200; x < ALL; ) { const w = rand(90, 220), h = rand(240, 620) - i * 130; p.rect(x, GY - h, w + 2, h + 40); if (Math.random() < .3) p.rect(x + w / 2, GY - h - 70, 8, 70); x += w; } return [f, p]; });
  Object.assign(boss, { st: 'none', hp: BLORG, shield: false, rage: false, x: LAIR, up: 0, fly: 0, foes: [], team: 0, power: 10, off: 0, k: 1, t: 0, hurt: 0, act: null });
}
function add(k, x, y) { const [w, h, wt] = THING[k]; things.push({ k, x, y, w, h, wt, c: pick(CARC), st: 0, z: 0, vx: 0, vz: 0, r: 0, vr: 0, t: 0, big: w > 200, dir: Math.random() < .5 ? -1 : 1 }); }

/* ---------- breaking things ---------- */
Object.assign(KIND, { chunk: [2.2, 330, -520, 1300], glass: [1.1, 300, -300, 1200], dust: [1.5, 110, -60], fire: [.62, 170, -90], ring: [.45, 0, 0], word: [1, 0, -70], slime: [.9, 300, -380, 1200], star: [1.4, 260, -160], feathers: [2.4, 260, -120, 90], conf: [4, 200, -500, 260] });
let words = 0, flash = 0, lastNews = '';
const word = (s, x, y, k = 1) => { if (clock - words < .55) return; words = clock; if (size) { const m = clamp(s.length * k * .0128, .08, .47) * cam.w; x = clamp(x, cam.x + m, cam.x + cam.w - m); } air('word', x, y, { say: s, s: k * Math.max(1, cam.w / 1700), r: rand(-.2, .2) }); };
function boom(x, y, r, loudness = r / 160) {
  scare(x);
  air('ring', x, y, { R: r * 1.5 }); const n = clamp(Math.round(r / 13), 3, 15);
  for (let i = 0; i < n; i++) air('fire', x + rand(-r, r) * .5, y + rand(-r, r) * .5, { s: r / 75 * rand(.7, 1.3) });
  for (let i = 0; i < r / 45; i++) air('dust', x + rand(-r, r) * .6, y + rand(-r, r) * .4, { s: r / 80 });
  if (r > 95 && Math.random() < .5) word(pick(['BOOM!', 'KAPOW!', 'SMASH!', 'KABOOM!', 'CRUNCH!', 'WHAM!']), x, y - r * .5);
  shake = Math.max(shake, Math.min(.5, r / 520)); bang(loudness, .25 + r / 500);
}
function hit(x, y, r, pow) { // everything inside the circle gets hurt
  let got = false; const wy = Math.min(y, GY - 24);
  for (const b of builds) if (!b.st) { const cx = clamp(x, b.x + 6, b.x + b.w - 6), cy = Math.max(wy, GY - b.h + 6); if (Math.hypot(cx - x, cy - wy) < r) { hurt(b, cx, cy, r, pow, x); got = true; } }
  for (const t of things) if (t.st === 0 && Math.hypot(clamp(x, t.x - t.w / 2, t.x + t.w / 2) - x, clamp(y, t.y - t.h, t.y) - y) < r) { launch(t, x, pow); got = true; }
  return hitBoss(x, y, r, pow) || got;
}
function score(v, x) { if (size) { S.done += v; return; } if (x > TOWN) return; done += v; const p = Math.min(100, done / total * 100); if (p <= save.best) return; const was = save.best, fresh = POWERS.filter(n => CA[n].at > was && CA[n].at <= p); save.best = p; if (fresh.length) unlock(fresh.at(-1)); else if (Math.floor(p) > Math.floor(was)) keep(); }
const pct = () => Math.min(100, done / total * 100);
function hurt(b, x, y, r, pow, from) {
  const c = b.ctx, top = GY - b.h, n = 11, q = Math.min(size ? 330 : 150, r * .68) * rand(.85, 1.15); b.shake = .22; b.holes++;
  c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * PI * 2, k = q * rand(.72, 1.12); c.lineTo(x - b.x + cos(a) * k, y - top + sin(a) * k); } c.closePath();
  c.globalCompositeOperation = 'source-atop'; c.lineWidth = 15; c.strokeStyle = INK; c.stroke();
  c.lineWidth = 5; for (let i = 0; i < 3; i++) { let a = rand(0, 6.3), cx = x - b.x + cos(a) * q, cy = y - top + sin(a) * q; const p = new Path2D(); p.moveTo(cx, cy); for (let j = 0; j < 3; j++) { a += rand(-.7, .7); cx += cos(a) * q * .4; cy += sin(a) * q * .4; p.lineTo(cx, cy); } c.stroke(p); }
  c.globalCompositeOperation = 'destination-out'; c.fill(); c.globalCompositeOperation = 'source-over';
  let g = 0; for (const p of b.win) if (p.ok && Math.hypot(b.x + p.x + 24 - x, top + p.y + 30 - y) < r * 1.25) { p.ok = false; g++; if (Math.hypot(b.x + p.x + 24 - x, top + p.y + 30 - y) > q) { const was = K; K = c; c.globalCompositeOperation = 'source-atop'; kr(p.x + 3, p.y + 3, 42, 54, '#3a3145', 0, 0); at(p.x, p.y, 0, 1, () => kp('M4 4L20 4L10 24L4 20ZM44 4V26L34 14ZM4 56L4 40L18 56ZM44 56L28 56L42 42Z', '#d6f1fb', 0)); c.globalCompositeOperation = 'source-over'; K = was; } for (let i = 0; i < 4; i++) air('glass', b.x + p.x + rand(0, 48), top + p.y + rand(0, 60)); }
  if (g) note(rand(1900, 2600), 900, .09, 'triangle', .05);
  for (let i = 0; i < clamp(r / 26, 2, 7); i++) air('chunk', x + rand(-q, q) * .6, y + rand(-q, q) * .6, { c: Math.random() < .7 ? b.c : '#fffdf6', floor: rand(650, 830), s: rand(.7, 1.2) * clamp(r / 90, .7, size ? 4 : 2) });
  scare(x); if (Math.random() < Math.min(.12, pow * .008)) fling(b, x, y, .8);
  const v = Math.min(pow, b.hp); b.hp -= v; score(v, b.x); if (b.hp <= .01) collapse(b, from < b.x + b.w / 2 ? 1 : -1);
}
function collapse(b, dir) {
  for (let i = 0, n = b.topple ? 9 : 6; i < n; i++) fling(b, b.x + rand(.08, .92) * b.w, GY - b.h * rand(.3, 1));
  b.st = 1; b.t = 0; b.dir = dir; b.topple = b.h > 600; shake = .7; bang(1.6, 1.3); news = `BREAKING NEWS: ${b.sign} IS GONE!`; word(b.topple ? 'TIMBER!' : 'CRASH!', b.x + b.w / 2, GY - b.h * .6, 1.5); BOYS[Math.random() < .5 ? 0 : 1].say = [pick(['Did you SEE that?!', 'Bye bye building!', 'Again! Again!', 'That was awesome!', b.topple ? 'TIMBERRR!' : 'Smashed it!']), 2];
  b.pile = Array.from({ length: 16 }, (_, i) => ({ x: rand(-.05, 1.05) * b.w, y: -rand(0, 34) * (1 - Math.abs(i / 8 - 1)) - rand(0, 26), w: rand(34, 96), h: rand(20, 46), r: rand(-.6, .6), c: pick([b.c, b.c, '#fffdf6', '#8d8792', '#c98a5b']) }));
}
function crumble(b, dt) {
  b.t += dt; const time = b.topple ? 1.5 : 1.15, k = b.t / time; shake = Math.max(shake, .15);
  if (!b.topple) for (let i = 0; i < 2; i++) { air('dust', b.x + rand(0, b.w), GY - rand(0, 40), { s: 2.2 }); if (Math.random() < .4) air('chunk', b.x + rand(0, b.w), GY - b.h * (1 - k) * rand(.4, 1), { c: b.c, floor: rand(650, 830), s: 1.4 }); }
  if (k < 1) return; b.st = 2; shake = .8; bang(2, 1.4);
  if (b.topple) { const ex = b.dir > 0 ? b.x + b.w : b.x; for (let d = 60; d < b.h; d += 110) { const x = ex + b.dir * d; hit(x, GY - 70, 105, 34); for (let i = 0; i < 4; i++) air('dust', x + rand(-60, 60), GY - rand(-20, 90), { s: 3 }); for (let i = 0; i < 3; i++) air('chunk', x, GY - 60, { c: b.c, floor: rand(650, 830), s: 1.6 }); } }
  for (let i = 0; i < 12; i++) air('dust', b.x + rand(0, b.w), GY - rand(0, 120), { s: 2.5 });
}
function launch(t, x, pow) { t.st = 1; score(t.wt * 3, t.x); const k = t.big ? 1 : 1.25; t.vz = rand(560, 820) * k + Math.min(260, pow * 6); t.vx = (Math.sign(t.x - x) || 1) * rand(120, 420); t.vr = rand(-7, 7); if (t.k === 'hydrant') decals.push({ k: 'water', x: t.x, y: t.y, t: 0 }); note(t.big ? 320 : 700, 90, .2, 'sawtooth', .05); for (let i = 0; i < 4; i++) air('bit', t.x, t.y - t.h / 2, { c: t.c }); if (t.big) word(pick(['HONK!', 'BEEP!', 'CLANG!']), t.x, t.y - 170); }
function flyThing(t, dt) {
  t.vz -= 1700 * dt; t.z += t.vz * dt; t.x += t.vx * dt; t.r += t.vr * dt; if (t.z > 0) return; t.z = 0; t.st = 2; t.t = 0; t.r = t.big ? rand(-.1, .1) + (Math.random() < .5 ? PI : 0) : 0;
  if (t.big) { boom(t.x, t.y - 50, 125); decals.push({ k: 'burn', x: t.x, y: t.y, r: 120 }); hit(t.x, t.y - 60, 135, 9); } else { bang(.3, .15); for (let i = 0; i < 4; i++) air('chunk', t.x, t.y - 20, { c: '#8d8792', floor: t.y, s: .6 }); }
}

/* ---------- the people. They panic, run away and fly out of buildings, but nobody ever gets hurt ---------- */
let people = [], nextWalker = 0, lastYell = 0, flung = 0;
const LOOK = { broccoli: ['chef'], tooth: ['mask', 'bald'], pencil: ['glasses', 'tie'], moon: ['nightcap'], clock: ['tie', 'bald'], sock: ['cap', 'curlers'], tank: ['cap', 'tie'], mast: ['curlers', 'glasses'] };
const YELL = ['AAAAH!', 'Run!', 'Not again!', 'My sandwich!', 'I want my mum!', 'Mind the robots!', 'I just parked there!', 'Nope nope nope!', 'My hat!', 'Is it lunch yet?'], WHEE = ['WHEEEEE!', 'I can fly!', 'I was on the loo!', 'Wrong stop!', 'Hello bird!', 'Best day ever!', 'I quit!', 'Woooaaah!'], FINE = ['I am OK!', 'Again! Again!', 'Where are my trousers?', 'Ta-daaa!', 'Ow, my dignity.'];
const RIDES = ['toilet', 'toilet', 'bath', 'chair', 'undies', 'undies', 'umbrella', 'balloon', 'balloon', null, null, null, null];
const person = (x, y, more) => ({ x, y, z: 0, vx: 0, vz: 0, r: 0, vr: 0, t: rand(0, 9), st: 'walk', dir: Math.random() < .5 ? -1 : 1, pace: rand(.85, 1.2), skin: pick(['#fbdcc4', '#dba77d', '#8d5a3b', '#f0c39c']), hair: pick(['#38251f', '#17151a', '#c9772f', '#d9d4cc', '#e6b93f']), shirt: pick(['#e0453a', '#2f9be0', '#5dbb63', '#8a53d6', '#ff9ac4', '#f8a51e']), legs: pick(['#3b4a6b', '#6b4a3c', '#4a4653']), wear: pick(['cap', 'tie', 'glasses', 'curlers', 'bald', null, null]), ride: null, say: null, ...more });
const yell = (p, list, gap = .9) => { if (clock - lastYell < gap) return; lastYell = clock; p.say = [pick(list), 1.5]; };
function scare(x, far = 800) { for (const p of people) if (p.st === 'walk' && Math.abs(p.x - x) < far || p.st === 'run' && Math.abs(p.x - x) < 260) { if (p.st === 'walk') { p.st = 'run'; p.hop = .35; yell(p, YELL); } p.dir = p.x < x ? -1 : 1; } }
function fling(b, x, y, power = 1) { // one person leaves a building the quick way
  if (people.length > 46) people.splice(people.findIndex(p => p.st !== 'fly'), 1); flung++;
  const ride = pick(RIDES), side = Math.sign(x - b.x - b.w / 2) || 1, land = rand(640, 800), p = person(x, land, { st: 'fly', ride, ...(Math.random() < .5 && { wear: pick(LOOK[b.roof]) }), z: land - y, vz: rand(620, 1150) * power, vx: (side * rand(60, 430) + rand(-160, 160)) * power, vr: rand(4, 11) * side, t: 0, dir: side, bounces: 0, cx: x, turns: rand(0, 6) });
  if (ride === 'undies' || ride === 'umbrella') { p.vr = 0; p.vz *= .95; } if (ride === 'balloon') { p.life = rand(1.8, 2.8); p.vr = 0; } people.push(p); yell(p, WHEE, .5); if (Math.random() < .5) note(500, 1500, .4, 'sine', .05);
  if (ride === 'toilet' && Math.random() < .6) news = 'MAN SEEN FLYING PAST ON A TOILET'; else if (ride === 'undies' && Math.random() < .5) news = 'GIANT UNDERPANTS SAVE THE DAY';
}
function movePeople(dt) {
  if ((nextWalker -= dt) < 0) { nextWalker = .45; const max = fighting() ? 0 : act === 'robot' ? 12 : 8; if (people.filter(p => p.st === 'walk').length < max) { const side = Math.random() < .5 ? -1 : 1, x = side > 0 ? cam.x - 90 : cam.x + cam.w + 90; if (x > 60 && x < wide() - 60) people.push(person(x, rand(636, 694), { dir: side })); } }
  if (act === 'robot' && !scene) BOYS.forEach(b => scare(b.x, 950));
  for (const p of people) {
    p.t += dt; if (p.say && (p.say[1] -= dt) < 0) p.say = null;
    if (p.st === 'walk') p.x += p.dir * 75 * p.pace * dt;
    else if (p.st === 'run') { p.hop = Math.max(0, (p.hop ?? 0) - dt); p.z = p.hop > 0 ? sin(p.hop / .35 * PI) * 60 : 0; p.x += p.dir * 520 * p.pace * dt; if (Math.random() < dt * 4) air('dust', p.x - p.dir * 14, p.y - 4, { s: .5 }); }
    else if (p.st === 'dizzy') { p.r = 0; if (p.t > 1.3) { p.st = 'run'; p.ride = null; p.hop = .35; p.dir = p.x < midX() ? -1 : 1; } }
    else {
      if (p.ride === 'balloon' && p.t < p.life) { p.turns += dt * 7; const a = p.turns; p.vx = cos(a) * 640 + p.dir * 170; p.vz = sin(a) * 640 + 60; p.r = Math.atan2(-p.vz, p.vx) + PI / 2; if (Math.random() < .5) air('gas', p.x, p.y - p.z - 50, { s: .5, vx: -p.vx * .2, vy: p.vz * .2 }); p.z = Math.max(150, p.z); }
      else { const soft = (p.ride === 'undies' || p.ride === 'umbrella') && p.vz < 0; p.vz -= (soft ? 500 : 1500) * dt; if (soft) { p.vz = Math.max(p.vz, -170); p.vx *= 1 - dt * .8; p.r = sin(p.t * 3) * .22; } else p.r += p.vr * dt; }
      p.x += p.vx * dt; p.z += p.vz * dt;
      if (p.z <= 0) { p.z = 0; const soft = p.ride === 'undies' || p.ride === 'umbrella'; if (!soft && p.bounces++ < 2) { p.vz = 520 / p.bounces; p.vx *= .55; p.vr *= .6; note(180, 620, .16, 'sine', .07); air('dust', p.x, p.y, { s: .9 }); if (p.bounces === 1) word(pick(['BOING!', 'BONK!', 'PLOP!']), p.x, p.y - 150, .7); } else { p.st = 'dizzy'; p.t = soft ? .7 : 0; p.r = p.vx = p.vz = 0; yell(p, FINE, .4); } }
    }
  }
  people = people.filter(p => p.st === 'fly' || p.st === 'dizzy' || (p.x > cam.x - 260 && p.x < cam.x + cam.w + 260));
}
function drawPerson(p) {
  if (size) return tinyPerson(p);
  const run = p.st === 'run', fly = p.st === 'fly', walk = p.st === 'walk', panic = run || fly, s = p.t * (run ? 24 : 7) * p.pace, k = run ? 17 : walk ? 9 : 0, seat = p.ride === 'toilet' || p.ride === 'chair' || p.ride === 'bath';
  if (p.x < cam.x - 300 || p.x > cam.x + cam.w + 300) return; ke(p.x, p.y, clamp(26 - p.z / 40, 8, 26), 6, '#1a102433', 0);
  at(p.x, p.y - p.z, 0, 1.12, () => {
    K.translate(0, -56); K.rotate(p.r); K.translate(0, 56);
    if (p.ride === 'undies') { kl([[-24, -72], [-58, -168]], INK, 3); kl([[24, -72], [58, -168]], INK, 3); kp('M-78 -236Q0 -258 78 -236L70 -160Q38 -166 18 -148Q0 -168 -18 -148Q-38 -166 -70 -160Z', '#fffdf6', 5); kl([[-76, -226], [76, -226]], '#e0453a', 6); for (const [x, y] of [[-44, -196], [0, -200], [44, -196]]) ke(x, y, 8, 8, '#ff9ac4', 0); }
    if (p.ride === 'umbrella') { kl([[26, -70], [26, -190]], INK, 5); kp('M-52 -176Q-40 -236 26 -240Q92 -236 104 -176Q84 -190 66 -176Q46 -190 26 -176Q6 -190 -14 -176Q-34 -190 -52 -176Z', p.shirt, 5); }
    if (p.ride === 'toilet') { kr(-46, -76, 22, 46, '#fffdf6', 5, 4); kp('M-30 -36H34Q34 -10 12 -8L16 6H-22L-18 -8Q-32 -14 -30 -36Z', '#fffdf6', 4); }
    if (p.ride === 'chair') { kr(-36, -84, 12, 54, '#3b3a42', 5, 4); kr(-30, -36, 58, 11, '#3b3a42', 5, 4); kl([[0, -26], [0, -4]], INK, 6); kl([[-22, 2], [0, -6], [22, 2]], INK, 6); }
    const foot = seat ? [[30, -12], [38, -16]] : fly ? [[-20 + sin(p.t * 20) * 9, 0], [20 + sin(p.t * 20 + 2) * 9, 0]] : p.st === 'dizzy' ? [[26, -2], [34, -2]] : [[sin(s) * k, -Math.max(0, cos(s)) * k * .6], [-sin(s) * k, -Math.max(0, -cos(s)) * k * .6]], low = p.st === 'dizzy' ? 22 : 0, flip = p.dir;
    K.scale(flip, 1); K.translate(0, low); foot.forEach(([x, y], i) => { const c = [i ? 7 : -7, -36], f = [x, y - low]; kl([c, f], INK, 14); kl([c, f], p.legs, 8); ke(f[0] + 4, f[1] - 1, 9, 5, '#3b3a42', 3); });
    const wave = sin(p.t * 26) * 9, hands = p.ride === 'undies' ? [[-24, -92], [24, -92]] : p.ride === 'umbrella' ? [[-30, -84 + wave], [26, -84]] : panic ? [[-32 + wave * .4, -104 + wave], [32 + wave * .4, -104 - wave]] : p.st === 'dizzy' ? [[-24, -36], [24, -36]] : [[-20 - sin(s) * 8, -40], [20 - sin(s) * 8, -40]];
    hands.forEach(([x, y], i) => { const a = [i ? 15 : -15, -62]; kl([a, [x, y]], INK, 13); kl([a, [x, y]], p.shirt, 7); ke(x, y, 6, 6, p.skin, 3); });
    kr(-18, -70, 36, 38, p.wear === 'chef' || p.wear === 'mask' ? '#fffdf6' : p.shirt, 11, 4); if (p.wear === 'tie') kp('M-4 -68H4L6 -44L0 -38L-6 -44Z', '#e0453a', 2);
    if (p.ride === 'bath') { kr(-50, -46, 100, 14, '#fffdf6', 7, 4); kp('M-44 -34H44Q42 2 22 4H-22Q-42 2 -44 -34Z', '#fffdf6', 4); for (const [x, r] of [[-34, 11], [-14, 13], [10, 12], [32, 11]]) ke(x, -50, r, r, '#fff', 2, '#bfe3f2'); }
    const look = p.wear; if (look !== 'bald') ke(0, -96, 28, 26, p.hair, 4); ke(1, -91, 25, 23, p.skin, 4); if (look !== 'bald' && look !== 'chef' && look !== 'nightcap') kp('M-24 -96Q-22 -118 2 -118Q26 -116 26 -96Q12 -106 -2 -104Q-14 -102 -24 -96Z', p.hair, 0);
    if (p.st === 'dizzy') for (const x of [-7, 13]) { kl([[x - 4, -98], [x + 4, -90]], INK, 3); kl([[x + 4, -98], [x - 4, -90]], INK, 3); } else for (const x of [-7, 13]) { ke(x, -94, panic ? 8 : 5, panic ? 9 : 6, '#fff', 2.5); ke(x + 1.5, -94, 2.6, 2.6, INK, 0); }
    if (panic) ke(4, -78, 6, 5 + Math.abs(wave) * .3, '#6d2133', 2.5); else kl([[-3, -80], [3, -78], [9, -80]], INK, 3);
    if (look === 'chef') kp('M-20 -108H22V-122Q38 -130 26 -142Q18 -154 2 -146Q-14 -156 -24 -142Q-36 -130 -20 -122Z', '#fffdf6', 4); if (look === 'cap') { kp('M-24 -102Q-22 -124 2 -124Q26 -122 26 -102Z', '#2f9be0', 4); kl([[22, -102], [42, -100]], INK, 7); } if (look === 'nightcap') { kp('M-26 -102Q-14 -132 -44 -146Q14 -146 27 -102Z', '#8a53d6', 4); ke(-46, -144, 7, 7, '#fffdf6', 3); } if (look === 'curlers') for (const x of [-18, 1, 20]) kr(x - 8, -124, 16, 13, '#ff9ac4', 5, 3); if (look === 'glasses') { for (const x of [-7, 13]) ke(x, -94, 11, 11, null, 3); kl([[4, -94], [2, -94]], INK, 3); } if (look === 'mask') ke(4, -79, 14, 8, '#a5e0f5', 3);
    if (p.st === 'dizzy') for (let i = 0; i < 3; i++) at(cos(p.t * 7 + i * 2.1) * 30, -128 + sin(p.t * 7 + i * 2.1) * 8, p.t * 4, .8, () => kp(STAR, '#ffe066', 2));
  });
  if (p.say) { const q = Math.max(.75, cam.w / 2100); at(p.x, p.y - p.z - (p.ride === 'undies' || p.ride === 'umbrella' ? 300 : 175), 0, q, () => { K.font = '700 34px Gaegu,"Comic Sans MS",cursive'; const w = K.measureText(p.say[0]).width + 30; kp('M-8 14L0 32L10 14Z', '#fffdf6', 4); kr(-w / 2, -28, w, 45, '#fffdf6', 20, 4); kt(p.say[0], 0, 5, 34, INK); }); }
}

/* ---------- flying attacks. Each goes from the boy to where you point ---------- */
let shots = [], beams = [], turn = 0;
const fistAt = (b, k = 1) => { const s = scaleOf(b); return [b.x + b.dir * 40 * s * k, b.y - b.h - b.seat - 72 * s]; };
function shot(k, b, more = {}) {
  const [x0, y0] = fistAt(b), x1 = mouse.x + (b.i ? 1 : -1) * rand(4, 34), y1 = Math.min(mouse.y + rand(-16, 16), 800);
  const s = { k, i: b.i, x0, y0, x1, y1, x: x0, y: y0, t: 0, arc: 0, speed: 1500, r: 70, pow: 4, spin: 0, seed: rand(0, 9), next: 0, ...more }; s.d ??= clamp(Math.hypot(s.x1 - s.x0, s.y1 - s.y0) / s.speed, .08, 1.6); shots.push(s); return s;
}
const LAND = {
  pillow: s => { for (let i = 0; i < 26; i++) air('feathers', s.x + rand(-90, 90), s.y + rand(-60, 60)); word('FLOOMP!', s.x, s.y - 90, 1.2); },
  dart: s => { for (let i = 0; i < 3; i++) air('bit', s.x, s.y, { c: COL[s.i] }); air('ring', s.x, s.y, { R: 46 }); bang(.12, .1); },
  star: s => { air('ring', s.x, s.y, { R: 40 }); bang(.12, .1); }, note: () => {}, saw: () => {}, board: s => boom(s.x, s.y, s.r),
  gas: s => { for (let i = 0; i < 16; i++) air('gas', s.x + rand(-150, 150), s.y + rand(-110, 110), { s: 3 }); boom(s.x, s.y, s.r, 1.8); word('PFFFFT-BOOM!', s.x, s.y - 80, 1.5); },
};
function between(o, draw) { // in-between frames: two fading copies on the way from where it was a moment ago, so the eye can follow fast things
  const p = o.was ??= []; p.push([o.x, o.y, clock]); while (p.length > 2 && clock - p[0][2] > .07) p.shift(); const [x, y] = p[0], d = Math.hypot(o.x - x, o.y - y);
  if (d > cam.w * .012) for (const k of [.35, .7]) see(k * .55, () => draw(x + (o.x - x) * k, y + (o.y - y) * k)); draw(o.x, o.y);
}
function moveShot(s, dt) {
  s.t += dt; const k = Math.min(1, s.t / s.d);
  if (s.k === 'quake') { s.x = s.x0 + s.dir * s.t * 1250; if ((s.next -= dt) < 0) { s.next = .06; hit(s.x, GY - rand(30, 380), 82, s.pow); const c = pick(['#ff5fa2', '#ffe066', '#5fe0c8', '#8a7bff']); for (let i = 0; i < 3; i++) air('bit', s.x, 690, { c, vy: -500 }); air('dust', s.x, 660, { s: 1.4 }); shake = Math.max(shake, .15); } return s.t < .95; }
  if (s.k === 'tide') { s.x = s.x0 + s.dir * s.t * 1150; if ((s.next -= dt) < 0) { s.next = .055; for (const y of [60, 250, 420]) hit(s.x + s.dir * 60, GY - y + rand(-40, 40), 105, s.pow); for (let i = 0; i < 5; i++) air('drop', s.x + rand(-90, 90), GY - rand(100, 480), { s: 2 }); shake = Math.max(shake, .2); } return s.t < 2.1; }
  const ox = s.x, oy = s.y, back = s.home ? sin(k * PI) : k, e = s.fall ? k * k : back; s.x = s.x0 + (s.x1 - s.x0) * e; s.y = s.y0 + (s.y1 - s.y0) * e - s.arc * 4 * k * (1 - k); s.a = Math.atan2(s.y - oy, s.x - ox); s.spin += dt * 16;
  if (s.trail && Math.random() < .8) air(s.trail, s.x, s.y, { s: s.r / 130, vx: 0, vy: 0 });
  if (s.pierce && (s.next -= dt) < 0) { s.next = .06; if (hit(s.x, s.y, s.r, s.pow)) bang(.2, .12); }
  if (k < 1) return true; if (s.wait > 0) { s.wait -= dt; return true; }
  if (!s.pierce) { hit(s.x, s.y, s.r, s.pow); (LAND[s.k] ?? (() => boom(s.x, s.y, s.r)))(s); if (s.y > GY + 20 && s.r > 100) decals.push({ k: 'burn', x: s.x, y: Math.max(660, s.y), r: s.r * .7 }); }
  return false;
}
const BLOCKS = [[[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [3, 0]]];
const SHOT = {
  fist: s => { K.rotate(s.a ?? 0); K.globalAlpha = .9; kp('M-120 -26Q-40 -34 -20 -30V30Q-40 34 -120 26Q-70 0 -120 -26Z', '#ffe06688', 0); kr(-26, -30, 26, 60, '#fffdf6', 6); kp('M0 -32Q46 -40 50 -4Q50 34 16 34H0Z', ['#f8d12f', '#e0453a'][s.i]); kl([[14, -8], [44, -8]], INK, 4); kl([[14, 10], [44, 10]], INK, 4); },
  dart: s => { const was = g; K.scale(1.3, 1.3); DRAW.dart({ r: s.a ?? 0, c: COL[s.i] }); },
  ball: s => { K.rotate(s.a ?? 0); kp('M-120 0Q-60 -46 0 -36V36Q-60 46 -120 0Z', '#ff8a2b', 4); kp('M-74 0Q-40 -24 0 -22V22Q-40 24 -74 0Z', '#ffe066', 0); K.rotate(s.spin); ke(0, 0, 32, 32, '#fffdf6'); for (let i = 0; i < 3; i++) { K.rotate(2.1); ke(0, -20, 8, 7, INK, 0); } },
  star: s => { K.rotate(s.spin * 2); kp('M0 -34L9 -9L34 0L9 9L0 34L-9 9L-34 0L-9 -9Z', '#cfd6e6'); ke(0, 0, 6, 6, INK, 0); },
  saw: s => { K.rotate(s.spin * 1.6); for (let i = 0; i < 12; i++) { K.rotate(PI / 6); kp('M-14 -62L6 -88L16 -60Z', '#cfd6e6', 4); } ke(0, 0, 66, 66, '#c87a35', 6); ke(0, 0, 54, 54, '#f6b93f', 0); for (let i = 0; i < 6; i++) { K.rotate(PI / 3); ke(0, -32, 11, 11, '#c8432e', 0); } },
  board: s => { K.rotate(s.spin * 1.3); kr(-70, -11, 140, 22, ['#8a53d6', '#2fb574'][s.i], 11); ke(-42, 18, 10, 10, '#fffdf6'); ke(42, 18, 10, 10, '#fffdf6'); },
  wheel: s => { K.rotate(s.spin); ke(0, 0, 50, 50, null, 20); ke(0, 0, 50, 50, null, 9, '#ff8a2b'); for (let i = 0; i < 4; i++) { K.rotate(PI / 4); kl([[-42, 0], [42, 0]], '#cfd6e6', 4); } },
  pillow: s => { K.rotate(sin(s.t * 9) * .2); kp('M-130 -84Q0 -56 130 -84Q104 0 130 84Q0 56 -130 84Q-104 0 -130 -84Z', ['#8fd0ee', '#fffdf6'][s.i], 7); kl([[-70, -40], [60, -44]], '#c9c2c8', 7); },
  note: s => { K.rotate(s.a ?? 0); const c = ['#ff5fa2', '#5fe0c8'][s.i]; for (let i = 0; i < 3; i++) { K.beginPath(); K.arc(-60 - i * 34, 0, 66 + i * 4, -.9, .9); ink(17 - i * 3); K.beginPath(); K.arc(-60 - i * 34, 0, 66 + i * 4, -.9, .9); ink(10 - i * 2, c); } },
  rocket: s => { K.rotate(s.a ?? 0); kp('M-44 -14L-100 0L-44 14Z', '#ffb52b', 4); kp('M-44 -20H24Q58 -14 66 0Q58 14 24 20H-44Z', '#fffdf6'); kp('M24 -20Q58 -14 66 0Q58 14 24 20Z', '#e0453a'); kp('M-44 -20L-64 -40H-24L-10 -20ZM-44 20L-64 40H-24L-10 20Z', '#e0453a'); },
  bomb: s => { K.rotate((s.a ?? 0) - PI / 2); kp('M-20 -58H20L12 -34H-12Z', '#e0453a'); ke(0, 0, 34, 42, '#4a4653'); kl([[-14, -14], [-8, -24]], '#fff', 6); },
  block: s => { const l = BLOCKS[Math.floor(s.seed * 7) % 4], c = COLS[Math.floor(s.seed * 3) % 4]; K.rotate(Math.floor(s.t * 6) * PI / 2); for (const [x, y] of l) { kr(x * 74 - 111, y * 74 - 74, 74, 74, c, 6, 7); kl([[x * 74 - 96, y * 74 - 58], [x * 74 - 62, y * 74 - 58]], '#ffffffaa', 8); } },
  gas: s => { const k = 1.2 + s.t * 2.4 + sin(clock * 20) * .08; K.scale(k, k); K.globalAlpha = .9; kp('M-52 26C-92 26-88-22-48-24C-46-66 20-72 30-38C76-46 94 18 52 30C32 52-30 52-52 26Z', '#c9d95a'); ke(-14, -8, 6, 8, INK, 0); ke(20, -8, 6, 8, INK, 0); kp('M-16 12Q2 28 22 12Z', INK, 0); },
  rfist: s => { K.rotate(s.a ?? 0); K.scale(1.25, 1.25); kp('M-70 -44Q-210 -30 -290 0Q-210 30 -70 44Z', '#ff8a2b', 7); kp('M-70 -26Q-140 -16 -190 0Q-140 16 -70 26Z', '#ffe066', 0); robotFist(s.i); },
};
const COLS = ['#e0453a', '#2f9be0', '#8a53d6', '#5dbb63'];

/* ---------- the powers: everything they could already do, now with a smash ---------- */
const CA = {}, off = { spots: undefined, front: undefined, back: undefined, fx: undefined, tap: undefined, place: undefined };
const power = (n, at, name, how, more) => { CA[n] = { ...ACTS[n], ...off, at, name, how, rate: .4, ...more }; };
const throwing = (b, t, extra = {}) => b.kick > .1 ? { ...roam(b, t), hr: [112 + cos(b.aim) * 54, 152 + sin(b.aim) * 54], hl: [70, 168], rot: b.kick * 7, eyes: 'open', mouth: 'big', ...extra } : { ...roam(b, t), ...extra };
const sky = (b, more) => ({ x0: mouse.x + (b.i ? 130 : -130) * .7, x1: mouse.x + (b.i ? 130 : -130) * .5, y0: cam.y - 200, fall: true, ...more });
const roofAt = x => { const b = builds.find(b => !b.st && x > b.x && x < b.x + b.w); return b ? GY - b.h : 720; };
const GLOVE = i => C(0, 0, 21, ['#f8d12f', '#e0453a'][i], o()) + L('M-6 -8Q4 -14 12 -6', '#fff', 4);
const TUBCAR = i => wheel(58, 208, 11) + wheel(142, 208, 11) + P('M24 150H176Q172 200 150 206H50Q28 200 24 150Z', '#fffdf6', o(4)) + R(16, 140, 168, 15, '#fffdf6', 8, o(4)) + [[40, 136, 15], [66, 130, 17], [96, 134, 16], [126, 130, 18], [156, 136, 15]].map(([x, y, r]) => C(x, y, r, '#fff', 'stroke="#bfe3f2" stroke-width="3"')).join('') + G('translate(172 126) scale(.6)', P('M-34 8Q-40 40 0 40T38 8Q24 18 8 10Q-10 0 -34 8Z', '#f8d12f') + C(12, -8, 21, '#f8d12f', o()) + P('M30 -8L50 -4L31 4Z', '#ff8a2b') + C(18, -13, 4, INK));
const ROBOICON = () => L('M100 20V2', INK, 6) + C(100, -4, 9, '#e0453a', o(4)) + P('M36 92Q36 20 100 20T164 92Z', '#a5e0f5', o(5)) + R(24, 90, 152, 62, '#f8d12f', 14, o(5)) + R(46, 106, 108, 26, INK, 13) + C(76, 119, 9, '#5fe0c8') + C(124, 119, 9, '#5fe0c8') + R(4, 100, 20, 40, '#e0453a', 8, o(5)) + R(176, 100, 20, 40, '#e0453a', 8, o(5));

power('hang', 0, 'Power punch', 'Hold on a building to punch it', { hold: GLOVE, lines: ['Hi-ya!', 'Smash it!', 'Nobody needs homework!', 'One more punch!'], pose: throwing, rate: .32, fire: b => shot('fist', b, { r: 66, pow: 3.4 }), sfx: () => note(300, 120, .1, 'square', .03) });
power('blaster', 0, 'Foam blasters', 'Super fast foam darts', { rate: .13, fire: b => shot('dart', b, { r: 46, pow: 1.5, speed: 2100 }), sfx: () => note(900, 300, .07, 'square', .025) });
power('ball', 0, 'Fire football', 'Kick a flaming football', { rate: .55, fire: b => shot('ball', b, { r: 100, pow: 7, arc: 150, speed: 1300, trail: 'fire' }), sfx: () => note(200, 700, .12, 'triangle', .07) });
power('skate', 3, 'Skate smash', 'Spinning boards that come back', { jump: true, ram: 6, rate: .5, fire: b => shot('board', b, { r: 74, pow: 1.5, home: true, pierce: true, d: .75 }), sfx: () => note(500, 900, .12, 'triangle', .06) });
power('ninja', 7, 'Ninja stars', 'Three stars at once', { jump: true, rate: .32, fire: b => { for (const k of [-1, 0, 1]) shot('star', b, { r: 58, pow: 2.6, speed: 2000, x1: mouse.x + (b.i ? 1 : -1) * 30 + k * 60, y1: Math.min(790, mouse.y + k * 90) }); }, sfx: () => note(1400, 2200, .08, 'triangle', .05) });
power('pizza', 12, 'Pizza saws', 'They slice through everything', { hold: () => SLICE, hang: -20, pose: throwing, rate: .62, fire: b => { const [x, y] = fistAt(b); shot('saw', b, { r: 96, pow: 2.1, home: true, pierce: true, d: 1, x1: x + (mouse.x - x) * 1.35, y1: Math.min(760, y + (mouse.y - y) * 1.35) }); }, sfx: () => note(240, 900, .3, 'sawtooth', .04) });
power('bike', 18, 'Bike blitz', 'Flaming wheels, and ram the cars', { jump: true, ram: 12, rate: .42, fire: b => shot('wheel', b, { r: 112, pow: 9, arc: 90, trail: 'fire' }), sfx: () => note(160, 420, .15, 'sawtooth', .05) });
power('pillow', 24, 'Pillow bombs', 'Giant pillows from the sky', { spots: undefined, each: false, rate: .6, fire: b => shot('pillow', b, sky(b, { d: .5 + b.i * .12, r: 165, pow: 15 })), sfx: () => note(900, 200, .35, 'sine', .07) });
power('rock', 30, 'Rock blast', 'Sound waves that break walls', { rate: .34, fire: b => shot('note', b, { r: 92, pow: 2.5, pierce: true, speed: 1300 }), sfx: () => { note(pick([110, 131, 147, 165]), 104, .3, 'sawtooth', .08); note(pick([220, 262, 294]), 210, .3, 'square', .03); } });
power('kart', 36, 'Kart rockets', 'Race, ram and fire rockets', { ram: 16, rate: .38, fire: b => shot('rocket', b, { r: 128, pow: 13, arc: rand(40, 260), trail: 'smoke' }), sfx: () => note(140, 700, .25, 'sawtooth', .05) });
power('dance', 42, 'Disco quake', 'Dance so hard the ground cracks', { rate: .8, pose: (b, t) => b.speed > 90 ? roam(b, t) : { eyes: 'happy', mouth: 'open', ...MOVES[Math.floor(t / 1.1) % MOVES.length](t + b.i * .15) }, fire: b => { for (const dir of [-1, 1]) shots.push({ k: 'quake', i: b.i, dir, x0: b.x, x: b.x, y: 640, t: 0, next: 0, pow: 7.5 }); air('ring', b.x, b.y, { R: 260 }); }, sfx: () => { note(65, 50, .3, 'sine', .3); note(pick([523, 659, 784]), 520, .2, 'square', .04); } });
power('dino', 48, 'Dino fire', 'Hold to breathe fire. RAAAWR!', { ram: 30, stream: (b, dt) => { const s = scaleOf(b), x = b.x + b.dir * 105 * s, y = b.y - 205 * s, a = Math.atan2(mouse.y - y, mouse.x - x), d = Math.min(760, Math.hypot(mouse.x - x, mouse.y - y)); b.kick = .5; for (let i = 0; i < 3; i++) air('fire', x + cos(a) * 30, y + sin(a) * 30, { vx: cos(a + rand(-.12, .12)) * d * 1.9, vy: sin(a + rand(-.12, .12)) * d * 1.9, s: rand(.9, 1.7) }); if (b.beat) for (const k of [.5, 1]) hit(x + cos(a) * d * k, y + sin(a) * d * k, 88, 1.9); }, sfx: () => bang(.25, .2) });
power('jet', 54, 'Jet bombs', 'Fly over the roofs and drop bombs', { fx: ACTS.jet.fx, rate: .3, fire: b => { const x1 = b.x + rand(-50, 50), y1 = Math.max(b.y + 40, roofAt(x1) + 70); shot('bomb', b, { x0: b.x, y0: b.y, x1, y1: Math.min(y1, 730), d: clamp((y1 - b.y) / 1500, .15, .7), fall: true, r: 152, pow: 17 }); }, sfx: () => note(1100, 300, .3, 'sine', .06) });
power('games', 60, 'Block drop', 'Giant blocks fall out of the game', { off: 120, pose: (b, t) => ({ ...roam(b, t), hl: [78, 170 + sin(t * 17) * 2], hr: [122, 170 + cos(t * 19) * 2], hold: [100, 170], mouth: 'grit' }), rate: .44, fire: b => shot('block', b, sky(b, { d: .55 + b.i * .14, r: 172, pow: 19 })), sfx: () => { note(660, 660, .07); setTimeout(() => note(880, 880, .09), 70); } });
power('hero', 66, 'Laser eyes', 'Fly, and hold to melt walls', { stream: (b, dt) => { const s = scaleOf(b), x = b.x + b.dir * 10, y = b.y - b.p.up * s - 116 * s, c = ['#ff4d3d', '#3fc3ff'][b.i]; beams.push([x - 24, y, mouse.x, mouse.y, c, 11], [x + 24, y, mouse.x, mouse.y, c, 11]); b.kick = .5; if (Math.random() < .5) air('fire', mouse.x + rand(-20, 20), mouse.y + rand(-20, 20)); if (b.beat) hit(mouse.x, mouse.y, 92, 5.4); }, sfx: () => note(1500, 1100, .12, 'sawtooth', .03) });
power('bath', 72, 'Bath tsunami', 'A giant wave with a giant duck', { swim: true, pf: TUBCAR, ram: 20, off: 150, fast: 800, rate: 1.25, pose: (b, t) => ({ up: 12 + sin(t * 9 + b.i) * 3, rot: 4, eyes: 'happy', mouth: 'open', hl: [50, 118 + sin(t * 7) * 18], hr: [150, 118 - sin(t * 7) * 18] }), fire: b => { if (b.i && !duo()) return; const dir = mouse.x < midX() ? -1 : 1; shots.push({ k: 'tide', dir, x0: midX() - dir * 500, x: midX(), y: GY, t: 0, next: 0, pow: 7 }); word('SPLOOOSH!', midX(), 300, 1.5); }, sfx: () => bang(1, 1.4) });
power('fart', 78, 'Mega fart', 'Wait for it...', { rate: .7, fire: b => shot('gas', b, { d: .45, wait: .3, r: 235, pow: 40 }), sfx: () => { note(130, 55, .5, 'sawtooth', .13); note(97, 48, .5, 'square', .06); } });
power('robot', 85, 'GIANT ROBOTS', 'Climb in. Something is waiting downtown', { ...off, icon: ['-6 -16 212 180', ROBOICON], mech: true, fly: false, off: 520, top: 330, lines: ['I am HUGE!', 'Stomp stomp stomp!', 'Robot power!', 'The buildings look tiny!'], fast: 1050, rate: .22, hold: null,
  pose: (b, t) => ({ fl: [94, 209], fr: [106, 209], hl: [66, 172 + sin(t * 5) * 4], hr: [134, 172 - sin(t * 5) * 4], eyes: b.ouch > 0 ? 'strain' : 'open', mouth: b.ouch > 0 ? 'grit' : b.kick > .2 ? 'big' : 'smile' }),
  fire: b => { if (!duo() && b.i !== turn % 2 || boss.off > 0) return; const arm = b.arm = 1 - (b.arm ?? 0); b.punch[arm] = 1; const x0 = b.x + b.dir * (arm ? 250 : -200), y0 = b.y - 760; shot('rfist', b, { x0, y0, speed: 3400, r: 205, pow: 46, arc: rand(-40, 90) }); }, sfx: () => { turn++; note(190, 60, .18, 'sawtooth', .07); } });
const POWERS = Object.keys(CA).sort((a, b) => CA[a].at - CA[b].at), have = n => CA[n].at <= save.best;

/* ---------- the giant robots ---------- */
const MECH = [{ main: '#f8d12f', dark: '#d9a520', trim: '#2f9be0', badge: '#fffdf6' }, { main: '#e0453a', dark: '#b02f2a', trim: '#4c5a38', badge: '#f8d12f' }], SEAT = 800;
BOYS.forEach(b => { b.drop = 0; b.punch = [0, 0]; b.ouch = 0; b.stepped = 0; });
const steps = b => { const k = clamp(b.speed / 350, 0, 1), p = b.phase / 210; return { k, p, bob: Math.abs(sin(p)) * 24 * k + sin(clock * 2 + b.i * 2) * 5 - (boss.off > 0 ? 60 : 0) }; };
function robotFist(i) { const m = MECH[i]; kr(-74, -50, 40, 100, '#8d93a3', 8, 9); kp('M-36 -62H30Q78 -58 80 -8Q78 56 26 60H-36Z', m.main, 9); for (const y of [-26, 4, 32]) kl([[22, y], [70, y]], INK, 8); kp('M-30 26Q10 14 34 40Q26 66 -4 62Z', m.dark, 8); }
const armTo = (b, side) => { // where this fist is, in the robot's own space
  const p = b.punch[side], rest = [side ? 330 : -330, -430 + sin(clock * 2 + side * 2) * 14 + (side ? 1 : -1) * sin(steps(b).p) * 70 * steps(b).k];
  if (scene?.arms) { const [x, y] = scene.arms, dx = (x - b.x) * b.dir, dy = y - b.y; const sx = side ? 250 : -250, l = Math.hypot(dx - sx, dy + 760) || 1; return [sx + (dx - sx) / l * 450, -760 + (dy + 760) / l * 450]; }
  if (p <= 0) return rest; const sx = side ? 250 : -250, dx = (mouse.x - b.x) * b.dir - sx, dy = mouse.y - (b.y - 760), l = Math.hypot(dx, dy) || 1, k = Math.sin(Math.min(1, p) * PI * .5); return [rest[0] + (sx + dx / l * 470 - rest[0]) * k, rest[1] + (-760 + dy / l * 470 - rest[1]) * k];
};
function robotArm(b, side) {
  const m = MECH[b.i], s = [side ? 250 : -250, -790], h = armTo(b, side), e = bend(s, h, 235, 245, side ? 1 : -1); bone(s, e, h, 52, '#8d93a3'); kl([[s[0] + (e[0] - s[0]) * .35, s[1] + (e[1] - s[1]) * .35], e], INK, 96); kl([[s[0] + (e[0] - s[0]) * .35, s[1] + (e[1] - s[1]) * .35], e], m.main, 80); ke(e[0], e[1], 44, 44, m.trim, 9); ke(e[0], e[1], 14, 14, '#fffdf6', 6);
  const f = [e[0] + (h[0] - e[0]) * .72, e[1] + (h[1] - e[1]) * .72]; kl([e, f], INK, 104); kl([e, f], m.main, 88); if (b.punch[side] < .45) at(h[0], h[1], Math.atan2(h[1] - e[1], h[0] - e[0]), 1.2, () => robotFist(b.i));
  ke(s[0], s[1] - 8, 100, 92, m.main, 11); K.beginPath(); K.arc(s[0], s[1] - 8, 66, 3.6, 5.6); ink(13, '#ffffff99'); ke(s[0], s[1] - 8, 30, 30, m.trim, 8);
}
function robotBack(b) {
  const m = MECH[b.i], { k, p, bob } = steps(b); ke(b.x, b.y + 6, 330, 40, '#1a102444', 0);
  at(b.x, b.y - b.drop, 0, b.dir, () => {
    for (const side of [-1, 1]) { const q = side * sin(p), f = [side * 125 + q * 190 * k, -Math.max(0, side * cos(p)) * 120 * k], h = [side * 105, -430 - bob], n = bend(h, [f[0], f[1] - 70], 190, 200, -1); bone(h, n, [f[0], f[1] - 70], 74, '#8d93a3'); kl([n, [f[0], f[1] - 80]], INK, 132); kl([n, [f[0], f[1] - 80]], m.main, 114); ke(n[0], n[1], 54, 54, m.trim, 9);
      at(f[0], f[1], 0, 1, () => { kp('M-104 0V-50Q-96 -104 -20 -104H26Q120 -90 138 -22V0Z', m.dark, 10); kr(-104, -22, 242, 24, '#4a4653', 8, 9); }); }
    K.translate(0, -bob); robotArm(b, 0);
    kr(-150, -470, 300, 84, '#5c6272', 26, 10); kp('M-236 -850Q0 -900 236 -850L196 -470Q0 -430 -196 -470Z', m.main, 12);
    K.save(); K.clip(pathOf('M-236 -850Q0 -900 236 -850L196 -470Q0 -430 -196 -470Z')); if (b.i) { for (let i = -3; i < 4; i++) { kl([[i * 74, -900], [i * 74, -420]], '#23212744', 26); kl([[-260, -650 + i * 74], [260, -650 + i * 74]], '#23212744', 26); } } else for (const [x, y] of [[-170, -760], [176, -720], [-150, -560], [150, -540]]) { ke(x, y, 34, 34, '#fffdf6', 5, '#6b5a1c'); ke(x + 4, y, 19, 19, '#58b4de', 0); ke(x + 4, y, 9, 9, '#222', 0); } K.fillStyle = '#3b2a2e1f'; K.fillRect(120, -900, 130, 500); K.restore();
    ke(0, -640, 92, 92, m.badge, 11); at(0, -640, 0, b.dir, () => b.i ? kp('M14 -62L-40 12H-6L-16 62L40 -16H6Z', '#e0453a', 7) : kp('M0 -58L16 -20L58 -17L27 10L36 50L0 28L-36 50L-27 10L-58 -17L-16 -20Z', '#f8d12f', 7)); // the badge
    for (const x of [-150, 110]) for (let i = 0; i < 3; i++) kr(x, -520 + i * 20 - 6, 44, 8, INK, 4, 0);
    kl([[0, -1190], [0, -1270]], INK, 16); kl([[0, -1190], [0, -1270]], '#8d93a3', 7); ke(0, -1284, 24, 24, sin(clock * 6) > 0 ? '#ff4d3d' : '#ffe066', 8); ke(0, -1000, 214, 214, '#2b4a6b', 12);
    ke(0, -1000, 214, 214, '#a5e0f566', 0); kr(-120, -960, 240, 150, '#4a4653', 40, 8);
  });
}
function robotFront(b) {
  const m = MECH[b.i]; at(b.x, b.y - b.drop, 0, b.dir, () => {
    K.translate(0, -steps(b).bob); kp('M-216 -858Q0 -800 216 -858L236 -806Q0 -742 -236 -806Z', m.trim, 11); for (const [x, c] of [[-130, '#ff4d3d'], [-70, '#ffe066'], [0, '#5fe0c8'], [70, '#ffe066'], [130, '#ff4d3d']]) ke(x, -792 - Math.abs(x) * .13, 13, 13, sin(clock * 5 + x) > 0 ? c : '#fffdf6', 6);
    K.beginPath(); K.arc(0, -1000, 196, 3.5, 4.4); ink(20, '#ffffffaa'); K.beginPath(); K.arc(0, -1000, 196, 4.6, 4.75); ink(20, '#ffffffaa'); robotArm(b, 1);
    if (b.ouch > 0 && sin(clock * 50) > 0) { K.globalAlpha = .4; kp('M-236 -850Q0 -900 236 -850L196 -470Q0 -430 -196 -470Z', '#fff', 0); }
  });
}
function mechGoal(b, off) { let x = clamp(mouse.x, 300 + off, ALL - 300 - off) + (b.i ? off : -off); if (boss.st !== 'none' && boss.st !== 'gone') x = b.i ? Math.max(boss.x + 640, Math.min(x, boss.x + 900)) : Math.min(boss.x - 640, Math.max(x, boss.x - 900)); return [x, 742 + b.i * 14]; }

/* ---------- King Blorg ---------- */
const BLORG = 260, boss = { st: 'none', foes: [], off: 0, team: 0, power: 10, x: LAIR, up: 0, k: 1, fly: 0, hurt: 0, t: 0 };
let scene = null;
const fighting = () => boss.st === 'fight' || boss.st === 'dizzy' || boss.st === 'rise';
function blorg() {
  const B = boss, body = B.rage ? '#e0453a' : '#8a53d6', belly = B.rage ? '#ffd257' : '#c9f26b', spot = B.rage ? '#b02f2a' : '#6b3bb5', hurtNow = B.hurt > 0, dizzy = B.st === 'dizzy', sq = 1 + sin(clock * 3) * .018, open = B.st === 'rise' ? .9 : B.mouth ?? 0, lean = hurtNow ? sin(clock * 40) * .02 : sin(clock * 1.3) * .03;
  const mid = 550 * B.k * (1 - (B.fly ?? 0)), turned = B.spin ?? 0; // he spins around his tummy, not his feet
  const rise = B.st === 'rise' ? (1 - clamp(B.t / 1.8, 0, 1)) * 1500 : 0; if (!B.fly) ke(B.x, 742, 380 * B.k, 46, '#1a102455', 0);
  K.save(); if (rise) { K.beginPath(); K.rect(B.x - 1500, -4000, 3000, 4742); K.clip(); }
  at(B.x + (B.fx ?? 0) - sin(turned) * mid, 738 - B.up + rise - mid + cos(turned) * mid, lean + (B.spin ?? 0), B.k * (B.fly ? Math.max(.02, 1 - B.fly) : 1) / sq, () => {
    at(140, -120, sin(clock * 2) * .1, 1, () => { kp('M-60 20Q280 60 420 -140Q460 -240 420 -300Q360 -160 250 -120Q120 -80 -20 -190Z', body, 12); kp('M200 -98L230 -170L276 -126ZM320 -160L370 -220L388 -160Z', belly, 9); });
    for (const x of [-170, 170]) at(x, 0, 0, 1, () => { kp('M-130 0Q-140 -190 0 -200T130 0Z', body, 12); for (const n of [-80, 0, 80]) kp(`M${n - 34} 4Q${n} -70 ${n + 34} 4Z`, '#fffdf6', 8); });
    for (const x of [-1, 1]) at(x * 170, -1030, x * .35, 1, () => kp('M-52 30Q-40 -100 0 -190Q40 -100 52 30Z', '#fffdf6', 11));
    kp('M-300 -90C-430 -420 -340 -640 -280 -800C-230 -1010 -110 -1110 0 -1110C110 -1110 230 -1010 280 -800C340 -640 430 -420 300 -90C180 -10 -180 -10 -300 -90Z', body, 13);
    for (const [x, y, r] of [[-250, -560, 34], [-290, -430, 24], [262, -600, 28], [296, -470, 38], [-190, -950, 22], [206, -940, 26]]) ke(x, y, r, r * .8, spot, 0);
    ke(0, -300, 226, 236, belly, 10); for (const y of [-440, -350, -260, -170]) kl([[-150, y], [0, y + 22], [150, y]], '#3b2a2e33', 11);
    // mouth
    const mh = 60 + open * 130; K.beginPath(); K.ellipse(0, -600, 190, mh, 0, 0, 7); K.fillStyle = '#6d2133'; K.fill(); K.save(); K.clip(); ke(0, -600 + mh * .8, 110, mh * .6, '#f08a94', 0); if (B.glow) { K.globalAlpha = B.glow; ke(0, -600, 200, mh, '#fff3a0', 0); K.globalAlpha = 1; } for (let i = -3; i < 4; i++) { kp(`M${i * 58 - 28} -760L${i * 58} -${620 + Math.round(0)}L${i * 58 + 28} -760Z`, null, 0); at(i * 58, -600 - mh * Math.sqrt(Math.max(0, 1 - (i * 58 / 190) ** 2)), 0, 1, () => kp('M-28 -14L0 52L28 -14Z', '#fffdf6', 7)); if (i % 2) at(i * 58, -600 + mh * Math.sqrt(Math.max(0, 1 - (i * 58 / 190) ** 2)), 0, 1, () => kp('M-24 14L0 -44L24 14Z', '#fffdf6', 7)); } K.restore(); K.beginPath(); K.ellipse(0, -600, 190, mh, 0, 0, 7); ink(12);
    // eyes: they watch your finger
    const eye = (x, y, r) => { ke(x, y, r, r, hurtNow ? '#ffd9d9' : '#fffdf6', 11); const a = Math.atan2(mouse.y - (738 + y), mouse.x - B.x - x); if (dizzy) { K.beginPath(); for (let i = 0; i < 26; i++) { const q = i / 26 * r * .8, n = i * .6 + clock * 5; K.lineTo(x + cos(n) * q, y + sin(n) * q); } ink(8); } else if (hurtNow) kl([[x - r * .5, y - r * .5], [x + r * .4, y], [x - r * .5, y + r * .5]], INK, 13); else { ke(x + cos(a) * r * .38, y + sin(a) * r * .38, r * .52, r * .52, B.rage ? '#ffb52b' : '#e0453a', 6); ke(x + cos(a) * r * .46, y + sin(a) * r * .46, r * .27, r * .27, INK, 0); ke(x + cos(a) * r * .46 - r * .14, y + sin(a) * r * .46 - r * .16, r * .1, r * .1, '#fff', 0); } };
    eye(-196, -826, 52); eye(196, -826, 52); eye(0, -880, 116); if (!dizzy) { kl([[-130, -1016], [0, -984 + (B.rage ? 22 : 0)], [130, -1016]], INK, 30); }
    at(10, -1100, .08, 1, () => { kp('M-104 0L-124 -118L-60 -62L0 -140L60 -62L124 -118L104 0Z', '#f8d12f', 11); for (const [x, c] of [[-60, '#e0453a'], [0, '#5fe0c8'], [60, '#e0453a']]) ke(x, -28, 14, 14, c, 6); });
    for (const side of [-1, 1]) { const up = B.arms ?? 0, s = [side * 290, -720], h = [side * (430 - up * 280), -390 + sin(clock * 2.4 + side) * 30 - up * 1010], e = bend(s, h, 260, 270, -side); bone(s, e, h, 104, body); at(h[0], h[1], Math.atan2(h[1] - e[1], h[0] - e[0]), 1, () => { for (const n of [-52, 0, 52]) kp(`M40 ${n - 22}L118 ${n}L40 ${n + 22}Z`, '#fffdf6', 8); ke(0, 0, 80, 74, body, 11); }); }
    if (B.holding) at(0, -1520, sin(clock * 9) * .1, 1.7, () => THING.car[3]({ c: '#2f9be0' }));
    if (dizzy) for (let i = 0; i < 5; i++) at(cos(clock * 3 + i * 1.257) * 300, -1290 + sin(clock * 3 + i * 1.257) * 60, clock * 2, 4, () => kp(STAR, '#ffe066', 1.4));
  }, B.k * (B.fly ? Math.max(.02, 1 - B.fly) : 1) * sq);
  if (B.shield) { const f = .22 + B.hurt * .4; K.globalAlpha = f; ke(B.x, 150, 520, 690, '#5fe0c8', 0); K.globalAlpha = .9; ke(B.x, 150, 520 + sin(clock * 5) * 8, 690, null, 14, '#c9fff4'); K.beginPath(); K.ellipse(B.x, 150, 470, 640, 0, 3.5, 4.3); ink(22, '#ffffffaa'); K.globalAlpha = 1; }
  K.restore();
}
function hitBoss(x, y, r, pow) {
  if (size) return sizeHit(x, y, r, pow);
  const B = boss; let got = false;
  for (const f of B.foes) if (!f.dead && Math.hypot(f.x - x, f.y - y) < r + f.r) { f.dead = got = true; B.team += 9; boom(f.x, f.y, 110); for (let i = 0; i < 8; i++) air('slime', f.x, f.y); word(pick(['POP!', 'SPLAT!', 'GOT IT!']), f.x, f.y - 60, 1.3); }
  if (B.st !== 'fight' || scene || ((x - B.x) / (390 * B.k + r * .5)) ** 2 + ((y - 170) / (640 + r * .5)) ** 2 > 1) return got;
  B.hurt = .25; B.team += 1.5; if (B.shield) { if (Math.random() < .4) word('BOING!', x, y - 80, 1.4); note(300, 900, .16, 'triangle', .07); return true; }
  damage(clamp(pow / 40, .02, 1.2)); if (B.act === 'laser' && B.t < 1.7 && (B.bonk += 1) > 7) { B.act = null; B.cool = 2.4; B.glow = B.mouth = 0; B.hurt = 1; word('BONK!', B.x, -300, 2.4); tell('You bonked him! His laser fizzled out.'); boom(B.x, 130, 200); B.team += 20; }
  for (let i = 0; i < 3; i++) air('slime', x, y); return true;
}
function damage(v) {
  const B = boss, was = B.hp; B.hp = Math.max(1, B.hp - v); const cross = k => was > BLORG * k && B.hp <= BLORG * k;
  if (cross(.68)) { B.hp = BLORG * .68; B.shield = true; B.act = null; B.holding = false; B.arms = 0; B.cool = 1.5; tell('He made a shield! Fill the TEAM BLAST to break it.'); tune([392, 330, 262]); }
  else if (cross(.34)) { B.hp = BLORG * .34; B.rage = true; B.act = null; B.glow = B.holding = 0; B.cool = 2; shake = 1; B.arms = 1; tell('Uh-oh. King Blorg is ANGRY!'); word('RAAAARGH!', B.x, -500, 2.6); note(140, 45, 1.2, 'sawtooth', .25); }
  else if (B.hp <= 1 && B.st === 'fight') { B.st = 'dizzy'; B.foes = []; B.team = 100; B.act = null; B.glow = B.mouth = B.arms = 0; B.holding = false; tell('He is dizzy! Finish him TOGETHER!'); tune([523, 659, 784, 1047]); }
}
function wakeBoss() { Object.assign(boss, { st: 'rise', t: 0, x: LAIR, hp: BLORG, foes: [], team: 0, power: 10, cool: 2, start: clock, mouth: 0, arms: 0, glow: 0, rage: false, shield: false, act: null, k: 1, up: 0, fly: 0, fx: 0, spin: 0, holding: false, off: 0 }); tell('Something is coming up from under the road...'); note(60, 40, 2, 'sawtooth', .2); BOYS.forEach(b => { b.say = ['What is THAT?!', 2.6]; }); }
function foe(k, who, more) { const b = BOYS[who]; boss.foes.push({ k, who, x0: boss.x, y0: 130, x1: b.x, y1: b.y - 720, x: boss.x, y: 0, t: 0, d: boss.rage ? 1.5 : 2, arc: 420, r: 95, ...more }); }
function ouch(who, n) { const B = boss, b = BOYS[who]; if (B.off > 0 || scene) return; B.power -= n; b.ouch = .7; shake = .6; b.say = [pick(['Ouch!', 'Hey!', 'My robot!', 'Yuck!']), 1.4]; boom(b.x, b.y - 720, 170); if (B.power <= 0) { B.power = 0; B.off = 2.8; B.foes = []; tell('Robots are out of power... rebooting!'); tune([440, 349, 262, 196]); } }
function bossTick(dt) {
  const B = boss; B.t += dt; B.hurt = Math.max(0, B.hurt - dt); if (B.st === 'none') { if (act === 'robot' && !scene && midX() > LAIR - 1500) wakeBoss(); return; }
  if (B.st === 'rise') { shake = Math.max(shake, .3); if (B.t < 1.9) { for (let i = 0; i < 3; i++) air('dust', B.x + rand(-380, 380), 730, { s: 4 }); air('chunk', B.x + rand(-300, 300), 700, { c: '#5f5d6b', floor: rand(700, 830), s: 2.4, vy: -1100 }); } else if (!B.roared) { B.roared = true; word('ROOOAAAR!', B.x, -560, 3); note(170, 50, 1.3, 'sawtooth', .3); bang(1.5, 1.2); } if (B.t > 3.3) { B.st = 'fight'; B.roared = false; tell('Tap King Blorg to punch him! Tap what he throws, too.'); } return; }
  if (B.off > 0) { B.off -= dt; if (Math.random() < .2) { const b = pick(BOYS); air('smoke', b.x + rand(-200, 200), b.y - rand(400, 1000), { s: 4 }); } if (B.off <= 0) { B.power = 10; B.hp = Math.min(BLORG * (B.rage ? .34 : B.shield ? .68 : 1), B.hp + 14); tell('Robots are back! Go go go!'); tune([262, 392, 523]); } }
  B.k += ((B.rage ? 1.13 : 1) - B.k) * dt * 2; if (B.st !== 'fight' || scene) return; B.team = Math.min(100, B.team);
  for (const f of B.foes) { f.t += dt; const k = f.t / f.d; f.x = f.x0 + (f.x1 - f.x0) * k; f.y = f.y0 + (f.y1 - f.y0) * k - f.arc * 4 * k * (1 - k); if (f.k === 'mini') { f.x1 = BOYS[f.who].x; f.y = 690 - Math.abs(sin(f.t * 6)) * 150 - (k > .85 ? (k - .85) * 3600 : 0); } if (k >= 1 && !f.dead) { f.dead = true; ouch(f.who, 1); } } B.foes = B.foes.filter(f => !f.dead);
  if (!B.act) { B.cool -= dt; if (B.cool < 0 && B.off <= 0) { B.act = pick(B.rage ? ['laser', 'spit', 'stomp', 'throw'] : B.shield ? ['spit', 'stomp', 'throw'] : ['throw', 'spit']); if (B.act === B.last) B.act = 'throw'; B.last = B.act; B.t = 0; B.n = 0; B.bonk = 0; if (B.act === 'laser') { tell('He is charging his laser! Bonk him, fast!'); note(200, 1400, 1.7, 'sawtooth', .06); } } return; }
  const t = B.t, end = c => { B.act = null; B.cool = c * (B.rage ? .6 : 1); B.arms = B.mouth = B.glow = 0; };
  if (B.act === 'throw') { B.arms = clamp(t * 1.6, 0, 1); B.holding = t < 1.2; if (t > 1.2) { foe('car', Math.random() < .5 ? 0 : 1, { y0: -900 }); note(500, 120, .3, 'sawtooth', .08); end(1.8); } }
  else if (B.act === 'spit') { B.mouth = clamp(t * 2, 0, 1); if (t > .7 + B.n * .3) { foe('slime', B.n % 2, { arc: rand(150, 520), r: 80 }); B.n++; note(160, 420, .2, 'sine', .15); if (B.n > (B.rage ? 4 : 2)) end(2.2); } }
  else if (B.act === 'stomp') { B.arms = .6; B.up = t < .4 ? 0 : Math.max(0, sin((t - .4) / .8 * PI)) * 420; if (t > 1.2) { B.up = 0; shake = 1; bang(2, 1); word('STOMP!', B.x, 420, 2.4); for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) air('dust', B.x + s * rand(200, 900), 720, { s: 4 }); for (let d = 300; d < 1500; d += 200) hit(B.x + s * d, GY - rand(40, 300), 90, 20); foe('mini', s < 0 ? 0 : 1, { d: B.rage ? 3.2 : 4.2, x0: B.x + s * 380 }); foe('mini', s < 0 ? 0 : 1, { d: B.rage ? 4 : 5.2, x0: B.x + s * 300 }); } end(3); } }
  else if (B.act === 'laser') { if (t < 1.7) { B.mouth = .5; B.glow = t / 1.7; } else if (t < 2.9) { const b = BOYS[B.n % 2 ? 1 : 0]; if (!B.n) B.n = Math.random() < .5 ? 1 : 2; B.mouth = 1; beams.push([B.x, 130, b.x, b.y - 700, '#ff4d3d', 70]); shake = .3; if (Math.random() < .6) air('fire', b.x + rand(-120, 120), b.y - 700 + rand(-120, 120), { s: 3 }); if (!B.done) { B.done = true; ouch(B.n % 2 ? 1 : 0, 2); bang(2, 1); } } else { B.done = false; end(2.2); } }
}
function drawFoe(f) {
  at(f.x, f.y, f.k === 'mini' ? sin(f.t * 9) * .15 : f.t * 5, 1, () => {
    if (f.k === 'car') at(0, 90, 0, 1.5, () => THING.car[3]({ c: '#2f9be0' }));
    else if (f.k === 'slime') { kp('M-70 10C-90 -50 -30 -84 10 -72C60 -80 92 -30 74 14C86 60 20 84 -10 70C-50 84 -84 50 -70 10Z', '#a6e34a', 9); ke(-22, -24, 15, 11, '#e9ffc4', 0); }
    else { kp('M-80 60C-100 -20 -60 -90 0 -90S100 -20 80 60Q0 90 -80 60Z', '#b07bea', 10); ke(0, -24, 38, 38, '#fffdf6', 8); ke(0, -20, 17, 17, INK, 0); kp('M-34 28Q0 60 34 28L18 30L10 44L0 30L-10 44L-18 30Z', '#fffdf6', 6); kp('M-50 -72L-66 -124L-22 -88ZM50 -72L66 -124L22 -88Z', '#fffdf6', 8); }
  });
  K.beginPath(); K.arc(f.x, f.y, f.r * 1.5 + sin(clock * 12) * 8, 0, 7); K.setLineDash([26, 20]); ink(10, '#fff'); K.setLineDash([]); // "tap me"
}

/* ---------- big moments ---------- */
function teamBlast() { if (boss.team < 100 || scene || boss.off > 0) return; const last = boss.st === 'dizzy'; if (!last && boss.st !== 'fight') return; boss.team = 0; boss.foes = []; boss.act = null; boss.holding = false; boss.glow = boss.mouth = boss.arms = boss.up = 0; scene = { k: last ? 'finish' : 'team', t: 0 }; BOYS.forEach(b => { b.say = ['TOGETHER!', 1.8]; }); note(100, 1200, 1.3, 'sawtooth', .09); }
function sceneTick(dt) {
  const s = scene, B = boss, chest = b => [b.x + b.dir * 60, b.y - 640]; s.t += dt; const t = s.t, was = t - dt, now = n => was < n && t >= n;
  if (s.k === 'drop') { BOYS.forEach((b, i) => { const k = clamp((t - i * .35) / .9, 0, 1), d = 3000 * (1 - k * k); if (b.drop > 0 && d <= 0) { shake = 1; bang(2, 1.2); word('THOOOM!', b.x, 300, 2.4); for (let n = 0; n < 14; n++) air('dust', b.x + rand(-420, 420), 740, { s: 4 }); hit(b.x, GY - 60, 330, 60); decals.push({ k: 'burn', x: b.x, y: b.y, r: 260 }); } b.drop = d; }); if (t > 1.8) { scene = null; tell(boss.st === 'none' ? 'You are bigger than the buildings! Walk right to go downtown.' : 'Giant robots, ready!'); } return; }
  if (s.k === 'team') { s.arms = t < .9 ? [midX(), -900] : [B.x, 100]; s.ball = t < .9 ? null : null; for (const b of BOYS) if (t < .9) for (let i = 0; i < 2; i++) { const a = rand(0, 6.3); air('star', b.x + cos(a) * 420, b.y - 640 + sin(a) * 420, { vx: -cos(a) * 700, vy: -sin(a) * 700, life: .5, s: 2 }); }
    if (now(.9)) { flash = 1; bang(2, 1.6); } if (t > .9 && t < 2.2) { for (const b of BOYS) beams.push([...chest(b), B.x, 100, ['#ffd23f', '#ff4d3d'][b.i], 120]); shake = .6; B.hurt = .3; air('fire', B.x + rand(-260, 260), 100 + rand(-260, 260), { s: 3.4 }); }
    if (now(1.7)) { if (B.shield) { B.shield = false; word('SHATTER!', B.x, -500, 3); for (let i = 0; i < 40; i++) air('glass', B.x + rand(-480, 480), 150 + rand(-600, 500), { s: 4 }); } else word('KABLAMMO!', B.x, -500, 3); scene = null; damage(34); scene = s; } if (t > 2.4) { scene = null; B.cool = 1.6; } return; }
  // the finish: one ball of energy made by both robots
  const bx = B.x, by = -800; s.arms = t < 1.9 ? [bx, by] : [bx, -1400];
  if (t < 1.9) { s.ball = [bx, by, 60 + t * 130]; for (let i = 0; i < 3; i++) { const a = rand(0, 6.3); air('star', bx + cos(a) * 700, by + sin(a) * 700, { vx: -cos(a) * 1200, vy: -sin(a) * 1200, life: .5, s: 2.6 }); } shake = .2 + t * .2; for (const b of BOYS) beams.push([...chest(b), bx, by, ['#ffd23f', '#ff4d3d'][b.i], 40]); }
  if (now(1.9)) { s.ball = null; flash = 1.6; bang(2.4, 2); word('KA-BLOOOOOM!', bx, -300, 2.1); boom(bx, 100, 420, 2); for (let i = 0; i < 50; i++) air('slime', bx + rand(-300, 300), rand(-500, 600), { s: 3 }); }
  if (t > 1.9) { const k = clamp((t - 2) / 2.4, 0, 1); B.up = k * k * 1500 + k * 500; B.fx = sin(k * 3) * 300; B.spin = k * 16; B.fly = k * .985; if (now(2.4)) note(300, 2600, 2, 'sine', .1); }
  if (now(4.4)) { B.st = 'gone'; for (let i = 0; i < 9; i++) air('star', bx + 40, -700, { s: 4 }); note(2600, 2600, .6, 'triangle', .1); tell('Ping! He is a star now.'); }
  if (t > 5 && t < 9 && Math.random() < .8) for (let i = 0; i < 3; i++) air('conf', rand(cam.x, cam.x + cam.w), cam.y - 20, { c: pick(['#e0453a', '#f8d12f', '#2f9be0', '#5dbb63', '#ff8ac0', '#8a53d6']), s: cam.w / 900, vy: rand(100, 300) });
  if (now(5)) { tune([523, 523, 523, 659, 784, 659, 784, 1047]); BOYS.forEach(b => { b.say = ['WE DID IT!', 4]; }); } if (now(6.6)) { save.won = true; keep(); scene = null; boss.st = 'gone'; startSize(1, true); }
}
let cardT;
function unlock(n) { const a = CA[n], c = $('#card'); keep(); menu(); const b = $(`#acts [data-act=${n}]`); b.classList.add('new'); b.scrollIntoView({ inline: 'center', block: 'nearest' }); c.innerHTML = `${icon(a)}<span>NEW POWER!<strong>${a.name}</strong>${a.how}</span>`; c.hidden = true; void c.offsetWidth; c.hidden = false; c.onclick = () => { c.hidden = true; go(n); }; clearTimeout(cardT); cardT = setTimeout(() => { c.hidden = true; }, n === 'robot' ? 30000 : 5500); tune(n === 'robot' ? [392, 392, 523, 659, 784, 1047] : [523, 659, 784]); }

/* ---------- called from index.html ---------- */
const wide = () => place === 'city' ? act === 'robot' ? ALL : TOWN : 1600;
const toCity = () => go(CA[act] && have(act) && act !== 'robot' ? act : 'hang', 'city');
function muteIcon() { $('#mute').innerHTML = `<svg viewBox="0 0 28 28" aria-hidden="true">${P('M3 10H9L16 4V24L9 18H3Z', INK, '')}${save.quiet ? L('M20 10L27 18M27 10L20 18', '#e0453a', 3) : L('M20 9Q24 14 20 19M23 5Q30 14 23 23', INK, 3)}</svg>`; $('#mute').setAttribute('aria-label', save.quiet ? 'Turn sound on' : 'Turn sound off'); }
$('#mute').onclick = () => { save.quiet = !save.quiet; keep(); wakeSound(); muteIcon(); }; muteIcon();
function arrive(from) { // the place has just changed
  if (size) leaveSize();
  const city = place === 'city'; document.body.classList.toggle('city', city); $('#smash').hidden = city; $('#wow').hidden = city; $('#mute').hidden = $('#two').hidden = $('#map').hidden = !city; $('#card').hidden = $('#end').hidden = true; mouse.down = mouse.tapped = false; mouse.until = 0; svg.setAttribute('aria-label', city ? 'Yayan and Miyaz in the city. They smash what you point at.' : 'Yayan and Miyaz playing. They follow your mouse.');
  shots = []; beams = []; people = []; scene = null; flash = 0; for (const b of BOYS) { b.drop = b.seat = b.ouch = 0; b.punch = [0, 0]; }
  if (city) { if (!builds.length) makeCity(); if (fighting()) boss.st = 'none'; boss.foes = []; boss.off = 0; BOYS.forEach((b, i) => { b.x = 620 + i * 220; b.y = 760; }); cam.w = 0; for (let i = 0; i < 8; i++) people.push(person(rand(200, 1800), rand(636, 694))); middle(); tell('Tap or hold on what you want to smash!'); } else if (from === 'city') { BOYS.forEach((b, i) => { b.x = 1100 + i * 200; b.y = 760; }); $('#team').hidden = $('#trays').hidden = true; $('#acts').hidden = false; }
  nowRobot = false;
}
let nowRobot = false, navY = 0;
function cityCam(asp, bar) {
  if (size) return sizeCam(asp, bar);
  const robot = act === 'robot', first = !cam.w, want0 = fighting() ? Math.max(bar, 84 / VH) : bar; navY = first ? want0 : navY + (want0 - navY) * .08;
  const tall = 810 / (1 - want0 * .8), want = robot ? Math.max(2160, tall * (fighting() ? 2.85 : 2.4) * asp) : Math.max(VW >= 700 ? 1250 : 1000, tall * 1.42 * asp);
  const w = first ? want : cam.w + (want - cam.w) * .05, mid = midX(), c = first ? mid - w / 2 : cam.x + (cam.w - w) / 2, goal = fighting() || scene?.k === 'finish' ? boss.x - w / 2 : clamp(c, mid - w * .68, mid - w * .32); cam.w = w; cam.h = w / asp; cam.x = clamp(c + (goal - c) * (first ? 1 : .12), 0, Math.max(0, wide() - w)); cam.y = frame(cam.h, navY, .8, robot ? 2700 : 1500);
}
const cityTime = dt => $('#sizes').hidden ? dt : 0;
const ultimate = () => !!S.scene?.combo || scene?.k === 'team' || scene?.k === 'finish'; // only a team attack may shake the picture
let beat = 0, guns = [0, 0];
function cityTick(dt) {
  const a = A(), robot = !!a.mech; if (robot !== nowRobot) { nowRobot = robot; shots = []; if (robot) { scene = { k: 'drop', t: 0 }; $('#card').hidden = true; BOYS.forEach(b => { b.drop = 3000; b.speed = 0; }); note(1200, 80, 1, 'sine', .12); } }
  beams = []; for (const b of BOYS) { b.seat = robot ? SEAT + b.drop + steps(b).bob : 0; b.punch = b.punch.map(p => Math.max(0, p - dt * 3.6)); b.ouch = Math.max(0, b.ouch - dt); }
  if (scene) sceneTick(dt); bossTick(dt); beat -= dt; const beatNow = beat < 0; if (beatNow) beat = .08; for (const b of BOYS) b.beat = beatNow;
  (duo() ? BOYS.map(b => [b]) : [BOYS]).forEach((crew, n) => as(crew[0], () => { // one player fires for both boys, two players each fire for one
    const a = A(), firing = !scene && $('#end').hidden && $('#sizes').hidden && (mouse.down || mouse.tapped || clock < mouse.until); guns[n] = Math.max(0, guns[n] - dt);
    if (firing && a.stream) { for (const b of crew) a.stream(b, dt); if (guns[n] <= 0) { guns[n] = .1; a.sfx(); } mouse.tapped = false; }
    else if (firing && a.fire && guns[n] <= 0) { guns[n] = a.rate; mouse.tapped = false; for (const b of crew) { b.kick = 1; a.fire(b); } a.sfx(); }
  }));
  shots = shots.filter(s => moveShot(s, dt)); beams.length && (shake = Math.max(shake, .05));
  for (const b of BOYS) if (b.speed > 170 && beatNow) { const a = as(b, A); if (a.ram) for (const t of things) { if (t.st === 0 && Math.abs(t.x - b.x) < t.w / 2 + 70) { launch(t, b.x - b.dir * 60, a.ram * 4); boom(t.x, t.y - 60, 70); } } else if (robot && !scene && !b.drop) { const n = Math.floor(b.phase / 210 / PI + .5); if (n !== b.stepped) { b.stepped = n; shake = Math.max(shake, .22); bang(.7, .3); for (let i = 0; i < 4; i++) air('dust', b.x + rand(-180, 180), 744, { s: 2.6 }); hit(b.x + b.dir * 90, GY - 90, 170, 26); } } }
  for (const b of builds) { b.shake = Math.max(0, b.shake - dt); if (b.st === 1) crumble(b, dt); else if (!b.st && b.hp < b.max * .45 && Math.random() < .05 && b.x > cam.x - 300 && b.x < cam.x + cam.w) air('dust', b.x + rand(20, b.w - 20), GY - b.h * rand(.3, 1), { s: 1.4, vy: -90 }); }
  for (const t of things) if (t.st === 1) flyThing(t, dt); else if (t.st === 2 && t.big && t.x > cam.x && t.x < cam.x + cam.w && Math.random() < .03) air('dust', t.x, t.y - 60, { s: 1, vy: -110 });
  for (const d of decals) if (d.k === 'water') { d.t += dt; if (d.t < 9 && d.x > cam.x && d.x < cam.x + cam.w) for (let i = 0; i < 2; i++) air('drop', d.x + rand(-8, 8), d.y - 10, { vx: rand(-90, 90), vy: rand(-760, -560), s: 1.5 }); } if (decals.length > 70) decals.shift();
  movePeople(dt); flash = Math.max(0, flash - dt * 2.2); hud();
}
const put = (e, k, v) => { if (e[k] !== v) e[k] = v; }, wide100 = (e, v) => { const s = Math.round(v) + '%'; if (e.style.width !== s) e.style.width = s; };
function hud() {
  const f = fighting(), p = pct(), next = POWERS.find(n => !have(n)), w = $('#wreck'); put($('#wreck'), 'hidden', f); put($('#foe'), 'hidden', !f); put($('#robo'), 'hidden', !f); const away = f || scene?.k === 'finish'; put($('#acts'), 'hidden', away || duo()); put($('#trays'), 'hidden', away || !duo()); wide100(w.firstChild, p); put(w.lastChild, 'textContent', `City smashed: ${Math.floor(p)}%`);
  put($('#tip'), 'textContent', f ? '' : next ? `Next power at ${CA[next].at}%` : boss.st === 'gone' ? 'City champions!' : act === 'robot' ? 'Walk right to find the monster' : 'Tap GIANT ROBOTS and go downtown!');
  const t = $('#team'); put(t, 'hidden', !f || boss.st === 'rise' || !!scene); if (!f) return;
  put($('#foe').lastChild, 'textContent', 'KING BLORG'); wide100($('#foe').firstChild, boss.hp / BLORG * 100); wide100($('#robo').firstChild, boss.power * 10); const full = boss.team >= 100; wide100(t.firstChild, boss.team); put(t, 'disabled', !full); if (t.classList.contains('full') !== full) t.classList.toggle('full', full); put(t.lastChild, 'textContent', full ? 'TEAM BLAST!' : 'Punch to fill the TEAM BLAST');
}
const mix = (a, b, k) => `rgb(${[1, 3, 5].map(i => { const n = parseInt(a.slice(i, i + 2), 16); return Math.round(n + (parseInt(b.slice(i, i + 2), 16) - n) * k); })})`;
function drawBuilding(b) {
  if (b.x > cam.x + cam.w + 900 || b.x + b.w < cam.x - 900) return; const top = GY - b.h;
  if (b.st === 2) { at(b.x, GY + 6, 0, 1, () => { ke(b.w / 2, 0, b.w * .62, 30, '#6b6470', 0); for (const p of b.pile) at(p.x, p.y, p.r, 1, () => kr(-p.w / 2, -p.h / 2, p.w, p.h, p.c, 4, 5)); }); return; }
  K.save(); if (b.st === 1) { const k = b.t / (b.topple ? 1.5 : 1.15); if (b.topple) { const px = b.dir > 0 ? b.x + b.w : b.x; K.translate(px, GY); K.rotate(b.dir * 1.5 * k ** 2.6); K.translate(-px, -GY); } else { K.beginPath(); K.rect(b.x - 300, top - 300, b.w + 600, b.h + 300); K.clip(); K.translate(sin(clock * 70) * 7, b.h * k * k); K.translate(b.x + b.w / 2, GY); K.rotate(b.dir * .1 * k); K.translate(-b.x - b.w / 2, -GY); } } else if (b.shake > 0 && !calm) K.translate(sin(clock * 80) * b.shake * 26, 0);
  if (b.holes) { kr(b.x + 7, top + 7, b.w - 14, b.h - 7, '#3a3145', 0, 0); K.fillStyle = '#6a5a74'; for (let y = 92; y < b.h; y += 92) K.fillRect(b.x + 7, top + y, b.w - 14, 10); for (const [x, y, w, h, c] of b.stuff) { K.fillStyle = c; K.fillRect(b.x + x, top + y - h, w, h); } }
  K.drawImage(b.face, b.x - EDGE, top - ROOF, b.face.width / (b.fs ?? FS), b.face.height / (b.fs ?? FS)); K.restore();
}
function drawThing(t) { if (t.x > cam.x + cam.w + 300 || t.x < cam.x - 300 || (t.st === 2 && !t.big)) return; if (t.st === 1) ke(t.x, t.y, t.w * .4, 12, '#1a102433', 0); at(t.x, t.y - t.z - (t.st ? t.h / 2 : 0) * (t.st === 2 ? .55 : 1), t.r, 1, () => { if (t.st) K.translate(0, t.h / 2); if (t.st === 2) K.scale(1, .62); K.scale(t.dir, 1); if (t.k === 'bus' || t.k === 'truck' || t.k === 'taxi') K.scale(t.dir, 1); THING[t.k][3](t.st === 2 ? { ...t, c: '#6b6470' } : t); }); }
function cityBack() {
  const r = Math.min(sharp, devicePixelRatio || 1), W = Math.round(VW * r), H = Math.round(VH * r), k = W / cam.w; if (cityCv.width !== W || cityCv.height !== H) { cityCv.width = W; cityCv.height = H; } K = cg;
  const p = fighting() || scene?.k === 'finish' ? 1.4 : pct() / 100, x = cam.x, w = cam.w; cg.setTransform(1, 0, 0, 1, 0, 0); const s = cg.createLinearGradient(0, 0, 0, H), late = clamp(p * 1.25 - .25, 0, 1), dark = clamp(p - 1, 0, .4) * 2.5; s.addColorStop(0, dark ? mix('#6b4aa0', '#2a2050', dark) : mix('#4aa8e6', '#6b4aa0', late)); s.addColorStop(.75, dark ? mix('#ff9a5a', '#c2417a', dark) : mix('#c4ecff', '#ff9a5a', late)); cg.fillStyle = s; cg.fillRect(0, 0, W, H);
  cg.setTransform(k, 0, 0, k, -x * k, -(cam.y + cam.j) * k); cg.lineCap = cg.lineJoin = 'round';
  ke(x + w * .78, cam.y + cam.h * .27 + late * cam.h * .16, 70 * w / 1900, 70 * w / 1900, '#ffe066', 0); K.globalAlpha = .8; for (let i = 0; i < 5; i++) { const cx = x + ((i * 517 + clock * 14 - x * .06) % (w + 600) + w + 600) % (w + 600) - 300, cy = cam.y + cam.h * (.16 + i * .07 % .2), q = w / 1900; at(cx, cy, 0, q, () => { ke(0, 0, 110, 32, '#fff', 0); ke(-36, -26, 48, 36, '#fff', 0); ke(34, -34, 56, 44, '#fff', 0); }); } K.globalAlpha = 1;
  skyline.forEach(([f, path], i) => { K.save(); K.translate(x * (1 - f), 0); K.fillStyle = i ? mix('#7fb3d9', '#8a4a8a', Math.max(late, dark)) : mix('#a5d2ee', '#c0688a', Math.max(late, dark)); K.fill(path); K.restore(); });
  const bx = x + w * .5 + sin(clock * .11) * w * .3, q = Math.max(1, w / 1900); at(bx, cam.y + cam.h * .2, sin(clock * .7) * .02, q, () => { ke(0, 0, 150, 52, '#fffdf6'); kp('M-130 -20L-184 -56V56L-130 20Z', '#e0453a'); kl([[-90, -40], [90, -40]], '#e0453a', 9); kt('NEWS', 0, 13, 44, '#e0453a'); kr(-44, 50, 88, 26, '#7d8594', 8); K.font = '700 40px Gaegu,cursive'; const tw = K.measureText(news).width + 50; kl([[150, 0], [190, 104]], INK, 3); kr(-tw / 2, 88, tw, 56, '#fffdf6', 8); kt(news, 0, 129, 40, INK); });
  K.fillStyle = '#d9d4cc'; K.fillRect(x - 60, GY - 6, w + 120, 54); kl([[x - 60, GY - 6], [x + w + 60, GY - 6]], INK, 5); K.beginPath(); for (let n = Math.floor(x / 90) * 90; n < x + w; n += 90) { K.moveTo(n, GY - 2); K.lineTo(n - 16, GY + 46); } ink(3, '#b9b3aa');
  K.fillStyle = '#5f5d6b'; K.fillRect(x - 60, GY + 46, w + 120, 3000); K.fillStyle = '#8a8794'; K.fillRect(x - 60, GY + 46, w + 120, 12); K.fillStyle = '#f8d12f'; for (let n = Math.floor(x / 150) * 150; n < x + w; n += 150) K.fillRect(n, 768, 84, 9);
  for (const d of decals) if (d.k === 'burn') { ke(d.x, d.y, d.r, d.r * .2, '#3a3844', 0); kl([[d.x - d.r * 1.25, d.y + 5], [d.x - d.r * .5, d.y - 4], [d.x, d.y + 6], [d.x + d.r * .6, d.y - 6], [d.x + d.r * 1.3, d.y + 4]], '#3a3844', 6); }
  builds.forEach(drawBuilding);
  if (act !== 'robot' && x + w > TOWN - 260) at(TOWN - 80, 660, 0, 1, () => { kr(-110, -160, 220, 100, '#f8d12f', 8, 7); kt('DOWNTOWN', 0, -118, 40, INK); kt('robots only', 0, -80, 34, INK); kl([[-80, 0], [-80, -60]], INK, 12); kl([[80, 0], [80, -60]], INK, 12); });
  for (const t of things) if (!t.big && !t.st) drawThing(t); const calmOnes = people.filter(p => p.st === 'walk' || p.st === 'run').sort((a, b) => a.y - b.y); for (const p of calmOnes) if (p.y < 706) drawPerson(p); for (const t of things) if (t.big || t.st) drawThing(t); for (const p of calmOnes) if (p.y >= 706) drawPerson(p);
  if (boss.st !== 'none' && boss.st !== 'gone') blorg(); if (act === 'robot') BOYS.forEach(robotBack);
}
const glowLine = (x0, y0, x1, y1, c, w) => { for (const [q, n] of [[c + '55', w * 2.4], [c, w * 1.2], ['#fff', w * .5]]) kl([[x0, y0], [x1, y1]], q, n * (1 + sin(clock * 60) * .12)); };
function cityFront() { // over the boys, under the sparks
  if (size) return sizeDraw();
  cityBack(); K = g; if (act === 'robot') BOYS.forEach(robotFront);
  for (const s of shots) if (s.k === 'tide') at(s.x, GY + 60, 0, s.dir, () => { const y = sin(clock * 9) * 12; K.globalAlpha = .93; kp('M-460 40Q-300 -120 -160 -330Q-60 -520 110 -500Q210 -480 200 -400Q130 -430 90 -350Q60 -240 180 40Z', '#4db4e6', 9); kp('M-330 40Q-200 -90 -100 -270Q-40 -400 60 -420Q0 -300 20 40Z', '#8fd6f5', 0); for (const [a, b, r] of [[110, -492, 34], [160, -470, 30], [196, -424, 28], [60, -488, 28], [186, -384, 22], [140, 20, 44], [200, 34, 34]]) ke(a, b, r, r, '#fff', 0); at(-90, -430 + y, .1, 1.8, () => { kp('M-34 8Q-40 40 0 40T38 8Q24 18 8 10Q-10 0 -34 8Z', '#f8d12f', 4); ke(12, -8, 21, 21, '#f8d12f', 4); kp('M30 -8L50 -4L31 4Z', '#ff8a2b', 3); ke(18, -13, 4, 4, INK, 0); }); });
    else if (s.k !== 'quake' && s.t <= s.d + 2) between(s, (x, y) => at(x, y, 0, 1, () => SHOT[s.k](s)));
  for (const b of beams) glowLine(...b); boss.foes.forEach(drawFoe);
  if (scene?.ball) { const [x, y, r] = scene.ball; ke(x, y, r * 1.5, r * 1.5, '#ffe06655', 0); ke(x, y, r, r, '#fff3a0', 0); ke(x, y, r * .6, r * .6, '#fff', 0); }
}
function cityTop() { if (size) return sizeTop(); for (const p of people) if (p.st === 'fly' || p.st === 'dizzy') drawPerson(p); if (flash > 0 && !calm) { g.globalAlpha = Math.min(1, flash) * .9; g.fillStyle = '#fff'; g.fillRect(cam.x - 100, cam.y - 100, cam.w + 200, cam.h + 200); g.globalAlpha = 1; } }
const FIRE = ['#fff3a0', '#ffd23f', '#ff9a2b', '#ff6a3d', '#7a6a74'];
Object.assign(DRAW, {
  chunk: b => { g.rotate(b.r + b.t * b.w * 2.5); g.scale(b.s, b.s); g.beginPath(); g.moveTo(-15, -10); g.lineTo(10, -14); g.lineTo(16, 8); g.lineTo(-8, 13); g.closePath(); g.fillStyle = b.c; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); },
  glass: b => { g.rotate(b.r + b.t * 9); g.scale(b.s, b.s); g.beginPath(); g.moveTo(-9, 7); g.lineTo(1, -12); g.lineTo(9, 6); g.closePath(); g.fillStyle = '#d6f1fb'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#58b4de'; g.stroke(); },
  dust: b => { if (size) { K = g; glo(0, 0, (22 + b.t * 48) * b.s, '#cdbfb2', .75); return; } g.globalAlpha *= .5; g.fillStyle = '#d3c6b8'; g.beginPath(); g.arc(0, 0, (13 + b.t * 34) * b.s, 0, 7); g.fill(); },
  fire: b => { const k = b.t / b.life; if (size) { K = g; const r = 44 * b.s * (k < .3 ? .5 + k * 2.4 : 1.4 - k * .6); lit(() => glo(0, 0, r * 1.5, k < .4 ? '#ffb52b' : '#ff5a1f')); if (k < .55) star8(0, 0, r * (1 - k), k < .25 ? '#ffffff' : '#ffe066', b.r); return; } g.fillStyle = FIRE[Math.min(4, Math.floor(k * 5))]; g.beginPath(); g.arc(0, 0, 25 * b.s * (k < .35 ? .5 + k * 2 : 1.35 - k * .8), 0, 7); g.fill(); },
  ring: b => { const k = b.t / b.life; g.lineWidth = 16 * (1 - k) + 2; g.strokeStyle = '#fff'; g.beginPath(); g.arc(0, 0, b.R * (.25 + .75 * Math.sqrt(k)), 0, 7); g.stroke(); },
  word: b => { const k = Math.min(1, b.t * 8), q = b.s * (k < 1 ? k * 1.3 : 1 + .3 * Math.max(0, 1 - (b.t - .125) * 8)); g.rotate(b.r); g.scale(q, q); g.font = fontOf(76); g.textAlign = 'center'; g.lineWidth = film() ? 9 : 17; g.strokeStyle = edge(INK); g.strokeText(b.say, 0, 0); g.fillStyle = film() ? '#ffffff' : '#ffe066'; g.fillText(b.say, 0, 0); },
  slime: b => { g.beginPath(); g.arc(0, 0, 11 * b.s, 0, 7); g.fillStyle = '#a6e34a'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); },
  star: b => { g.rotate(b.r + b.t * 5); g.scale(1.6 * b.s, 1.6 * b.s); g.fillStyle = '#ffe066'; g.fill(pathOf(STAR)); },
  feathers: b => DRAW.feather(b), conf: b => { g.rotate(b.r + b.t * 6); g.fillStyle = b.c; g.fillRect(-7 * b.s, -4 * b.s, 14 * b.s, 8 * b.s * cos(b.t * 9)); },
});

/* ---------- self-check: plays the whole city from the first punch to the last one ---------- */
function checkCity(bad, run) {
  const real = save; save = { best: 0, won: false, quiet: true }; const keepWas = localStorage.getItem('boys-city');
  const point = (x, y) => { if (!cam.w) look(); mouse.sx = (x - cam.x) / cam.w * VW; mouse.sy = (y - cam.y) / cam.h * VH; };
  try {
    builds = []; place = 'city'; $('#place').innerHTML = ''; go('hang', 'city'); let t = 0;
    const list = POWERS.filter(n => n !== 'robot'), used = new Set(); if (list.some(n => n !== 'hang' && CA[n].at && have(n))) bad.push('powers are unlocked too early');
    while (!have('robot') && t < 1500) { const best = POWERS.filter(n => have(n) && n !== 'robot'), n = best.find(x => !used.has(x)) ?? best.at(-1); if (n !== act && (used.size < best.length || t % 40 < .05)) go(n); if (!used.has(n)) used.add(n); const b = builds.filter(b => !b.st && !b.down).sort((a, c) => Math.abs(a.x - midX()) - Math.abs(c.x - midX()))[0]; mouse.down = true; for (let i = 0; i < 60; i++) { if (b) point(b.x + b.w / 2 + sin(i) * b.w * .4, GY - b.h * (i % 20) / 22); tick(.033); t += .033; } }
    if (!have('robot')) bad.push('the robots never unlocked'); checkCity.town = Math.round(t); if (!flung) bad.push('nobody flew out of a building'); for (const n of list) { go(n); const was = done; const left = builds.some(b => !b.st && !b.down); for (let i = 0; i < 90; i++) { const b = builds.find(b => !b.st && !b.down); if (b) point(b.x + b.w / 2, GY - b.h / 2); tick(.033); } if (/NaN|undefined/.test(svg.innerHTML)) bad.push(n + ': broken drawing in the city'); void was; void left; }
    go('robot'); t = 0; while (boss.st !== 'gone' && t < 400) { const f = boss.foes[0]; if (boss.st === 'none') point(midX() + cam.w * .4, 300); else if (f && t % 2 < 1) point(f.x, f.y); else point(boss.x, 100); tick(.033); t += .033; if (boss.team >= 100) teamBlast(); }
    checkCity.boss = Math.round(t); if (boss.st !== 'gone') bad.push('King Blorg could not be beaten'); for (let i = 0; i < 160; i++) tick(.033); if (size !== 1) bad.push('beating King Blorg did not lead to city size'); startSize(0); if (size || builds.some(b => b.st) || pct()) bad.push('the new town is not new');
    if (people.length > 60 || people.some(p => !Number.isFinite(p.x + p.z + p.r))) bad.push('the people got lost'); mouse.down = false; moving = false; place = 'street'; $('#place').innerHTML = ''; go('hang', 'street'); if (document.body.classList.contains('city')) bad.push('stuck in the city');
  } catch (e) { bad.push('city: ' + e.message + ' ' + (e.stack ?? '').split('\n')[1]); }
  save = real; if (keepWas === null) localStorage.removeItem('boys-city'); else localStorage.setItem('boys-city', keepWas); console.log('town seconds', checkCity.town, 'boss seconds', checkCity.boss);
}
