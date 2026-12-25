/* How the big mechs, their weapons, the robot beasts and the planets look.
   Everything is painted once into a small picture and then only moved about, which keeps the iPad fast. */
const pics = new Map();
function art(key, [x, y, w, h], fn, q = .42, post) { // draws picture `key`, painting it the first time
  let c = pics.get(key);
  if (!c) {
    c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * q)); c.height = Math.max(1, Math.ceil(h * q)); const was = K; K = c.getContext('2d'); K.setTransform(q, 0, 0, q, -x * q, -y * q); K.lineCap = K.lineJoin = 'round';
    try { fn(); K.setTransform(1, 0, 0, 1, 0, 0); post?.(c, q); } finally { K = was; } pics.set(key, c);
  }
  K.drawImage(c, x, y, w, h);
}
const dropPics = () => { for (const c of pics.values()) c.width = c.height = 1; pics.clear(); };
const fade = c => c.length > 7 ? c : c + 'ff';
const glo = (x, y, r, c, a = 1) => { if (a <= 0 || r <= 0) return; const was = K.globalAlpha; K.globalAlpha = was * Math.min(1, a); at(x, y, 0, r / 100, () => art('glow' + c, [-100, -100, 200, 200], () => { const q = K.createRadialGradient(0, 0, 0, 0, 0, 100); q.addColorStop(0, fade(c)); q.addColorStop(.35, c.slice(0, 7) + '88'); q.addColorStop(1, c.slice(0, 7) + '00'); K.fillStyle = q; K.fillRect(-100, -100, 200, 200); }, .64)); K.globalAlpha = was; };
const lit = fn => { K.save(); K.globalCompositeOperation = 'lighter'; fn(); K.restore(); };
const see = (a, fn) => { const was = K.globalAlpha; K.globalAlpha = was * clamp(a, 0, 1); fn(); K.globalAlpha = was; };
const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;

/* ---------- drawing helpers ---------- */
const track = p => { K.beginPath(); p.forEach((q, i) => i ? K.lineTo(q[0], q[1]) : K.moveTo(q[0], q[1])); K.closePath(); };
const pg = (p, f, w = 9, c = INK) => { track(p); if (f) { K.fillStyle = f; K.fill(); } ink(w, c); };
const both = fn => { for (const s of [-1, 1]) { K.save(); K.scale(s, 1); fn(s); K.restore(); } };
const sh = p => pg(p, '#3b2a2e2b', 0), hi = p => pg(p, '#ffffff66', 0);
const glow = (x, y, r, c) => { const q = K.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c.slice(0, 7) + '00'); K.fillStyle = q; K.beginPath(); K.arc(x, y, r, 0, 7); K.fill(); };
const plaid = (p, base, line) => { pg(p, base, 0); K.save(); track(p); K.clip(); for (let i = -20; i < 21; i++) { kl([[i * 62, -2200], [i * 62, 200]], line, 22); kl([[-1300, -1000 + i * 62], [1300, -1000 + i * 62]], line, 22); } K.restore(); pg(p, null, 9); };
const googly = (x, y, r) => { ke(x, y, r, r, '#fffdf6', 7); ke(x + r * .2, y + r * .1, r * .55, r * .55, '#2f9be0', 0); ke(x + r * .2, y + r * .1, r * .28, r * .28, INK, 0); };
const flamey = (x, y, w, h, c, seed = 1) => { const r = seeded(seed * 977 + 5), n = 7; K.beginPath(); K.moveTo(x - w / 2, y); for (let i = 0; i < n; i++) { const a = x - w / 2 + w * i / n, b = x - w / 2 + w * (i + 1) / n, m = 1 - Math.abs((i + .5) / n * 2 - 1); K.quadraticCurveTo(a - 10, y - h * m * .7, (a + b) / 2 + (r() - .5) * w * .2, y - h * (.35 + m * .65) * (.75 + r() * .35)); K.quadraticCurveTo(b, y - h * m * .35, b, y - h * .1); } K.lineTo(x + w / 2, y); K.closePath(); K.fillStyle = c; K.fill(); };

/* ---------- planets and stars, each painted once with a radius of 500 ---------- */
const ORBS = {
  mercury: ['#b9b2ac', '#7d7672'], venus: ['#f2c879', '#c9862f'], mars: ['#e8744a', '#a53a24'], jupiter: ['#ecc79a', '#b5744a'], saturn: ['#f3dca0', '#c79a50'], uranus: ['#a9ecec', '#4fb3bd'], neptune: ['#5b8df0', '#2a3fa8'],
  earth: ['#4db4e6', '#1f5fa8'], moon: ['#d8d4e0', '#8d87a5'], rock: ['#a08d84', '#5e4f4a'], sun: ['#ffd23f', '#ff7a1f'], blue: ['#bfe9ff', '#4f8dff'], red: ['#ff9a7a', '#d63a2a'], white: ['#ffffff', '#ffe9a8'],
};
const BAND = { jupiter: ['#d99a66', '#fff0d8', '#b5653a', '#f7dcb8', '#c98352', '#fff0d8', '#d9a070'], saturn: ['#e3bd74', '#fff3cf', '#d4a55c', '#fbe6b4', '#c99b50'], uranus: ['#c8f7f5', '#8fdfe2'], neptune: ['#7ba6ff', '#3d5fd0', '#8fb8ff'], venus: ['#ffe0a0', '#e0a550', '#ffd98c', '#d9923f'] };
const LAND_ = ['M-330 -260Q-250 -380 -90 -350Q-40 -300 -110 -220Q-60 -170 -150 -90Q-190 40 -260 -20Q-350 -110 -330 -260Z', 'M-120 60Q-20 20 50 110Q90 210 20 330Q-30 440 -80 330Q-170 180 -120 60Z', 'M80 -330Q230 -400 360 -260Q440 -140 330 -80Q300 20 210 -10Q190 -90 100 -100Q40 -220 80 -330Z', 'M190 130Q300 90 350 180Q330 290 230 270Q150 210 190 130Z'];
function paintOrb(kind) {
  const [a, b] = ORBS[kind], r = seeded(kind.length * 7919 + kind.charCodeAt(0) * 31 + kind.charCodeAt(1)), hot = ['sun', 'blue', 'red', 'white'].includes(kind), rough = kind === 'rock';
  const shape = () => { K.beginPath(); if (rough) for (let i = 0; i < 13; i++) { const q = i / 13 * PI * 2, k = 420 + r() * 90; K.lineTo(cos(q) * k, sin(q) * k); } else K.arc(0, 0, 500, 0, 7); K.closePath(); };
  if (kind === 'saturn') { K.save(); K.rotate(-.35); K.beginPath(); K.ellipse(0, 0, 830, 190, 0, PI, PI * 2); ink(120, INK); ink(100, '#d9b878'); ink(34, '#fff0c4'); K.restore(); }
  if (hot) glow(0, 0, 540, b + 'ff'); shape(); const g0 = K.createRadialGradient(-160, -200, 60, 0, 0, 560); g0.addColorStop(0, a); g0.addColorStop(1, b); K.fillStyle = g0; K.fill(); K.save(); K.clip();
  if (BAND[kind]) { K.rotate(kind === 'uranus' ? 1.3 : -.2); BAND[kind].forEach((c, i, l) => { const y = -420 + i * 840 / l.length; K.beginPath(); K.moveTo(-600, y); for (let x = -600; x <= 600; x += 100) K.quadraticCurveTo(x + 50, y + (r() - .5) * 50, x + 100, y); K.lineTo(600, y + 70); for (let x = 600; x >= -600; x -= 100) K.quadraticCurveTo(x - 50, y + 70 + (r() - .5) * 50, x - 100, y + 70); K.closePath(); K.fillStyle = c; K.fill(); }); if (kind === 'jupiter') { ke(190, 130, 130, 74, '#e0573a', 10, '#fff0d8'); ke(190, 130, 70, 34, '#b53a24', 0); } if (kind === 'neptune') ke(-150, -60, 110, 50, '#22308a', 0); K.rotate(kind === 'uranus' ? -1.3 : .2); }
  if (kind === 'earth') { for (const d of LAND_) { kp(d, '#5dbb63', 9, '#2f7f4a'); } kp('M-300 -230Q-220 -320 -130 -300Q-190 -250 -230 -170Z', '#a9d99a', 0); kp('M170 -300Q270 -320 320 -230Q240 -240 180 -200Z', '#e6d28a', 0); kp('M-260 -470Q0 -380 260 -470L200 -560H-200Z', '#fffdf6', 0); kp('M-240 480Q0 400 240 480L200 560H-200Z', '#fffdf6', 0); for (const [x, y, w] of [[-250, 60, 190], [120, -180, 220], [40, 260, 200], [-60, -260, 150], [300, 60, 150]]) see(.75, () => { ke(x, y, w, 24, '#fff', 0); ke(x + 40, y - 20, w * .5, 26, '#fff', 0); }); }
  if (kind === 'mars') { kp('M-420 60Q-200 0 -80 90T300 40L420 160Q200 220 0 150T-420 190Z', '#b5452a', 0); kp('M-180 -470Q0 -400 180 -470L120 -540H-120Z', '#fff3ea', 0); }
  if (['moon', 'mercury', 'rock', 'mars'].includes(kind)) for (let i = 0; i < 13; i++) { const q = r() * 6.3, d = r() * 430, s = 24 + r() * 80; ke(cos(q) * d, sin(q) * d, s, s * .85, '#3b2a2e30', 7, '#3b2a2e55'); K.beginPath(); K.arc(cos(q) * d, sin(q) * d, s * .8, .4, 2); ink(9, '#ffffff77'); }
  if (hot) for (let i = 0; i < 46; i++) { const q = r() * 6.3, d = Math.sqrt(r()) * 480, s = 30 + r() * 80; K.beginPath(); K.arc(cos(q) * d, sin(q) * d, s, q, q + 2.4); ink(14 + r() * 14, i % 3 ? '#fff6c890' : b + 'aa'); }
  if (!hot) { K.beginPath(); K.arc(-250, -260, 860, 0, 7); K.rect(1300, -1300, -2600, 2600); K.fillStyle = '#12081f55'; K.fill('evenodd'); K.beginPath(); K.arc(0, 0, 452, 3.5, 4.5); ink(34, '#ffffff66'); }
  K.restore(); shape(); ink(hot ? 10 : 15, hot ? '#fff3a0' : INK);
  if (kind === 'saturn') { K.save(); K.rotate(-.35); K.beginPath(); K.ellipse(0, 0, 830, 190, 0, .04, PI - .04); ink(120, INK); ink(100, '#e6c88a'); ink(34, '#fff3cf'); K.restore(); }
}
const orb = (kind, x, y, r, rot = 0) => at(x, y, rot, r / 500, () => art('orb-' + kind, kind === 'saturn' ? [-900, -640, 1800, 1280] : [-560, -560, 1120, 1120], () => paintOrb(kind), .62));
const cracks = (x, y, r, lvl, c = '#ffb52b') => { if (lvl > 0) at(x, y, 0, r / 500, () => art('crack' + lvl + c, [-520, -520, 1040, 1040], () => { const q = seeded(lvl * 91 + 7); for (let i = 0; i < 2 + lvl * 2; i++) { let a = q() * 6.3, p = [[(q() - .5) * 240, (q() - .5) * 240]]; for (let j = 0; j < 5; j++) { a += (q() - .5) * 1.3; const [u, v] = p.at(-1), n = [u + cos(a) * 95, v + sin(a) * 95]; if (Math.hypot(...n) > 480) break; p.push(n); } kl(p, INK, 30); kl(p, c, 15); kl(p, '#fff6c8', 5); } }, .4)); };

/* ---------- the two mechs. Feet at (0, 0), top of the horns near (0, -2000), drawn facing right ---------- */
const COAT = [ // what each of them wears, from city size to solar system size
  [{ y: '#f8d12f', w: '#fffdf6', b: '#2f6fc0', k: '#3b3a42', r: '#e0453a', e: '#6ff7ff' }, { y: '#ffcf33', w: '#f1fffb', b: '#0f9a9f', k: '#2b3a42', r: '#ff6a3d', e: '#8affd6' }, { y: '#ffd86b', w: '#f0e8ff', b: '#6a4bd6', k: '#2b2250', r: '#ff5fa2', e: '#8ef0ff' }, { y: '#ffe27a', w: '#ffffff', b: '#ff9a2b', k: '#7a3410', r: '#ff4d3d', e: '#ffffff' }, { y: '#ffd86b', w: '#dff2ff', b: '#3f7bff', k: '#1b1f5c', r: '#ff9ae0', e: '#ffffff' }],
  [{ r: '#e0453a', k: '#2b2a33', g: '#5b6b3a', l: '#ffe066', w: '#fffdf6', e: '#ffe066' }, { r: '#cf4030', k: '#2e2a2a', g: '#4f8a4a', l: '#ff9a2b', w: '#fff3e0', e: '#ffb52b' }, { r: '#b0307a', k: '#20183a', g: '#2a6f9a', l: '#8ef0ff', w: '#fffdf6', e: '#8ef0ff' }, { r: '#ff5a1f', k: '#4a1208', g: '#ffb52b', l: '#fff3a0', w: '#fffdf6', e: '#ffffff' }, { r: '#e0307a', k: '#2a0f4a', g: '#7a3dff', l: '#ffb52b', w: '#ffd9f0', e: '#ffffff' }],
];
const RIM = ['#8fe9ff', '#ff9ad0'];
let M = COAT[0][0], Y = COAT[1][0];
function astral(i) { // solar system size: a see-through body with stars inside it and a bright edge
  return (c, q) => {
    const W = c.width, H = c.height, copy = document.createElement('canvas'); copy.width = W; copy.height = H; const x = copy.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = RIM[i]; x.fillRect(0, 0, W, H);
    K.globalCompositeOperation = 'source-atop'; const g1 = K.createLinearGradient(0, 0, W, H); for (const [k, v] of i ? [[0, '#4a0f6add'], [.5, '#b0206acc'], [1, '#1a0f4add']] : [[0, '#0f1f6add'], [.5, '#2f6fe0bb'], [1, '#2a0f5add']]) g1.addColorStop(k, v); K.fillStyle = g1; K.globalAlpha = .8; K.fillRect(0, 0, W, H); K.globalAlpha = 1;
    const r = seeded(W * 3 + H + i); for (let n = 0; n < W * H / 900; n++) { K.fillStyle = r() < .2 ? '#ffe9a8' : '#ffffff'; const s = r() < .08 ? 3 : 1.2; K.globalAlpha = .5 + r() * .5; K.fillRect(r() * W, r() * H, s, s); } K.globalAlpha = 1;
    K.globalCompositeOperation = 'destination-over'; const d = Math.max(1.5, 9 * q); for (let n = 0; n < 8; n++) K.drawImage(copy, cos(n * PI / 4) * d, sin(n * PI / 4) * d); K.globalCompositeOperation = 'source-over';
  };
}
const PART = {
  back: [[-1500, -2150, 3000, 2000], [(f) => { // Miyaz: wings
    both(() => {
      glow(330, -1010, 260, M.e + '99');
      if (f === 4) { for (const [a, l, c] of [[-.95, 1250, '#ff5a1f'], [-.6, 1330, '#ff9a2b'], [-.25, 1150, '#ffd23f'], [.1, 850, '#ff9a2b']]) at(130, -1120, a, 1, () => { kp(`M0 -90Q${l * .5} -190 ${l} -40Q${l * .8} 0 ${l * .92} 60Q${l * .6} 40 ${l * .62} 110Q${l * .3} 60 0 70Z`, c, 10); kp(`M40 -50Q${l * .5} -110 ${l * .8} -30Q${l * .4} -20 40 20Z`, '#fff3a0', 0); }); return; }
      if (f >= 2) { pg([[130, -960], [1010, -700], [900, -520], [380, -780]], M.b); pg([[850, -746], [1010, -700], [900, -520], [780, -590]], M.y); pg([[130, -880], [760, -470], [620, -340], [280, -720]], M.w); }
      if (f >= 3) for (const [a, l] of [[-1.25, 1050], [-1.02, 1180]]) at(120, -1190, a, 1, () => { pg([[0, -50], [l * .8, -70], [l, 0], [l * .8, 44], [0, 50]], M.r); pg([[l * .7, -66], [l * .8, -70], [l, 0], [l * .8, 44], [l * .74, 40]], M.y); });
      pg([[120, -1240], [840, -1900], [930, -1740], [470, -1120]], M.b); sh([[160, -1190], [930, -1740], [470, -1120]]); pg([[700, -1770], [840, -1900], [930, -1740], [800, -1650]], M.y);
      pg([[140, -1130], [860, -1450], [880, -1300], [420, -1000]], M.w); sh([[180, -1080], [880, -1300], [420, -1000]]); pg([[730, -1392], [860, -1450], [880, -1300], [752, -1240]], M.r); pg([[150, -1020], [700, -1120], [690, -1000], [330, -900]], M.b);
    });
  }, (f) => { // Yayan: thrusters
    both(() => {
      glow(300, -960, 220, '#ff6a3d99');
      if (f === 4) for (const [a, l, c] of [[.95, 950, '#ff2d1f'], [.55, 1150, '#ff5a1f'], [.15, 1250, '#ff9a2b'], [-.3, 1000, '#ffd23f']]) at(150, -1100, a, 1, () => { kp(`M0 -80Q${l * .4} -200 ${l} -120Q${l * .7} -20 ${l * .86} 70Q${l * .4} 30 0 80Z`, c, 10); });
      if (f >= 2 && f !== 4) { pg([[150, -1230], [780, -1500], [1040, -1230], [700, -1290], [200, -1060]], Y.k); pg([[760, -1440], [1040, -1230], [820, -1280]], Y.l, 7); pg([[160, -1080], [860, -880], [980, -560], [640, -800], [190, -940]], Y.r); }
      if (f >= 3 && f !== 4) for (const a of [-1.15, -.9]) at(140, -1200, a, 1, () => { pg([[0, -44], [760, -30], [1010, -120], [860, 50], [0, 50]], Y.g); pg([[740, -40], [1010, -120], [860, 50]], Y.l, 7); });
      pg([[140, -1180], [500, -1040], [620, -640], [430, -820], [160, -960]], Y.k); pg([[430, -900], [560, -840], [620, -640], [480, -760]], Y.l, 7);
    });
  }]],
  leg: [[-180, -190, 520, 860], [f => { // the hip is at (0, 0)
    K.translate(-150, 640); pg([[70, -680], [250, -660], [262, -400], [110, -380]], M.w); sh([[190, -668], [250, -660], [262, -400], [200, -392]]); kl([[110, -560], [180, -556]], INK, 6);
    pg([[84, -420], [280, -440], [352, -130], [316, -40], [80, -40]], M.y); sh([[230, -434], [280, -440], [352, -130], [316, -40], [240, -40]]); hi([[104, -400], [140, -404], [136, -90], [104, -90]]);
    pg([[150, -200], [236, -210], [250, -90], [160, -80]], M.w, 7); for (const y of [-172, -146, -120]) kl([[168, y], [232, y - 6]], INK, 6); if (f > 1) pg([[280, -440], [440, -560], [340, -240]], M.b);
    pg([[96, -500], [190, -560], [282, -510], [276, -380], [190, -310], [106, -380]], M.b); googly(190, -432, 46);
    pg([[44, 4], [52, -62], [140, -120], [290, -112], [384, -40], [392, 4]], M.r); pg([[44, 4], [52, -26], [388, -26], [392, 4]], M.k, 7);
  }, f => {
    K.translate(-120, 680); pg([[60, -700], [200, -690], [214, -400], [120, -390]], Y.k); pg([[120, -690], [206, -684], [214, -480], [150, -470]], Y.g, 7);
    pg([[90, -430], [220, -450], [262, -220], [214, -50], [120, -50]], Y.r); sh([[190, -446], [220, -450], [262, -220], [214, -50], [178, -50], [210, -230]]); pg([[222, -420], [330, -300], [262, -200]], Y.l, 8); if (f > 1) pg([[230, -560], [420, -470], [250, -420]], Y.l, 8); kl([[128, -330], [160, -100]], '#ffffff88', 12);
    pg([[86, -470], [160, -590], [236, -470], [216, -370], [150, -330], [98, -380]], Y.k); pg([[124, -462], [162, -530], [200, -462], [160, -400]], Y.l, 6);
    pg([[70, 4], [100, -90], [214, -96], [270, -40], [400, 4]], Y.k); for (const x of [250, 310]) kl([[x, 0], [x - 40, -40]], '#8d93a3', 8);
  }]],
  body: [[-600, -1800, 1200, 1340], [f => {
    both(() => { pg([[60, -740], [250, -720], [330, -540], [150, -500]], M.w); pg([[176, -640], [262, -650], [292, -566], [196, -545]], M.y, 7); }); pg([[-70, -760], [70, -760], [54, -560], [0, -500], [-54, -560]], M.r); hi([[-50, -740], [-20, -740], [-24, -570], [-40, -590]]); pg([[-130, -860], [130, -860], [110, -720], [-110, -720]], M.k);
    pg([[-370, -1290], [-200, -1410], [200, -1410], [370, -1290], [320, -940], [180, -760], [-180, -760], [-320, -940]], M.y, 12); sh([[240, -1384], [370, -1290], [320, -940], [180, -760], [120, -760], [250, -960]]);
    both(() => { if (f > 1) pg([[300, -1340], [560, -1560], [470, -1260]], M.w); pg([[90, -1400], [200, -1410], [370, -1290], [352, -1190], [250, -1190], [120, -1270]], M.b); pg([[262, -1170], [346, -1170], [318, -960], [268, -990]], M.r, 8); for (const y of [-1130, -1090, -1050, -1010]) kl([[272, y], [330, y - 4]], INK, 7); }); seatArt();
    both(() => pg([[96, -1410], [150, -1470], [156, -1560], [110, -1610], [80, -1500]], M.b, 8));
  }, f => {
    pg([[-150, -760], [150, -760], [80, -600], [0, -520], [-80, -600]], Y.g); both(() => pg([[90, -770], [220, -740], [240, -570], [130, -600]], Y.r)); for (const y of [-840, -800]) pg([[-116, y - 20], [116, y - 20], [104, y + 20], [-104, y + 20]], Y.k, 8);
    both(() => { pg([[240, -1240], [420, -1290], [560, -1760], [430, -1700], [330, -1420]], Y.r, 11); pg([[470, -1560], [560, -1760], [430, -1700], [400, -1590]], Y.k, 8); pg([[352, -1400], [404, -1420], [372, -1310], [334, -1310]], '#7dff9a', 6); glow(370, -1360, 110, '#7dff9a77'); });
    plaid([[-340, -1300], [-150, -1380], [150, -1380], [340, -1300], [276, -930], [120, -770], [-120, -770], [-276, -930]], Y.r, '#2b2a3355'); sh([[230, -1346], [340, -1300], [276, -930], [120, -770], [80, -770], [220, -960]]);
    both(() => { pg([[60, -1376], [150, -1384], [340, -1300], [326, -1210], [180, -1262]], Y.k); pg([[252, -1150], [312, -1180], [276, -960], [238, -930]], Y.l, 7); }); seatArt();
  }]],
  glass: [[-290, -1230, 580, 560], [() => glassArt(M.w, M.r), () => glassArt(Y.k, Y.l)]],
  head: [[-520, -2230, 1040, 1010], [f => {
    if (f === 4) { flamey(0, -1560, 560, 640, '#ff5a1f', 3); flamey(0, -1560, 420, 480, '#ff9a2b', 4); flamey(0, -1560, 260, 320, '#fff3a0', 5); }
    if (f === 3) { K.beginPath(); K.arc(0, -1800, 300, .5, PI - .5, true); K.arc(0, -1880, 290, PI - .72, .72); K.closePath(); K.fillStyle = M.y; K.fill(); ink(10); }
    pg([[-60, -1330], [60, -1330], [70, -1440], [-70, -1440]], M.k); pg([[-84, -1366], [-122, -1450], [-126, -1570], [-70, -1660], [0, -1690], [70, -1660], [126, -1570], [122, -1450], [84, -1366]], M.w, 10); sh([[60, -1664], [126, -1570], [122, -1450], [84, -1366], [50, -1366], [80, -1540]]);
    pg([[-104, -1556], [104, -1556], [98, -1470], [56, -1440], [-56, -1440], [-98, -1470]], M.k, 7); both(() => { pg([[14, -1512], [96, -1544], [86, -1482], [30, -1474]], M.e, 5); glow(56, -1508, 90, M.e + '88'); });
    pg([[-56, -1440], [56, -1440], [40, -1380], [0, -1350], [-40, -1380]], M.w, 7); pg([[-26, -1396], [26, -1396], [14, -1350], [-14, -1350]], M.r, 6);
    both(() => { if (f === 2 || f === 5) pg([[30, -1620], [60, -1680], [250, -2080], [120, -1640]], M.y, 9); pg([[14, -1590], [40, -1640], [330, -1850], [84, -1580]], M.y, 9); pg([[14, -1575], [50, -1590], [250, -1640], [60, -1556]], M.w, 7); }); pg([[-34, -1600], [0, -1690], [34, -1600], [0, -1556]], M.r, 8);
  }, f => {
    if (f === 4) { flamey(0, -1560, 520, 700, '#c21f12', 8); flamey(0, -1560, 380, 540, '#ff5a1f', 9); flamey(0, -1560, 230, 360, '#ffd23f', 10); }
    pg([[-50, -1320], [50, -1320], [56, -1430], [-56, -1430]], Y.k); both(() => { pg([[70, -1420], [140, -1500], [190, -1640], [104, -1590]], Y.g, 8); if (f >= 2) pg([[80, -1600], [150, -1610], [340, -1960], [260, -2000]], f === 3 ? Y.l : Y.k, 9); if (f >= 3) pg([[100, -1540], [170, -1560], [470, -1720], [400, -1800]], Y.r, 9); });
    pg([[-96, -1440], [-112, -1560], [-60, -1660], [0, -1690], [60, -1660], [112, -1560], [96, -1440], [50, -1360], [-50, -1360]], Y.r, 10); sh([[40, -1672], [112, -1560], [96, -1440], [50, -1360], [20, -1360], [70, -1520]]);
    pg([[-20, -1600], [20, -1600], [6, -2010], [-18, -1960]], Y.l, 9); pg([[-102, -1560], [0, -1510], [102, -1560], [90, -1470], [0, -1440], [-90, -1470]], Y.k, 7); both(() => { pg([[16, -1500], [96, -1544], [80, -1484], [26, -1470]], Y.e, 5); glow(60, -1506, 100, Y.e + '99'); });
    pg([[-70, -1440], [0, -1420], [70, -1440], [44, -1364], [-44, -1364]], Y.k, 7); for (const x of [-36, -12, 12, 36]) pg([[x - 11, -1424], [x + 11, -1424], [x, -1394]], Y.w, 4);
    plaid([[-190, -1330], [-90, -1372], [90, -1372], [190, -1330], [150, -1256], [0, -1232], [-150, -1256]], '#fffdf6', '#2b2a3388');
  }]],
  upper: [[-90, -90, 480, 180], [() => upperArt(M.w, 1), () => upperArt(Y.k, .85)]],
  fore: [[-160, -200, 580, 400], [f => foreArt(M.y, M.b, M.r, M.w, 1, f), f => foreArt(Y.r, Y.g, Y.l, Y.k, .85, f)]],
  pad: [[-300, -420, 720, 640], [f => {
    if (f === 3) { at(60, -40, 0, .52, () => paintOrb('saturn')); return; } if (f === 2) both(s => s > 0 && [[0, 0], [70, 40]].forEach(([x, y]) => { kr(40 + x, -370 + y, 74, 220, M.w, 20, 9); kr(40 + x, -370 + y, 74, 60, M.r, 20, 8); }));
    if (f === 4) flamey(70, -80, 420, 330, '#ff9a2b', 6); pg([[-120, -90], [30, -190], [230, -130], [250, 60], [130, 150], [-60, 110]], M.y, 12); sh([[120, -164], [230, -130], [250, 60], [130, 150], [60, 130], [170, 20]]); pg([[30, -190], [230, -130], [240, -60], [20, -110]], M.w, 9); googly(80, 24, 54);
  }, f => {
    if (f === 3) { at(50, -20, 0, .5, () => paintOrb('neptune')); pg([[60, -250], [330, -330], [210, -110]], Y.l, 9); return; } if (f === 4) flamey(60, -60, 380, 330, '#ff5a1f', 7);
    pg([[-90, -70], [60, -150], [170, -60], [150, 80], [30, 120], [-70, 80]], Y.r, 12); sh([[90, -124], [170, -60], [150, 80], [30, 120], [100, 0]]); pg([[60, -150], [f > 1 ? 350 : 260, f > 1 ? -330 : -190], [170, -60]], Y.l, 9); kp('M40 -52L2 0H26L18 36L58 -20H34Z', Y.l, 6);
  }]],
};
function seatArt() { ke(0, -1000, 238, 238, '#5c6272', 11); ke(0, -1000, 210, 210, '#2b4a6b', 9); ke(0, -1000, 205, 205, '#a5e0f544', 0); kr(-120, -960, 240, 150, '#4a4653', 40, 8); }
function glassArt(c1, c2) { pg([[-250, -870], [-150, -818], [0, -800], [150, -818], [250, -870], [236, -770], [120, -706], [-120, -706], [-236, -770]], c1, 10); pg([[-60, -790], [60, -790], [38, -724], [-38, -724]], c2, 7); for (const x of [-150, -105, 105, 150]) kl([[x, -790], [x * .92, -745]], INK, 8); K.beginPath(); K.arc(0, -1000, 188, 3.5, 4.4); ink(18, '#ffffffaa'); K.beginPath(); K.arc(0, -1000, 188, 4.6, 4.75); ink(18, '#ffffffaa'); }
function upperArt(c, w) { kl([[0, 0], [300, 0]], INK, 70 * w); kl([[0, 0], [300, 0]], '#8d93a3', 52 * w); kl([[90, 0], [300, 0]], INK, 122 * w); kl([[90, 0], [300, 0]], c, 104 * w); kl([[100, -26], [280, -26]], '#ffffff66', 14); }
function foreArt(main, trim, elbow, fist, w, f) {
  kl([[0, 0], [310, 0]], INK, 70 * w); kl([[0, 0], [310, 0]], '#8d93a3', 54 * w); if (f >= 2) pg([[-20, -70 * w], [120, -190 * w], [230, -80 * w]], trim, 9); pg([[-70, -60 * w], [40, -96 * w], [250, -74 * w], [268, 0], [250, 74 * w], [40, 96 * w], [-70, 60 * w]], main, 11); pg([[40, 96 * w], [250, 74 * w], [262, 30], [20, 40 * w]], '#3b2a2e2b', 0); pg([[60, -60 * w], [200, -50 * w], [190, -14], [70, -14]], trim, 7); pg([[-70, -60 * w], [-130, 0], [-70, 60 * w], [-20, 0]], elbow, 8);
  at(310, 0, 0, 1.05 * w, () => { kp('M-36 -62H30Q78 -58 80 -8Q78 56 26 60H-36Z', fist, 9); for (const y of [-26, 4, 32]) kl([[22, y], [70, y]], INK, 8); kp('M-30 26Q10 14 34 40Q26 66 -4 62Z', trim, 8); });
}
const part = (i, f, p) => art(`m${i}${f}${p}`, PART[p][0], () => { [M, Y] = [COAT[0][f - 1], COAT[1][f - 1]]; PART[p][1][i](f); }, .42, f === 5 && p !== 'glass' ? astral(i) : null);

/* the boys' own faces, taken from the drawings they already have, for the cockpits and the close-ups */
const faces = {};
function makeFaces() {
  if (faces.made) return; faces.made = true;
  for (const b of BOYS) for (const [k, eyes, mouth] of [['happy', 'open', 'open'], ['yell', 'open', 'big'], ['ouch', 'strain', 'grit']]) {
    const d = document.createElement('div'); d.innerHTML = '<svg>' + boyArt(b, b.i, ACTS.hang, true) + '</svg>'; const s = q => d.querySelector(q)?.outerHTML ?? ''; d.querySelector('.eyes').innerHTML = EYES[eyes](b); d.querySelector('.mouth').innerHTML = MOUTH[mouth](b.lip);
    const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -14 200 214" width="400" height="428" stroke-linecap="round" stroke-linejoin="round">${s('.head0')}<path d="M52 214Q56 150 100 146T148 214Z" fill="${['#2b2930', '#8c2f3c'][b.i]}" stroke="${INK}" stroke-width="3"/>${s('.head')}</svg>`); faces[b.i + k] = im;
  }
}
const face = (i, k, x, y, w, flip = 1) => { const im = faces[i + k]; if (im?.complete && im.naturalWidth) at(x, y, 0, flip, () => K.drawImage(im, -w / 2, -w * .5, w, w * 1.07)); else ke(x, y, w * .3, w * .3, BOYS[i].skin, 6); };

const SHOULDER = [430, 400], FIT = [1, .85];
function mechArm(i, f, side, h, held) { // `h` is where the hand is
  const s = [side * SHOULDER[i], i ? -1200 : -1230], e = bend(s, h, 300, 310, -side), a = Math.atan2(h[1] - e[1], h[0] - e[0]);
  at(s[0], s[1], Math.atan2(e[1] - s[1], e[0] - s[0]), 1, () => part(i, f, 'upper')); at(e[0], e[1], a, 1, () => part(i, f, 'fore')); if (held) at(h[0], h[1], a, 1, () => held(a)); at(s[0], s[1], 0, side, () => part(i, f, 'pad'), 1);
}
function cape(i, f, t) { // a cloth that waves behind them: Yayan's scarf, and a burning cape for both from star size on
  const w = n => sin(t * 3 + n) * 50, y0 = -1330;
  if (f >= 4) { const c = f === 5 ? ['#5fc8ff', '#ff4d9a'][i] : ['#ff9a2b', '#e0301f'][i], d = [[-140, y0], [-700, -1150 + w(1)], [-1250, -900 + w(2)], [-1650, -980 + w(3)], [-1480, -640 + w(3)], [-1720, -330 + w(4)], [-1180, -380 + w(3)], [-900, -60 + w(2)], [-520, -420 + w(1)], [-100, -760]]; see(f === 5 ? .72 : 1, () => pg(d, c, 12, f === 5 ? RIM[i] : INK)); see(.45, () => pg([[-150, y0 + 40], [-700, -1060 + w(1)], [-1200, -800 + w(2)], [-700, -720 + w(1)]], '#fff3a0', 0)); }
  if (i && f < 4) { const p = [[-120, -1340], [-520, -1400 + w(1)], [-980, -1240 + w(2)], [-1240, -1330 + w(3)], [-1120, -1080 + w(2)], [-640, -1040 + w(1)], [-160, -1120]]; pg(p, '#fffdf6', 0); K.save(); track(p); K.clip(); for (let x = -1200; x < 0; x += 110) kl([[x, -1500], [x, -950]], '#2b2a3377', 30); for (let y = -1400; y < -1000; y += 100) kl([[-1300, y + 60], [0, y]], '#2b2a3377', 30); K.restore(); pg(p, null, 9); }
}
function ringed(f, front, t) { // planet size and up: a ring of rock and light round the waist
  if (f !== 3 && f !== 5) return; const c = f === 5 ? '#ffffff' : '#ffd86b'; K.save(); K.translate(0, -690); K.rotate(-.12); K.beginPath(); K.ellipse(0, 0, 780, 150, 0, front ? 0 : PI, front ? PI : PI * 2); ink(58, INK + (f === 5 ? '55' : '')); ink(40, f === 5 ? '#8fe9ffaa' : '#c98a3a'); ink(14, c); for (let n = 0; n < 5; n++) { const a = t * .9 + n * 1.257, y = sin(a); if (y > 0 === front) orb(n % 2 ? 'moon' : 'rock', cos(a) * 780, y * 150, 58); } K.restore();
}
/* o: {i, f, x, y, k, dir, tilt, hands: [[x, y], [x, y]], walk, bob, held: [fn, fn], look, t, white} */
function drawMech(o) {
  const { i, f, t = clock } = o, k = o.k ?? 1, hands = o.hands ?? [[-560, -860], [560, -860]], legs = o.legs ?? [.16, -.16];
  at(o.x, o.y, o.tilt ?? 0, k * (o.dir ?? 1), () => {
    if (f >= 4) lit(() => glo(0, -1050, 1500, f === 5 ? ['#2f6fff', '#e0307a'][i] : ['#ffb52b', '#ff5a1f'][i], .38 + sin(t * 5) * .05));
    cape(i, f, t); at(0, -1100, 0, 1 + sin(t * 3 + i) * .015, () => { K.translate(0, 1100); part(i, f, 'back'); }); ringed(f, false, t);
    const hx = i ? 120 : 150, hy = i ? -680 : -640; for (const s of [-1, 1]) at(s * hx, hy, legs[s > 0 ? 1 : 0], s, () => part(i, f, 'leg'), 1);
    mechArm(i, f, -1, hands[0], o.held?.[0]); part(i, f, 'body'); face(i, o.look ?? 'happy', 0, -985, 360, o.dir ?? 1); part(i, f, 'glass'); part(i, f, 'head'); ringed(f, true, t); mechArm(i, f, 1, hands[1], o.held?.[1]);
    if (o.white) lit(() => glo(0, -1050, 1100, '#ffffff', o.white));
  }, k);
}

/* ---------- weapons: how each looks in the hand (pointing right from (0, 0)) and flying ---------- */
const canArt = () => { kr(-150, -110, 470, 220, '#e0453a', 34, 12); kr(-150, -110, 470, 60, '#ffffff33', 30, 0); for (const x of [-120, 290]) kr(x, -122, 26, 244, '#cfd6e6', 8, 9); ke(80, 0, 90, 62, '#fffdf6', 7); kt('POP', 80, 28, 84, '#e0453a'); pg([[320, -52], [400, -34], [400, 34], [320, 52]], '#cfd6e6', 10); };
const breadArt = () => { pg([[-150, -26], [40, -26], [40, 26], [-150, 26]], '#4a4653', 9); pg([[30, -96], [70, -96], [70, 96], [30, 96]], '#2f6fc0', 9); kp('M70 -74Q500 -128 930 -64Q1010 -20 930 34Q500 104 70 74Z', '#d98a3a', 13); kp('M90 -52Q500 -100 900 -48Q700 -30 90 -14Z', '#f2b968', 0); for (let i = 0; i < 6; i++) kp(`M${170 + i * 130} -70Q${240 + i * 130} -20 ${200 + i * 130} 66Q${270 + i * 130} 10 ${220 + i * 130} -78Z`, '#ffe3ad', 6); kl([[80, 66], [500, 92], [930, 34]], '#ffb52b', 18); kl([[80, 66], [500, 92], [930, 34]], '#fff6c8', 7); };
const swordArt = () => { glow(560, 0, 520, '#ff9a2b66'); pg([[-190, -30], [40, -30], [40, 30], [-190, 30]], '#7a3410', 10); ke(-200, 0, 46, 46, '#ffd23f', 9); pg([[20, -170], [90, -130], [90, 130], [20, 170], [-20, 0]], '#ffd23f', 11); kp('M80 -84Q560 -170 1120 -20L1180 0L1120 20Q560 170 80 84Z', '#ff7a1f', 12); kp('M90 -46Q560 -100 1080 0Q560 100 90 46Z', '#fff3a0', 0); for (let i = 0; i < 5; i++) kp(`M${240 + i * 170} -100Q${260 + i * 170} -190 ${360 + i * 170} -210Q${330 + i * 170} -140 ${380 + i * 170} -90Z`, '#ff9a2b', 8); };
const drillArt = (a = '#cfd6e6', b = '#e0453a', c = '#ffb52b') => { kr(-120, -110, 230, 220, b, 26, 12); for (const x of [-80, -20, 40]) kl([[x, -96], [x, 96]], INK, 7); pg([[110, -170], [170, -190], [170, 190], [110, 170]], '#4a4653', 11); pg([[170, -160], [860, 0], [170, 160]], a, 13); for (let i = 0; i < 6; i++) { const x = 200 + i * 104, q = 150 - i * 24; pg([[x, -q], [x + 40, -q + 12], [x - 6, q], [x - 40, q + 6]], c, 6); } hi([[190, -120], [560, -44], [560, -26], [190, -70]]); };
const comet = c => { kp('M-420 0Q-180 -120 0 -110V110Q-180 120 -420 0Z', c, 9); kp('M-260 0Q-110 -66 0 -66V66Q-110 66 -260 0Z', '#fff3a0', 0); };
const popArt = () => { for (const [x, y, r] of [[-40, 10, 52], [36, 20, 56], [0, -44, 58], [54, -34, 40], [-54, -36, 42]]) ke(x, y, r, r, '#fff6d8', 9); for (const [x, y, r] of [[-30, 0, 26], [24, 8, 28], [4, -40, 28]]) ke(x, y, r, r, '#ffd96b', 0); ke(0, 0, 14, 10, '#c9772f', 0); };
const W = { // box for the picture, how it is held, how it flies
  yoyo: { box: [-150, -150, 300, 300], fly: () => { ke(0, 0, 140, 140, '#4a4653', 14); for (let i = 0; i < 8; i++) at(0, 0, i * PI / 4, 1, () => pg([[-22, -134], [0, -178], [22, -134]], '#cfd6e6', 7)); ke(0, 0, 92, 92, '#e0453a', 10); ke(0, 0, 42, 42, '#ffe066', 9); K.beginPath(); K.arc(0, 0, 116, 3.4, 4.6); ink(12, '#ffffff99'); }, pad: 36 },
  soda: { box: [-170, -140, 590, 280], held: canArt }, bread: { box: [-170, -150, 1170, 280], held: breadArt }, sword: { box: [-260, -230, 1460, 460], held: swordArt },
  drill: { box: [-140, -210, 1020, 420], held: () => drillArt() },
  gaunt: { box: [-430, -150, 640, 300], fly: () => { comet('#ff7a2b'); kr(-60, -100, 70, 200, '#0f9a9f', 14, 11); kp('M0 -110H80Q170 -100 176 -10Q170 100 76 106H0Z', '#a08d84', 13); for (const y of [-46, 8, 56]) kl([[66, y], [160, y]], INK, 12); for (const [x, y] of [[30, -60], [40, 40]]) ke(x, y, 16, 14, '#5e4f4a', 0); } },
  rope: { box: [-190, -110, 380, 220], fly: () => { K.beginPath(); K.ellipse(0, 40, 150, 120, 0, PI, PI * 2); ink(34); ink(22, '#ffb52b'); ink(8, '#fff6c8'); for (const s of [-1, 1]) { kr(s * 150 - 20, 30, 40, 74, '#e0453a', 14, 9); } } },
  bowl: { box: [-570, -570, 1140, 1140], fly: () => { paintOrb('mars'); for (const [x, y] of [[-70, -210], [70, -230], [10, -90]]) ke(x, y, 52, 58, '#2b1a1a', 12); } },
  eye: { box: [-190, -190, 660, 380], held: () => { kr(-170, -100, 260, 200, '#6a4bd6', 40, 12); pg([[80, -150], [240, -180], [240, 180], [80, 150]], '#b5744a', 12); ke(240, 0, 70, 180, '#ecc79a', 12); ke(240, 0, 44, 130, '#e0573a', 8); ke(244, 0, 20, 66, '#fff6c8', 0); ke(-40, 0, 52, 52, '#ffd86b', 9); } },
  ringsaw: { box: [-330, -330, 660, 660], fly: () => { for (let i = 0; i < 18; i++) at(0, 0, i * PI / 9, 1, () => pg([[-34, -270], [16, -326], [36, -262]], '#fff3cf', 8)); ke(0, 0, 232, 232, null, 96); ke(0, 0, 232, 232, null, 76, '#e3bd74'); ke(0, 0, 252, 252, null, 16, '#fff3cf'); ke(0, 0, 212, 212, null, 12, '#b5863c'); } },
  flare: { box: [-430, -150, 640, 300], fly: () => { comet('#ff5a1f'); flamey(-10, 90, 260, 260, '#ffb52b', 12); kp('M-40 -96H60Q150 -90 156 -6Q150 90 56 96H-40Z', '#ffd23f', 12); for (const y of [-40, 8, 50]) kl([[52, y], [140, y]], '#7a3410', 11); } },
  popcorn: { box: [-190, -330, 380, 520], held: () => { K.rotate(PI / 2); pg([[-130, -40], [130, -40], [96, 260], [-96, 260]], '#fffdf6', 12); for (const x of [-84, 0, 84]) pg([[x - 24, -36], [x + 24, -36], [x * .76 + 18, 256], [x * .76 - 18, 256]], '#e0453a', 0); pg([[-130, -40], [130, -40], [96, 260], [-96, 260]], null, 12); for (const [x, y] of [[-80, -70], [0, -96], [80, -70]]) at(x, y, x, 1, popArt); }, icon: [-300, -190, 520, 380] },
  corn: { box: [-120, -120, 240, 240], fly: popArt },
  marble: { box: [-230, -230, 460, 460], fly: () => { for (const [k, x, y, r] of [['venus', -100, 60, 120], ['neptune', 110, 70, 110], ['jupiter', 0, -90, 130]]) at(x, y, 0, r / 500, () => { paintOrb(k); see(.9, () => ke(-180, -200, 90, 60, '#fff', 0)); }); } },
  rail: { box: [-260, -170, 1100, 340], held: () => { kr(-240, -80, 340, 160, '#1b1f5c', 30, 12); for (const s of [-1, 1]) pg([[60, s * 60], [760, s * 40], [820, s * 78], [760, s * 116], [60, s * 130]], '#dff2ff', 12); for (let i = 0; i < 5; i++) { ke(170 + i * 130, 0, 26, 100, null, 18); ke(170 + i * 130, 0, 26, 100, null, 9, i % 2 ? '#ffb52b' : '#8fe9ff'); } ke(-90, 0, 54, 54, '#ff9ae0', 9); } },
  chuck: { box: [-420, -190, 640, 380], fly: () => { comet('#5fc8ff'); ke(20, 0, 160, 160, '#dff2ff', 13); for (const [x, y, r] of [[-30, -60, 34], [60, 40, 44], [70, -70, 22]]) ke(x, y, r, r, '#8fb8d9', 7); kl([[-60, 90], [-110, 60]], '#fff', 14); } },
};
const weaponPic = (n, how) => art('w-' + n + how, W[n].box, W[n][how], .5);
const flyPic = (n, x, y, r, rot, k = 1) => at(x, y, rot, k * r / 170, () => weaponPic(n, 'fly'));

/* ---------- robot beasts to ride. The rider's feet go on (0, 0); the mouth is where the breath comes from ---------- */
const shine = (x, y, r, c) => { glow(x, y, r * 2.6, c + 'aa'); ke(x, y, r, r, c, 8); ke(x + r * .2, y, r * .3, r * .8, INK, 0); };
const BEAST = {
  tub: { name: 'Bath tsunami', c: '#8fd6f5', mouth: [700, -120], box: [-700, -420, 1500, 840], art: () => { kr(-560, -160, 1120, 90, '#fffdf6', 44, 12); kp('M-520 -76H520Q500 220 300 236H-300Q-500 220 -520 -76Z', '#fffdf6', 13); for (const x of [-300, 300]) ke(x, 300, 80, 80, '#3b3a42', 12); for (let i = 0; i < 9; i++) ke(-470 + i * 118, -190 - i % 3 * 36, 86, 80, '#fff', 8, '#bfe3f2'); at(610, -190, 0, 3.4, () => { kp('M-34 8Q-40 40 0 40T38 8Q24 18 8 10Q-10 0 -34 8Z', '#f8d12f', 4); ke(12, -8, 21, 21, '#f8d12f', 4); kp('M30 -8L50 -4L31 4Z', '#ff8a2b', 3); ke(18, -13, 4, 4, INK, 0); }); } },
  rex: { name: 'Mecha-Rex', c: '#7dff9a', mouth: [1240, -560], box: [-1500, -1180, 2960, 2300], art: () => {
    const s = '#8d93a3', d = '#5c6272'; pg([[-300, -60], [-900, -160], [-1440, -520], [-1100, 60], [-500, 420], [-200, 420]], s, 14); for (let i = 0; i < 5; i++) pg([[-420 - i * 190, -90 - i * 62], [-540 - i * 190, -330 - i * 40], [-600 - i * 176, -120 - i * 70]], '#7dff9a', 10);
    for (const [x, c] of [[-230, d], [190, s]]) { pg([[x - 150, 260], [x + 200, 240], [x + 170, 640], [x - 40, 660]], c, 13); pg([[x - 50, 620], [x + 120, 600], [x + 60, 960], [x - 80, 960]], d, 12); pg([[x - 150, 1090], [x - 110, 940], [x + 110, 930], [x + 330, 1090]], c, 13); for (const q of [80, 180, 280]) pg([[x + q - 40, 1094], [x + q, 1010], [x + q + 40, 1094]], '#fffdf6', 7); }
    pg([[-420, -80], [240, -120], [560, -340], [760, -80], [620, 340], [120, 480], [-360, 420]], s, 15); sh([[400, 0], [620, 340], [120, 480], [-360, 420], [100, 330]]); pg([[60, 60], [480, 0], [420, 330], [120, 380]], '#e0453a', 11); shine(270, 190, 66, '#ffe066'); pg([[560, 120], [760, 210], [820, 380], [700, 300], [640, 340]], d, 10);
    pg([[420, -300], [560, -760], [780, -980], [1180, -900], [1420, -700], [1400, -580], [900, -560], [720, -120]], s, 15); pg([[820, -540], [1360, -540], [1300, -380], [980, -330], [780, -400]], d, 13); for (let i = 0; i < 6; i++) { pg([[900 + i * 84, -580], [940 + i * 84, -490], [976 + i * 84, -584]], '#fffdf6', 7); pg([[930 + i * 74, -400], [964 + i * 74, -480], [996 + i * 74, -404]], '#fffdf6', 7); }
    shine(960, -770, 56, '#ff4d3d'); kl([[860, -880], [1040, -820]], INK, 24); for (let i = 0; i < 4; i++) pg([[520 + i * 70, -700 - i * 76], [420 + i * 80, -900 - i * 66], [600 + i * 70, -790 - i * 70]], '#7dff9a', 9); } },
  tortoise: { name: 'Mecha-Tortoise', c: '#8affd6', mouth: [1330, 120], box: [-1300, -420, 2760, 1160], art: () => {
    for (const x of [-760, 560]) { pg([[x - 170, 300], [x + 190, 300], [x + 260, 640], [x - 220, 640]], '#4f8a4a', 14); for (const q of [-110, 10, 130]) pg([[x + q - 50, 646], [x + q, 560], [x + q + 50, 646]], '#fffdf6', 7); } pg([[-1000, 260], [-1260, 420], [-980, 400]], '#4f8a4a', 12);
    pg([[760, 220], [980, -60], [1260, -60], [1420, 90], [1400, 190], [1100, 230], [980, 380]], '#5dbb63', 14); pg([[1060, 200], [1390, 200], [1300, 290], [1080, 290]], '#4f8a4a', 11); shine(1200, 40, 48, '#ffb52b'); pg([[1010, -60], [1080, -220], [1140, -70]], '#ffe066', 9);
    kp('M-1080 320C-1060 -240 -520 -390 -80 -390C420 -390 900 -220 940 320Z', '#0f9a9f', 16); for (const [x, y, q] of [[-640, 60, 190], [-120, -110, 210], [420, 50, 190]]) { pg([0, 1, 2, 3, 4, 5].map(n => [x + cos(n * PI / 3) * q, y + sin(n * PI / 3) * q * .8]), '#a08d84', 12); pg([[x - 60, y + 40], [x, y - 90], [x + 60, y + 40]], '#5e4f4a', 8); glow(x, y - 60, 110, '#ff7a2bcc'); } kr(-1120, 280, 2100, 90, '#ffcf33', 44, 13); } },
  dragon: { name: 'Mecha-Dragon', c: '#c98bff', mouth: [1360, -420], box: [-1700, -1150, 3240, 1900], art: () => {
    const s = '#6a4bd6', d = '#2b2250'; pg([[-100, -80], [-500, -960], [-1300, -1100], [-1080, -760], [-1420, -560], [-960, -480], [-1040, -200], [-480, -60]], '#ff5fa2', 14); for (const p of [[-1300, -1100], [-1420, -560], [-1040, -200]]) kl([[-120, -90], p], d, 18);
    kl([[-1580, 420], [-1200, 560], [-760, 360], [-340, 160], [120, 200], [560, 100], [860, -260]], INK, 330); kl([[-1580, 420], [-1200, 560], [-760, 360], [-340, 160], [120, 200], [560, 100], [860, -260]], s, 300); kl([[-1500, 500], [-1180, 630], [-740, 430], [-320, 240], [120, 280], [600, 180], [900, -160]], '#ffd86b', 90); for (let i = 0; i < 11; i++) { const x = -1400 + i * 200, y = [400, 420, 330, 200, 90, 40, 60, 60, 0, -60, -240][i]; pg([[x - 60, y], [x - 10, y - 190], [x + 70, y - 10]], '#8ef0ff', 9); }
    pg([[-1560, 330], [-1690, 120], [-1480, 240], [-1360, 60], [-1370, 330]], '#8ef0ff', 11); for (const x of [-420, 300]) { pg([[x - 90, 240], [x + 90, 230], [x + 160, 520], [x + 20, 560]], s, 12); for (const q of [-10, 80, 170]) pg([[x + q, 520], [x + q + 70, 510], [x + q + 60, 640]], '#fffdf6', 7); }
    pg([[640, -160], [700, -560], [960, -760], [1240, -620], [1480, -480], [1440, -390], [1080, -380], [960, -120]], s, 15); pg([[980, -370], [1420, -370], [1320, -250], [1040, -230]], d, 12); for (let i = 0; i < 5; i++) pg([[1080 + i * 74, -400], [1110 + i * 74, -310], [1146 + i * 74, -400]], '#fffdf6', 7); shine(1040, -540, 54, '#8ef0ff'); for (const [a, l] of [[-2.4, 470], [-2.8, 420]]) at(860, -660, a, 1, () => pg([[0, -44], [l, 0], [0, 44]], '#ffd86b', 11)); } },
  phoenix: { name: 'Robo-Phoenix', c: '#ffd23f', mouth: [1130, -520], box: [-1650, -1250, 3000, 2050], art: () => {
    for (const [a, l, c] of [[2.7, 1500, '#ff5a1f'], [2.95, 1600, '#ff9a2b'], [3.2, 1500, '#ffd23f'], [3.45, 1300, '#ff9a2b']]) at(-200, 160, a, 1, () => kp(`M0 -90Q${l * .5} -170 ${l} 0Q${l * .5} 170 0 90Z`, c, 12)); for (const [a, l, c] of [[-2.5, 1330, '#ff5a1f'], [-2.2, 1360, '#ff9a2b'], [-1.9, 1260, '#ffd23f'], [-1.6, 1000, '#fff3a0']]) at(-60, -20, a, 1, () => { kp(`M0 -100Q${l * .6} -190 ${l} 20Q${l * .6} 120 0 110Z`, c, 12); kl([[60, 0], [l * .8, 0]], '#7a3410', 9); });
    pg([[-420, 0], [200, -160], [620, -260], [760, 60], [420, 380], [-200, 330]], '#ff9a2b', 15); pg([[180, -40], [620, -120], [560, 180], [240, 260]], '#ffffff', 11); shine(400, 70, 74, '#ff4d3d'); pg([[480, -180], [640, -640], [860, -760], [1040, -640], [1040, -480], [860, -400], [740, 0]], '#ffd23f', 15); pg([[1010, -640], [1330, -500], [1010, -450]], '#7a3410', 12); shine(890, -580, 46, '#ffffff'); for (const [a, l] of [[-1.9, 380], [-2.3, 440], [-2.7, 380]]) at(780, -700, a, 1, () => kp(`M0 -40Q${l * .6} -70 ${l} 0Q${l * .6} 60 0 40Z`, '#ff5a1f', 9)); for (const x of [-60, 240]) { kl([[x, 330], [x + 30, 560]], INK, 60); kl([[x, 330], [x + 30, 560]], '#7a3410', 40); for (const q of [-60, 20, 100]) pg([[x + q, 560], [x + q + 60, 560], [x + q + 50, 690]], '#fffdf6', 7); } } },
  centipede: { name: 'Rocket Centipede', c: '#ff9ae0', mouth: [1440, -240], box: [-1750, -700, 3400, 1560], art: () => {
    const p = [[-1500, 420], [-1160, 260], [-800, 320], [-440, 190], [-60, 230], [320, 130], [690, 60], [1030, -90]]; p.forEach(([x, y], i) => { for (const s of [-60, 60]) { kl([[x + s, y + 120], [x + s * 2.2, y + 330], [x + s * 1.3, y + 470]], INK, 48); kl([[x + s, y + 120], [x + s * 2.2, y + 330], [x + s * 1.3, y + 470]], '#ffb52b', 28); } }); kp('M-1680 420Q-1900 360 -1740 520Z', '#ff8a2b', 0); flamey(-1600, 500, 200, 260, '#ff8a2b', 3);
    p.forEach(([x, y], i) => { ke(x, y, 230, 190, i % 2 ? '#3f7bff' : '#e0307a', 15); ke(x, y - 40, 120, 74, '#ffffff55', 0); kr(x - 50, y - 270, 100, 110, '#dff2ff', 26, 11); ke(x, y + 20, 40, 40, '#ffb52b', 8); }); ke(1280, -230, 270, 240, '#1b1f5c', 16); shine(1360, -290, 70, '#ff9ae0'); shine(1200, -300, 46, '#ff9ae0'); pg([[1380, -110], [1610, -20], [1450, 60]], '#fffdf6', 10); pg([[1240, -70], [1400, 90], [1230, 110]], '#fffdf6', 10); for (const [x, y] of [[1500, -640], [1220, -680]]) { kl([[1300, -430], [x, y]], INK, 40); kl([[1300, -430], [x, y]], '#ffb52b', 20); ke(x, y, 40, 40, '#ff9ae0', 9); } } },
};
const beast = n => art('beast-' + n, BEAST[n].box, BEAST[n].art, .4, n === 'centipede' ? astral(1) : null);

/* ---------- big effects ---------- */
function sunburst(x, y, r, cols, turn = 0, n = 32) { for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + turn, w = PI / n * (.55 + (i * 7 % 5) * .09); K.beginPath(); K.moveTo(x, y); K.lineTo(x + cos(a - w) * r, y + sin(a - w) * r); K.lineTo(x + cos(a + w) * r, y + sin(a + w) * r); K.closePath(); K.fillStyle = cols[i % cols.length]; K.fill(); } }
function spiral(x, y, r, t, c, k = 1) { for (let n = 0; n < 3; n++) { K.beginPath(); for (let i = 0; i <= 70 * k; i++) { const a = i * .15 + n * 2.094 - t * 5, q = r * (.04 + i / 70); K.lineTo(x + cos(a) * q, y + sin(a) * q); } ink(r * .03, c); ink(r * .011, '#ffffff'); } }
function speedLines(x, y, r, c = '#ffffffcc', n = 40) { const s = Math.floor(clock * 14), q = seeded(s * 37 + 11); for (let i = 0; i < n; i++) { const a = q() * 6.3, d = r * (.42 + q() * .3), w = .006 + q() * .014; pg([[x + cos(a) * d, y + sin(a) * d], [x + cos(a - w) * r * 1.6, y + sin(a - w) * r * 1.6], [x + cos(a + w) * r * 1.6, y + sin(a + w) * r * 1.6]], c, 0); } }
function beam(x0, y0, x1, y1, w, c) { const j = 1 + sin(clock * 55) * .1; lit(() => { kl([[x0, y0], [x1, y1]], c + '55', w * 2.6 * j); kl([[x0, y0], [x1, y1]], c, w * 1.4 * j); }); kl([[x0, y0], [x1, y1]], '#ffffff', w * .7 * j); lit(() => { glo(x0, y0, w * 2.6, c); glo(x1, y1, w * 3.4, c); }); }
function giantDrill(x, y, a, len, wid, t, cols = ['#8fe9ff', '#ff9ad0']) { // a drill made of light, for the very last blow
  at(x, y, a, 1, () => { lit(() => glo(len * .4, 0, len * .75, cols[0], .6)); pg([[0, -wid], [len, 0], [0, wid]], '#1b1f5c', 0); K.save(); track([[0, -wid], [len, 0], [0, wid]]); K.clip(); for (let i = -2; i < 16; i++) { const p = (i + t * 5 % 2) * len / 13, q = wid * 1.1; pg([[p, -q], [p + len * .05, -q], [p + len * .14, q], [p + len * .09, q]], cols[Math.abs(i) % 2], 0); pg([[p + len * .015, -q], [p + len * .03, -q], [p + len * .12, q], [p + len * .105, q]], '#ffffff', 0); } K.restore(); pg([[0, -wid], [len, 0], [0, wid]], null, wid * .05, '#ffffff'); lit(() => glo(len, 0, wid * 1.3, '#ffffff', .9)); });
}
function starfield(par = .1) { // the sky between the stars: two layers that slide at different speeds
  for (const [n, q, p] of [['a', 1, par], ['b', 1.7, par * 2]]) { const s = cam.w * .62 * q, ox = ((-cam.x * p) % s + s) % s, oy = ((-cam.y * p) % s + s) % s; for (let x = cam.x - s + ox - s; x < cam.x + cam.w; x += s) for (let y = cam.y - s + oy - s; y < cam.y + cam.h; y += s) if (x + s > cam.x && y + s > cam.y) at(x, y, 0, s / 600, () => art('stars' + n, [0, 0, 600, 600], () => { const r = seeded(n === 'a' ? 71 : 913); for (let i = 0; i < 130; i++) { const z = r() < .1 ? 2.6 : r() * 1.4 + .4; ke(r() * 600, r() * 600, z, z, pick(['#ffffff', '#cfe3ff', '#ffe9c8', '#ffffff']), 0); } }, 1)); }
}
function nebula(key, cols, base) { at(cam.x - cam.w * .05, cam.y - cam.h * .05, 0, cam.w / 91, () => art('neb' + key, [0, 0, 100, 100], () => { K.fillStyle = base; K.fillRect(0, 0, 100, 100); const r = seeded(key.length * 77 + key.charCodeAt(0)); for (let i = 0; i < 26; i++) glow(r() * 100, r() * 100, 12 + r() * 30, cols[i % cols.length]); }, 3), cam.h / 91); }
