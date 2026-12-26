/* The bosses of the bigger sizes: how they look, what they do, how they arrive and how they are beaten.
   A boss is a list of parts. `open` parts can be hurt; when the last one breaks, the finish begins. Nobody is ever really hurt. */
const D_ = '#140f1c';
const limb_ = (p, w0, w1, col, hiCol) => { for (let k = 0; k < 2; k++) for (let i = 0; i < p.length - 1; i++) for (let j = 0; j <= 10; j++) { const t = j / 10, x = p[i][0] + (p[i + 1][0] - p[i][0]) * t, y = p[i][1] + (p[i + 1][1] - p[i][1]) * t, w = w0 + (w1 - w0) * (i + t) / (p.length - 1); ke(x, y, w + (k ? 0 : 9), w + (k ? 0 : 9), k ? col : D_, 0); if (k && hiCol && j % 5 === 0) { K.beginPath(); K.arc(x, y, w * .8, 3.5, 5.2); ink(7, hiCol); } } };
const rib_ = (y, w, c, th = 30) => { for (const [q, l] of [[D_, th + 12], [c, th]]) { K.beginPath(); K.moveTo(-w, y - 40); K.quadraticCurveTo(0, y + 60, w, y - 40); ink(l, q); } };
const star8 = (x, y, r, c = '#ffffff', turn = 0) => at(x, y, turn, r / 100, () => { K.beginPath(); for (let i = 0; i < 16; i++) { const a = i * PI / 8, q = i % 2 ? 14 : i % 4 ? 52 : 100; K.lineTo(cos(a) * q, sin(a) * q); } K.closePath(); K.fillStyle = c; K.fill(); });

/* what every boss shares. Two players hit twice as often, so bosses are tougher for two */
function makeBoss(o) {
  const B = { x: 0, p: id => B.parts.find(p => p.id === id), y: 0, k: 1, t: 0, act: null, cool: 2.2, hurt: 0, last: '', stage: 1, weak: 0, ...o }; for (const p of B.parts) p.max = p.hp *= two ? 2.2 : 1.5; B.max = B.parts.reduce((n, p) => n + p.hp, 0);
  B.hp = () => B.parts.reduce((n, p) => n + Math.max(0, p.hp), 0); B.left = id => { const p = B.parts.find(p => p.id === id); return p && !p.gone; };
  B.openParts = () => B.parts.filter(p => !p.gone && p.open?.(B) !== false);
  B.aim = () => { const l = B.openParts(), p = l.find(p => p.core) ?? l[0] ?? B.parts.find(p => !p.gone); return p ? p.at(B) : [B.x, B.y]; };
  B.hit = (x, y, r, pow) => {
    for (const p of B.openParts()) { const [px, py] = p.at(B); if (Math.hypot(px - x, py - y) > r + p.r * B.k) continue; const weak = p.core && B.weak > 0 ? 3 : 1; harm(B, p, pow * weak * (p.soft ?? 1)); if (weak > 1) for (let i = 0; i < 3; i++) air('star', x, y, { s: 4 }); return true; }
    if (!B.body?.(x, y, r)) return false; B.hurt = Math.max(B.hurt, .08); if (Math.random() < .25) { word('CLANG!', x, y - 100, 1); note(900, 400, .1, 'triangle', .05); } for (let i = 0; i < 2; i++) air('bit', x, y, { c: '#fff3a0', s: 3 }); return true;
  };
  return B;
}
function harm(B, p, v) {
  if (p.gone || S.scene) return; v = Math.min(v, p.hp); p.hp -= v; B.hurt = .18; p.hurt = .2; S.team = Math.min(100, S.team + v * .75); S.combo++; S.comboT = 1.4;
  if (p.hp > .01) return; p.hp = 0; p.gone = true; const [x, y] = p.at(B); slow = .5; shake = 1; bang(2, 1.4); boom(x, y, 420, 2); for (let i = 0; i < 16; i++) air('chunk', x + rand(-200, 200), y + rand(-200, 200), { c: p.c ?? '#8d93a3', s: rand(4, 8), vx: rand(-1600, 1600), vy: rand(-1900, -300) });
  if (B.parts.every(q => q.gone)) { S.foes = []; S.haz = []; B.act = null; playScene(B.finish()); return; } word(p.shout ?? 'CRACK!', x, y - 200, 2.4); tune([392, 523, 659]); B.onBreak?.(p); if (p.say) tell(p.say);
}
const newAct = (B, list) => { B.act = pick(list.length > 1 ? list.filter(a => a !== B.last) : list); B.last = B.act; B.t = 0; B.n = 0; }, endAct = (B, c) => { B.act = null; B.cool = c; };
const foeTo = (k, who, from, more = {}) => { const m = MEN[who]; S.foes.push({ k, who, x0: from[0], y0: from[1], x: from[0], y: from[1], x1: m.x, y1: chestY(m), t: 0, d: 2, arc: 500, r: 190, n: 1, spin: rand(-3, 3), a: 0, ...more }); };
const pillar = (x, w, warn = 1.1, more) => S.haz.push({ x, w, warn, dur: .55, t: 0, c: '#ffd23f', ...more });
const shaken = (B, n = 14) => B.hurt > 0 && !calm ? sin(clock * 90) * n : 0;

/* ================= CITY: BLORG REBORN ================= */
const BLO = {
  body: [[-660, -2060, 1320, 2100], () => {
    both(() => { for (let i = 0; i < 4; i++) pg([[170 + i * 50, -1480 + i * 70], [330 + i * 80, -2010 + i * 170], [300 + i * 60, -1430 + i * 80]], '#4a4258', 9, D_); });
    both(() => { pg([[60, -640], [270, -680], [350, -430], [190, -340]], '#4b2a80', 11, D_); pg([[190, -430], [350, -470], [280, -130], [180, -120]], '#2c2438', 11, D_); pg([[300, -470], [420, -600], [360, -380]], '#8d93a3', 8, D_); pg([[70, 4], [150, -150], [290, -150], [420, 4]], '#1e1828', 11, D_); for (const x of [110, 220, 330]) pg([[x - 30, 4], [x + 5, -76], [x + 50, 4]], '#cfd6e6', 7, D_); });
    pg([[-440, -1400], [-240, -1560], [240, -1560], [440, -1400], [320, -920], [180, -600], [-180, -600], [-320, -920]], '#231b30', 14, D_); glow(0, -1010, 420, '#ff7a2bee');
    both(() => { pg([[40, -1540], [240, -1570], [450, -1400], [390, -1190], [250, -1290], [70, -1330]], '#5b2f9c', 12, D_); hi([[230, -1530], [290, -1520], [410, -1400], [380, -1330]]); pg([[330, -1130], [400, -1180], [320, -900], [260, -800]], '#5b2f9c', 9, D_); for (let i = 0; i < 5; i++) ke(330 - i * 26, -860 + i * 50, 9, 9, '#cfd6e6', 4, D_); });
  }],
  ribs: [[-300, -1300, 600, 640], () => { for (let i = 0; i < 6; i++) rib_(-1200 + i * 86, 240 - Math.abs(i - 1.5) * 20, '#8d86a5', 34); kl([[0, -1210], [0, -740]], D_, 50); kl([[0, -1210], [0, -740]], '#6b6280', 32); }],
  claw: [[-420, -120, 560, 1120], () => { limb_([[0, 0], [-190, 250], [-110, 570]], 78, 62, '#3a3148', '#6b6280'); at(-110, 590, 0, 1, () => { for (const [a, l] of [[-.6, 300], [-.1, 370], [.45, 320]]) at(0, 0, a, 1, () => pg([[-46, 0], [46, 0], [10, l], [-30, l * .6]], '#cfd6e6', 10, D_)); ke(0, 0, 88, 78, '#5b2f9c', 11, D_); ke(0, 0, 34, 34, '#ff4d3d', 7, D_); }); }],
  drill: [[-160, -120, 500, 1180], () => { limb_([[0, 0], [200, 230], [150, 510]], 78, 62, '#3a3148', '#6b6280'); at(150, 540, .1, 1, () => { pg([[-120, 0], [120, 0], [0, 460]], '#cfd6e6', 12, D_); for (let i = 0; i < 4; i++) kl([[-104 + i * 26, 40 + i * 104], [92 - i * 26, 80 + i * 104]], '#ff7a2b', 18); kr(-134, -70, 268, 90, '#5b2f9c', 20, 11, D_); }); }],
  pad: [[300, -1880, 360, 700], () => { pg([[340, -1390], [430, -1590], [600, -1500], [620, -1270], [450, -1230]], '#5b2f9c', 12, D_); pg([[430, -1590], [560, -1840], [600, -1500]], '#cfd6e6', 10, D_); ke(500, -1390, 44, 44, '#ff7a2b', 8, D_); }],
  head: [[-300, -2280, 600, 860], () => { pg([[-170, -1590], [-220, -1770], [-140, -1920], [140, -1920], [220, -1770], [170, -1590], [90, -1540], [-90, -1540]], '#3a3148', 13, D_); pg([[-190, -1790], [0, -1730], [190, -1790], [150, -1650], [0, -1620], [-150, -1650]], D_, 0); glow(0, -1720, 260, '#ff2d2dcc'); both(() => pg([[46, -1712], [176, -1782], [140, -1680], [60, -1672]], '#ff4d3d', 5, D_)); ke(0, -1790, 40, 40, '#ff4d3d', 8, D_); ke(0, -1790, 12, 28, '#fff3a0', 0); pg([[-190, -1890], [-260, -2130], [-120, -2000], [-70, -2230], [0, -2030], [60, -2130], [110, -1990], [250, -2190], [190, -1890]], '#c79a1e', 12, D_); kl([[-70, -2190], [-40, -2060], [-70, -1960]], D_, 8); for (const x of [-120, 0, 120]) ke(x, -1935, 20, 20, x ? '#e0453a' : '#5fe0c8', 6, D_); }],
  jaw: [[-190, -1640, 380, 230], () => { pg([[-160, -1590], [160, -1590], [110, -1460], [0, -1430], [-110, -1460]], '#5b2f9c', 12, D_); for (let i = -3; i < 4; i++) pg([[i * 40 - 20, -1590], [i * 40 + 20, -1590], [i * 38, -1500]], '#e9e2d0', 6, D_); }],
};
const bloPic = n => art('blo-' + n, BLO[n][0], BLO[n][1], .75);
function drawBlorg(B, dark = 0) {
  const x = B.x + shaken(B, 18), br = sin(clock * 2) * 12, w = B.arm ?? [0, 0]; ke(B.x, B.y, 900 * B.k, 60, '#1a102466', 0);
  at(x, B.y - (B.up ?? 0), B.tilt ?? 0, B.k, () => {
    glo(0, -1050, 1100, '#ff5a2b', .5); bloPic('body'); const hot = 1 + sin(clock * 14) * .06; glo(0, -1010, 330 * hot, '#ffb52b'); ke(0, -1010, 120 * hot, 170 * hot, '#ffd23f', 0); ke(0, -1010, 62 * hot, 104 * hot, '#fff', 0); if (B.weak > 0) star8(0, -1010, 420, '#fff6c8', clock);
    if (B.left('ribs')) { if (B.p('ribs').hp < B.p('ribs').max * .5) K.translate(0, sin(clock * 40) * 3); bloPic('ribs'); }
    if (B.left('claw')) at(-450, -1370 + br, -w[0], 1, () => bloPic('claw')); else sparks(-450, -1370); if (B.left('drill')) at(450, -1370 + br, w[1], 1, () => bloPic('drill')); else sparks(450, -1370); both(() => bloPic('pad'));
    K.translate(0, br * .6 + (B.nod ?? 0)); if (B.left('jaw')) at(0, (B.mouth ?? 0) * 90, 0, 1, () => bloPic('jaw')); bloPic('head'); if (B.glow) lit(() => glo(0, -1720, 420 * B.glow, '#ff2d2d')); glo(0, -1720, 200, '#ff2d2d', .4 + sin(clock * 6) * .2);
  });
}
const sparks = (x, y) => { if (sin(clock * 23 + x) > .2) star8(x + sin(clock * 91) * 40, y + sin(clock * 73) * 40, 90, '#fff3a0', clock * 5); };
const blorg2 = () => {
  const spot = (x, y) => B => [B.x + x * B.k, B.y + y * B.k];
  const B = makeBoss({ name: 'BLORG REBORN', x: S.lair, y: 742, k: 2, body: (x, y, r) => Math.abs(x - B.x) < 620 * B.k + r && y > B.y - 2100 * B.k - r,
    parts: [
      { id: 'claw', hp: 120, r: 230, c: '#cfd6e6', at: B => [B.x - 600 * B.k, B.y - 900 * B.k], shout: 'NO MORE CLAW!', say: 'His claw is off! Get the drill!' },
      { id: 'drill', hp: 120, r: 230, c: '#cfd6e6', at: B => [B.x + 610 * B.k, B.y - 800 * B.k], shout: 'NO MORE DRILL!' },
      { id: 'jaw', hp: 110, r: 210, c: '#5b2f9c', open: B => !B.left('claw') && !B.left('drill'), at: spot(0, -1660), shout: 'MIND YOUR TEETH!', say: 'Now smash his ribs!' },
      { id: 'ribs', hp: 130, r: 260, c: '#8d86a5', open: B => !B.left('jaw'), at: spot(0, -1010), shout: 'THE FURNACE!', say: 'His fire heart is open. Hit it!' },
      { id: 'core', hp: 170, r: 230, core: true, open: B => !B.left('ribs'), at: spot(0, -1010), c: '#ffb52b' }],
    draw: () => drawBlorg(B),
    onBreak: () => { B.act = null; B.cool = 1.6; B.weak = B.left('ribs') ? 0 : 3; note(160, 50, 1, 'sawtooth', .2); },
    tick: dt => {
      const w = B.arm ??= [0, 0]; for (const i of [0, 1]) w[i] += ((B.act === ['claw', 'drill'][i] && B.t < .8 ? 2.3 : 0) - w[i]) * dt * 6; B.nod = B.mouth = 0;
      if (!B.act) { if ((B.cool -= dt) < 0) { const l = []; if (B.left('claw')) l.push('claw'); if (B.left('drill')) l.push('drill'); if (B.left('jaw')) l.push('laser'); if (!B.left('drill')) l.push('stomp'); if (!B.left('jaw')) l.push('embers'); newAct(B, l); if (B.act === 'laser') tell('Laser eyes! Move away from the red light!'); } return; }
      const t = B.t, e = [B.x, B.y - 1720 * B.k];
      if (B.act === 'claw') { if (t > .8 && !B.n) { B.n = 1; for (const i of [0, 1]) foeTo('house', i, [B.x - 700, B.y - 2600], { arc: 900, r: 230, d: 1.9 }); note(500, 120, .3, 'sawtooth', .08); } if (t > 1.2) endAct(B, 1.6); }
      else if (B.act === 'drill') { if (t > .8 && B.n < 5) { if (t > .8 + B.n * .16) { const s = B.n % 2 ? 1 : -1; pillar(MEN[B.n % 2].x + (B.n > 1 ? s * 620 : 0), 420, .9, { c: '#ff7a2b', up: true }); B.n++; shake = .4; } } else if (t > 2) endAct(B, 1.8); }
      else if (B.act === 'laser') { B.glow = Math.min(1.2, t); B.mouth = .6; if (t > .3 && !B.n) { B.n = 1; for (const m of MEN) pillar(m.x, 460, 1.3, { c: '#ff2d2d', from: e }); note(200, 1400, 1.4, 'sawtooth', .06); } if (t > 2.4) { B.glow = 0; endAct(B, 1.6); } }
      else if (B.act === 'stomp') { B.up = Math.max(0, sin(clamp(t / .8, 0, 1) * PI)) * 520; if (t > .8 && !B.n) { B.n = 1; shake = 1; bang(2, 1); word('STOMP!', B.x, 200, 3); for (const i of [0, 1]) foeTo('house', i, [B.x + (i ? 700 : -700), 500], { arc: 1100, r: 220, d: 1.7 }); } if (t > 1.3) endAct(B, 1.4); }
      else { B.mouth = 1; if (t > .4 + B.n * .3) { foeTo('ember', B.n % 2, [B.x, B.y - 1010 * B.k], { arc: rand(600, 1300), r: 170, d: 1.7 }); B.n++; note(160, 420, .2, 'sine', .12); } if (B.n > 5) endAct(B, 1.7); }
    },
    enter: () => ({ len: 5.6, cam: t => [B.x, null, 1], tick: (t, dt, now) => {
      if (now(.1)) { tell('Something is falling out of the sky...'); note(1800, 90, 2.2, 'sine', .16); } const k = clamp(t / 2.1, 0, 1); B.up = (1 - k * k) * 6500; B.tilt = (1 - k) * 2.5; if (t < 2.1) air('fire', B.x + rand(-300, 300), B.y - B.up - 1200, { s: 9 });
      if (now(2.1)) { B.tilt = 0; shake = 1.2; bang(2.4, 2); flashNow(); for (const b of builds) if (!b.st && Math.abs(b.x - B.x) < 1700) collapse(b, b.x < B.x ? -1 : 1); for (let i = 0; i < 26; i++) air('dust', B.x + rand(-1500, 1500), 730, { s: 10 }); word('KRA-THOOOM!', B.x, -900, 3); } if (now(3)) { note(170, 40, 1.6, 'sawtooth', .3); word('REMEMBER ME?', B.x, -2600, 2.6); shake = .8; }
    }, draw: t => { see(clamp(t < 2.1 ? t : 3.4 - t, 0, 1) * .55, () => fillView('#12061e')); if (t > 3) named('BLORG REBORN', 'he is back, and he is angry', t - 3); }, end: () => { B.up = B.tilt = 0; } }),
    finish: () => ({ len: 7, mash: 'TAP! TAP! TAP!', cam: () => [B.x, null, 1], tick: (t, dt, now) => {
      B.weak = 1; if (t < 3) { shake = .3; for (const m of MEN) m.reach = [B.x, B.y - 1010 * B.k]; if (Math.random() < .5) boom(B.x + rand(-600, 600), B.y - rand(500, 2600), 220); }
      if (now(3)) { flashNow(1.4); slow = .9; bang(2.4, 2.4); B.gone = true; shatter('blo-wreck', drawBlorgFlat, 0, -1100, 1250, B.x, B.y - 1100 * B.k, B.k, 12); boom(B.x, B.y - 1500, 800, 2); word('KA-BLOOOOM!', B.x, -1500, 3.4); for (const m of MEN) m.reach = null; } if (now(4.4)) { tell('His crown landed on a lamp post. The city cheers!'); tune([523, 659, 784, 1047]); }
      if (t > 3.4 && Math.random() < .7) air('conf', rand(cam.x, cam.x + cam.w), cam.y - 30, { c: pick(CARC), s: cam.w / 900, vy: rand(200, 500) });
    }, draw: t => { if (t < 3) for (const m of MEN) beam(m.x + m.dir * 300, chestY(m), B.x, B.y - 1010 * B.k, 60 + S.mash * 6 + t * 22, [M1, Y1][m.i]); }, end: () => nextSize() }) });
  return B;
};
const M1 = '#ffd23f', Y1 = '#ff4d3d';
const drawBlorgFlat = B => { bloPic('body'); bloPic('head'); both(() => bloPic('pad')); };

/* ================= EARTH: ATLAS, THE EARTH AWAKE ================= */
const RK = { a: '#9b958a', b: '#c4bdac', d: '#6b6660', x: '#2b2624', l: '#ff7a2b', g: '#4f9a4a', w: '#2f8fc0' };
const lava = (p, w = 22) => { kl(p, RK.x, w + 16); kl(p, RK.l, w); kl(p, '#fff0a8', w * .35); };
const ATL = {
  shell: [[-1500, -420, 3000, 1900], () => { // the lower half of the cracked globe he stands in
    K.save(); K.beginPath(); K.moveTo(-1500, -120); [[-1290, 60], [-1090, -70], [-860, 110], [-620, -20], [-380, 130], [-120, 40], [150, 150], [420, 10], [640, 130], [880, -30], [1100, 90], [1290, -60], [1500, 40]].forEach(p => K.lineTo(...p)); K.lineTo(1500, 1500); K.lineTo(-1500, 1500); K.closePath(); K.clip(); at(0, 100, 0, 2.55, () => paintOrb('earth')); K.restore();
    lava([[-1260, 50], [-1090, -70], [-860, 110], [-620, -20], [-380, 130], [-120, 40], [150, 150], [420, 10], [640, 130], [880, -30], [1100, 90], [1260, -40]], 44); lava([[-620, 0], [-540, 330], [-700, 620], [-560, 900]], 26); lava([[420, 30], [330, 380], [520, 640]], 26); lava([[-120, 60], [-60, 420]], 22);
  }],
  torso: [[-1050, -1760, 2100, 1960], () => {
    pg([[-330, 140], [-420, -200], [-560, -620], [-900, -900], [-960, -1300], [-760, -1560], [-300, -1640], [300, -1640], [760, -1560], [960, -1300], [900, -900], [560, -620], [420, -200], [330, 140]], RK.a, 18, RK.x); sh([[500, -1600], [760, -1560], [960, -1300], [900, -900], [560, -620], [420, -200], [330, 140], [120, 140], [380, -560], [640, -940]]);
    both(() => { pg([[560, -640], [900, -900], [880, -1060], [520, -860]], RK.d, 13, RK.x); for (let i = 0; i < 3; i++) pg([[30, -640 + i * 220], [250 - i * 20, -680 + i * 220], [300 - i * 24, -520 + i * 220], [240 - i * 20, -450 + i * 220], [30, -440 + i * 220]], i % 2 ? RK.a : RK.b, 13, RK.x); pg([[330, -640], [480, -680], [440, -420], [330, -300]], RK.d, 12, RK.x); });
    lava([[0, -700], [0, 100]], 20); lava([[-270, -430], [-120, -440], [0, -420], [130, -445], [280, -425]], 16); lava([[-250, -215], [0, -205], [250, -220]], 16); both(() => lava([[520, -780], [640, -640], [430, -560], [470, -300]], 18));
    ke(0, -1080, 330, 330, '#2b0f0a', 18, RK.x); glow(0, -1080, 330, '#ff7a2bff'); for (let i = 0; i < 9; i++) at(0, -1080, i * .698, 1, () => pg([[230, -30], [330, 0], [230, 30]], RK.d, 9, RK.x));
  }],
  pec: [[-20, -1540, 860, 860], () => { // the right half; the left one is its mirror
    pg([[14, -1480], [420, -1500], [760, -1360], [790, -1060], [560, -820], [240, -760], [14, -830]], RK.b, 17, RK.x); sh([[700, -1390], [760, -1360], [790, -1060], [560, -820], [240, -760], [200, -800], [560, -960]]); hi([[60, -1440], [400, -1456], [600, -1390], [120, -1350]]);
    at(400, -1110, .2, .62, () => { kp(LAND_[2], RK.g, 14, '#2f5f34'); }); at(330, -1150, 0, .6, () => kp(LAND_[0], RK.g, 14, '#2f5f34')); pg([[430, -900], [560, -960], [640, -880], [540, -826]], RK.w, 9, RK.x); lava([[14, -1140], [150, -1110], [260, -1190], [330, -1120]], 16); lava([[620, -1330], [560, -1200], [690, -1120]], 14);
  }],
  mount: [[-420, -560, 900, 800], () => { // shoulders are mountains
    pg([[-330, 120], [-280, -120], [-90, -430], [40, -260], [180, -520], [330, -200], [430, 90], [250, 200], [-200, 200]], RK.d, 16, RK.x); pg([[-160, -310], [-90, -430], [10, -290], [-50, -250], [-90, -290]], '#fffdf6', 10, RK.x); pg([[100, -380], [180, -520], [260, -350], [200, -300], [160, -350]], '#fffdf6', 10, RK.x); pg([[-300, 60], [-120, -40], [60, 40], [240, -50], [400, 60], [250, 180], [-200, 180]], RK.g, 12, RK.x); for (const x of [-220, -110, 10, 120, 230, 320]) { pg([[x - 40, 60], [x, -60], [x + 40, 60]], '#2f7f4a', 8, RK.x); }
  }],
  up: [[-150, -230, 940, 460], () => { pg([[-90, -150], [160, -215], [420, -190], [640, -110], [640, 110], [420, 190], [160, 215], [-90, 150]], RK.a, 17, RK.x); sh([[-90, 60], [420, 90], [640, 40], [640, 110], [420, 190], [160, 215], [-90, 150]]); pg([[120, -170], [400, -150], [470, -30], [160, -10]], RK.b, 12, RK.x); lava([[60, -190], [90, -40], [30, 60], [80, 190]], 16); lava([[470, -170], [510, 0], [470, 170]], 16); pg([[180, 60], [330, 40], [380, 130], [220, 150]], RK.g, 9, RK.x); ke(640, 0, 130, 130, RK.d, 15, RK.x); }],
  low: [[-140, -270, 900, 540], () => { pg([[-90, -130], [90, -235], [380, -220], [620, -140], [620, 140], [380, 220], [90, 235], [-90, 130]], RK.b, 17, RK.x); sh([[-90, 60], [380, 110], [620, 50], [620, 140], [380, 220], [90, 235], [-90, 130]]); for (const x of [110, 260, 400]) lava([[x, -215], [x + 34, -70], [x - 10, 50], [x + 20, 205]], 14); pg([[500, -190], [610, -170], [610, 170], [500, 190]], RK.w, 13, RK.x); for (const y of [-110, -20, 70]) kl([[520, y], [592, y + 18]], '#bfe9ff', 13); pg([[60, -250], [160, -262], [330, -240], [300, -150], [120, -150]], RK.g, 10, RK.x); }],
  fist: [[-160, -300, 640, 600], () => { pg([[-90, -170], [60, -250], [330, -240], [430, -130], [440, 110], [340, 230], [60, 250], [-90, 170]], RK.b, 18, RK.x); sh([[-90, 60], [440, 60], [440, 110], [340, 230], [60, 250], [-90, 170]]); for (const y of [-130, -14, 104]) { kl([[230, y], [425, y + 6]], RK.x, 22); } for (const y of [-185, -70, 46, 160]) pg([[330, y - 40], [430, y - 34], [440, y + 30], [340, y + 40]], RK.a, 10, RK.x); pg([[-20, 60], [190, 30], [260, 110], [200, 200], [10, 200]], RK.a, 14, RK.x); lava([[60, -230], [120, -110], [70, -20], [130, 30]], 15); }],
  head: [[-520, -1340, 1040, 1480], () => { // a moai face
    pg([[-230, 90], [230, 90], [260, -120], [-260, -120]], RK.d, 16, RK.x);
    both(() => { pg([[270, -760], [390, -730], [410, -300], [350, -170], [280, -220]], RK.a, 15, RK.x); kl([[330, -680], [345, -330]], RK.x, 13); });
    pg([[-270, -990], [270, -990], [330, -760], [310, -400], [280, -130], [190, -10], [-190, -10], [-280, -130], [-310, -400], [-330, -760]], RK.b, 19, RK.x); sh([[170, -980], [270, -990], [330, -760], [310, -400], [280, -130], [190, -10], [60, -10], [210, -300]]); hi([[-240, -960], [-120, -960], [-180, -790], [-290, -770]]);
    both(() => { pg([[60, -690], [280, -730], [300, -560], [220, -510], [80, -540]], RK.x, 0); glow(180, -610, 150, '#ff7a2bff'); pg([[110, -620], [240, -660], [230, -580], [130, -572]], '#ffd23f', 7, RK.x); pg([[20, -760], [330, -800], [340, -690], [250, -690], [60, -660]], RK.a, 15, RK.x); pg([[190, -430], [300, -470], [280, -210], [210, -250]], RK.a, 11, RK.x); });
    pg([[-64, -730], [64, -730], [84, -400], [130, -290], [90, -240], [-90, -240], [-130, -290], [-84, -400]], RK.b, 16, RK.x); sh([[30, -730], [64, -730], [84, -400], [130, -290], [90, -240], [20, -240], [50, -400]]); both(() => ke(56, -262, 26, 14, RK.x, 0));
    pg([[-180, -170], [0, -196], [180, -170], [170, -130], [0, -150], [-170, -130]], RK.d, 11, RK.x); pg([[-160, -120], [0, -138], [160, -120], [130, -70], [-130, -70]], RK.a, 11, RK.x); lava([[-250, -880], [-150, -800], [-190, -720]], 14); lava([[230, -460], [160, -370], [220, -310]], 13); pg([[-330, -770], [-250, -800], [-230, -700], [-310, -640]], RK.g, 9, RK.x);
    pg([[-330, -980], [-250, -1190], [-110, -1290], [110, -1290], [250, -1190], [330, -980]], '#8a4a3a', 17, RK.x); sh([[110, -1290], [250, -1190], [330, -980], [150, -980]]); ke(0, -1285, 120, 34, '#ff7a2b', 13, RK.x); ke(0, -1285, 64, 15, '#fff0a8', 0); lava([[-60, -1270], [-90, -1170], [-40, -1090], [-70, -1000]], 20); lava([[70, -1270], [100, -1150]], 16);
  }],
};
const atlPic = n => art('atl-' + n, ATL[n][0], ATL[n][1], .5);
const JOINT = [[720, -1340, 1], [740, -1090, .95], [600, -760, .86]], RESTS = [[1120, -2180], [1720, -1090], [1330, -190]];
function drawAtlas(B) {
  const br = sin(clock * 1.6) * 14, open = B.chest ?? 0, fist = B.fist ??= {}; const hands = [];
  at(B.x + shaken(B, 20), B.y, 0, B.k, () => {
    glo(0, 100, 1900, '#ff7a2b', .35); at(0, 0, 0, 1, () => { ke(0, 130, 1220, 260, '#7a1d0a', 0); glo(0, 60, 1300, '#ff7a2b', .9); });
    K.translate(0, br + (B.sink ?? 0)); const arm = (side, n) => { const [jx, jy, q] = JOINT[n], id = side * (n + 1), f = fist[id], rest = [RESTS[n][0] + sin(clock * 1.3 + n * 2) * 40, RESTS[n][1] + cos(clock * 1.5 + n + side) * 60]; let h = rest; if (B.pose) h = B.pose(side, n, rest); if (f) h = [(f.x - B.x) / B.k * side, (f.y - B.y) / B.k - br]; const s = [jx, jy], d = Math.hypot(h[0] - s[0], h[1] - s[1]), l = Math.max(620 * q, d / 1.94), e = bend(s, h, l, l, n === 2 ? -1 : 1);
      K.save(); K.scale(side, 1); at(s[0], s[1], Math.atan2(e[1] - s[1], e[0] - s[0]), l / 640, () => atlPic('up'), q); const a = Math.atan2(h[1] - e[1], h[0] - e[0]); at(e[0], e[1], a, l / 620, () => atlPic('low'), q); at(h[0], h[1], a, q * 1.1, () => { atlPic('fist'); if (f) lit(() => glo(170, 0, 420, f.back ? '#ffffff' : '#ff4d1f', .7 + sin(clock * 24) * .3)); }); K.restore(); };
    for (const s of [-1, 1]) { if (!fist[s]) arm(s, 0); if (!fist[s * 2]) arm(s, 1); }
    atlPic('torso'); const hot = 1 + sin(clock * 9) * .08; glo(0, -1080, 420 * hot, '#ffb52b'); ke(0, -1080, 150 * hot, 150 * hot, '#ffd23f', 0); ke(0, -1080, 84 * hot, 84 * hot, '#fff', 0); if (B.weak > 0) star8(0, -1080, 520, '#fff6c8', clock);
    both(() => at(open * 330, open * 60, open * .3, 1, () => atlPic('pec'))); at(0, -1500 + (B.nod ?? 0), sin(clock * 1.1) * .02, 1, () => { atlPic('head'); glo(-180, -610, 190, '#ffb52b', .7 + sin(clock * 5) * .3); glo(180, -610, 190, '#ffb52b', .7 + sin(clock * 5) * .3); });
    for (const s of [-1, 1]) { at(s * 800, -1480, 0, s, () => atlPic('mount'), 1); if (!fist[s * 3]) arm(s, 2); for (const n of [0, 1, 2]) if (fist[s * (n + 1)]) arm(s, n); }
    K.translate(0, -br - (B.sink ?? 0)); atlPic('shell'); for (let i = 0; i < 7; i++) { const a = clock * .25 + i * .9, x = cos(a) * 1500; see(.85, () => { ke(x, 60 + sin(a) * 120, 230, 44, '#fff', 0); ke(x + 40, 26 + sin(a) * 120, 130, 60, '#fff', 0); }); }
  });
}
const atlas = () => {
  const B = makeBoss({ name: 'ATLAS, THE EARTH AWAKE', x: 0, y: V.hh * .42, k: V.bk, parry: 0, chest: 0, body: (x, y, r) => Math.abs(x - B.x) < 900 * B.k + r && y > B.y - 2700 * B.k,
    parts: [{ id: 'heart', hp: 620, r: 340, core: true, soft: 1, c: '#ff7a2b', at: B => [B.x, B.y - 1080 * B.k] }],
    draw: () => drawAtlas(B), aim: null,
    tick: dt => {
      const hp = B.hp() / B.max; B.stage = hp > .66 ? 1 : hp > .33 ? 2 : 3; B.parts[0].soft = B.weak > 0 ? 1 : .3; B.chest += ((B.weak > 0 ? 1 : 0) - B.chest) * dt * 6; B.fist = {}; for (const f of S.foes) if (f.k === 'fist') B.fist[f.arm] = f;
      if (B.weak > 0) return; if (!B.act) { if ((B.cool -= dt) < 0) { newAct(B, B.stage === 1 ? ['punch', 'punch2'] : B.stage === 2 ? ['punch2', 'erupt', 'rocks'] : ['punch3', 'erupt', 'rocks']); if (!B.told) { B.told = true; tell('Hit his glowing fists before they land!'); } } return; }
      const t = B.t, blow = (who, n) => { const side = who ? 1 : -1, [jx, jy] = RESTS[n], from = [B.x + side * jx * B.k, B.y + jy * B.k]; foeTo('fist', who, from, { arm: side * (n + 1), arc: 200, r: 330, d: B.stage === 3 ? 1.35 : 1.7, n: 2, wind: .6, spin: 0 }); note(90, 260, .7, 'sawtooth', .1); };
      if (B.act.startsWith('punch')) { const n = B.act === 'punch' ? 1 : B.act === 'punch2' ? 2 : 4; if (B.n < n && t > B.n * .75) { blow(B.act === 'punch' ? +(Math.random() < .5) : B.n % 2, B.n % 3); B.n++; } if (B.n >= n && !S.foes.some(f => f.k === 'fist')) endAct(B, .8); }
      else if (B.act === 'erupt') { B.nod = -40 * sin(Math.min(1, t) * PI); if (!B.n) { tell('His hat is a volcano!'); B.n = 1; shake = .7; } if (t > .6 + (B.n - 1) * .22 && B.n < 9) { foeTo('lava', B.n % 2, [B.x, B.y - 2790 * B.k], { arc: rand(700, 1500), r: 190, d: 2 }); B.n++; } if (B.n >= 9) endAct(B, 1.5); }
      else { if (B.n < 6 && t > .3 + B.n * .3) { foeTo('rock', B.n % 2, [B.x + (B.n % 2 ? 1 : -1) * 1500 * B.k, B.y + 500], { arc: 900, r: 220, d: 1.8 }); B.n++; } if (B.n >= 6) endAct(B, 1.3); }
    },
    onParry: () => { if (++B.parry < 3) { tell(['One!', 'Two! One more!'][B.parry - 1]); return; } B.parry = 0; B.weak = 5; S.foes = S.foes.filter(f => f.k !== 'fist'); B.act = null; B.cool = 1; tell('His chest is open! HIT THE HEART!'); word('CRAAACK!', B.x, B.y - 1100 * B.k, 3); slow = .4; shake = 1; bang(2, 1.4); },
    enter: () => ({ len: 9, tick: (t, dt, now) => {
      if (now(.1)) { tell('Did the Earth just... blink?'); note(50, 38, 3, 'sawtooth', .25); } if (t < 4.4) shake = Math.max(shake, .15 + t * .1); if (now(2.6)) { word('RRRRUMBLE', 0, -V.hh * .55, 2.2); bang(1.4, 1.6); } if (now(4.4)) { flashNow(1.2); bang(2.4, 2.4); shake = 1.3; for (let i = 0; i < 30; i++) air('chunk', rand(-900, 900), rand(-300, 700), { c: pick([RK.a, RK.b, RK.g, RK.w]), s: rand(5, 11), vx: rand(-2600, 2600), vy: rand(-2600, -300) }); } if (now(6.1)) { note(120, 36, 2, 'sawtooth', .3); shake = 1; word('WHO WOKE ME UP?', 0, -V.hh * .5, 2.4); }
      B.sink = t < 4.4 ? 2600 : 2600 * Math.pow(1 - clamp((t - 4.4) / 1.5, 0, 1), 3); B.pose = (s, n, r) => { const k = clamp((t - 5) / 1.2 - n * .16, 0, 1), q = k * k * (3 - 2 * k); return [500 + (r[0] - 500) * q, -500 + (r[1] + 500) * q]; };
    }, hideBoss: t => t < 4.4, draw: t => { const r = V.earth; if (t < 4.4) { orb('earth', shaken({ hurt: t > 1 ? 1 : 0 }, t * 9), 0, r, 0); cracks(0, 0, r, Math.min(4, Math.floor(t * 1.3))); if (t > 1.6) for (const s of [-1, 1]) { const o = clamp((t - 1.6) * 1.5, 0, 1); at(s * r * .34, -r * .16, 0, r / 500, () => { ke(0, 0, 84, 50 * o, RK.x, 8); if (o > .5) { glo(0, 0, 120, '#ff7a2b'); ke(sin(t * 5) * 24, 0, 28, 28 * o, '#ffd23f', 0); } }); } } if (t > 6.6) named('ATLAS', 'the Earth is awake', t - 6.6); }, end: () => { B.sink = 0; B.pose = null; } }),
    finish: () => { let moon = 0; return { len: 12.5, mash: 'PUSH THE MOON BACK!', tick: (t, dt, now) => {
      const mashy = t > 2.6 && t < 6.2; if (now(.1)) { tell('He is picking up the MOON!'); B.weak = 0; note(60, 200, 2.4, 'sawtooth', .2); } B.pose = t < 6.4 ? (s, n, r) => n < 2 ? [n ? 640 : 420, -2950 + n * 120 + sin(t * 30) * 8] : r : null; shake = Math.max(shake, t < 6.4 ? .25 : 0); if (mashy) { moon = Math.min(1, moon + dt * .12 + S.mashNew * .045); for (const m of MEN) m.reach = [B.x + m.side * 420 * B.k, B.y - 3000 * B.k]; if (Math.random() < .5) air('star', B.x + rand(-600, 600), B.y - 3100 * B.k, { s: 5 }); }
      if (now(6.4)) { for (const m of MEN) m.reach = null; flashNow(1.3); slow = .8; bang(2.4, 2.4); shake = 1.4; word('BONNNNNK!', 0, -V.hh * .45, 3.6); B.gone = true; for (let i = 0; i < 26; i++) air('chunk', rand(-500, 500), rand(-900, 0), { c: pick([RK.a, RK.b, RK.g]), s: rand(4, 9), vx: rand(-2300, 2300), vy: rand(-2100, 0) }); } if (now(8)) { tell('He curled up again. Shhh. The Earth is asleep.'); tune([392, 330, 294, 262]); } if (now(9.6)) tune([523, 659, 784, 1047]);
    }, draw: t => { const mx = B.x, top = B.y - 3420 * B.k; if (t < 6.4) { const rise = clamp(t / 1.6, 0, 1); orb('moon', mx, top - (1 - rise) * 2400 - moon * 500, 620 * B.k, sin(t * 30) * .01); if (t > 2.6) { for (const m of MEN) beam(m.x, chestY(m), mx + m.side * 420 * B.k, top + 300 * B.k - moon * 400, 50 + moon * 110, [M1, Y1][m.i]); lit(() => glo(mx, top, 900 * B.k, '#ffffff', moon * .8)); } }
      else { const k = clamp((t - 6.4) / 1.4, 0, 1), r = V.earth; at(0, 0, (1 - k) * 5, .3 + k * .7, () => { orb('earth', 0, 0, r); const q = r / 500; at(0, 0, 0, q, () => { kl([[-190, -70], [-150, -46], [-110, -70]], INK, 15); kl([[60, -70], [100, -46], [140, -70]], INK, 15); kl([[-60, 60], [-20, 78], [20, 60]], INK, 13); at(210, -250, .5, 1, () => { kr(-110, -34, 220, 68, '#f2c9a0', 30, 10); kr(-34, -34, 68, 68, '#ffe3c4', 6, 6); }); }); }); orb('moon', mx + Math.min(1, t - 6.4) * V.hw * .55, -V.hh * .4 - sin(Math.min(1, t - 6.4) * PI) * 500, 330, t); if (t > 8) for (let i = 0; i < 3; i++) { const z = (t * .5 + i / 3) % 1; see(1 - z, () => kt('Z', r * (.75 + z * .5), -r * (.6 + z * .8), 180 + z * 240, '#fffdf6', 26)); } } }, end: () => nextSize() }; } });
  B.aim = () => { const f = S.foes.find(f => f.k === 'fist' && !f.back && f.t > (f.wind ?? 0)); return f && B.weak <= 0 ? [f.x, f.y] : B.parts[0].at(B); };
  return B;
};

/* ================= PLANET SIZE: THE SUN ITSELF ================= */
const sunBoss = () => {
  const B = makeBoss({ name: 'THE SUN', x: 0, y: -V.hh * .08, k: V.bk, body: () => false,
    parts: [{ id: 'sun', hp: 300, r: 966, core: true, c: '#ffb52b', at: B => [B.x, B.y] }],
    draw: () => drawSun(B.x + shaken(B, 16), B.y, 1050 * B.k, 1 - B.hp() / B.max),
    tick: dt => { if (!B.act) { if ((B.cool -= dt) < 0) newAct(B, ['flares', 'wind']); return; } if (B.act === 'flares') { if (B.n < 6 && B.t > B.n * .28) { foeTo('flare', B.n % 2, [B.x + (B.n % 2 ? 1 : -1) * 1050 * B.k * .7, B.y - 1050 * B.k * .6], { arc: rand(400, 1200), r: 190, d: 1.8 }); B.n++; note(300, 90, .3, 'sawtooth', .05); } if (B.n >= 6) endAct(B, 1.5); } else { if (!B.n) { B.n = 1; tell('Sun fire! Slide out of the light!'); for (const m of MEN) pillar(m.x, 560, 1.2, { c: '#ff9a2b' }); } if (B.t > 2) endAct(B, 1.6); } },
    enter: () => ({ len: 4.2, tick: (t, dt, now) => { if (now(.1)) { tell('Only one thing left to smash.'); note(80, 160, 2.6, 'sawtooth', .16); } if (now(1.8)) { shake = 1; bang(1.6, 1.6); flashNow(); } }, hideBoss: () => true, draw: t => { const k = clamp(t / 1.8, 0, 1), q = k * k * (3 - 2 * k); drawSun(B.x, B.y, 260 + (1050 * B.k - 260) * q, 0); if (t > 1.9) named('THE SUN', 'crack it open', t - 1.9); }, end: () => {} }),
    finish: () => ({ len: 7.4, full: true, tick: (t, dt, now) => { if (now(.1)) { note(1200, 40, 2, 'sine', .2); shake = 1.2; } if (now(2.2)) tell('Oh. It went dark.'); if (now(4.6)) { flashNow(1.5); bang(2.4, 2.6); shake = 1.4; note(60, 1600, 1.6, 'sawtooth', .16); } },
      draw: t => { // it falls in on itself, everything goes quiet, and then it bursts straight into the boys
        fillView('#020108'); starfield(.05); if (t < 2) { const k = t / 2; speedLines(0, B.y, V.hw * 1.6, '#ffb52b66'); drawSun(B.x + sin(t * 80) * 14, B.y, 1050 * B.k * (1 - k * k * .97), 1); } else if (t < 4.6) { const q = 14 + sin(t * 9) * 5; glo(0, B.y, 120, '#ffffff', .8); ke(0, B.y, q, q, '#fff', 0); } else { const k = (t - 4.6) / 2.8; lit(() => { sunburst(0, B.y, V.hw * 3, ['#ff9a2b88', '#ffd23f77', '#ffffff66'], t * .4); glo(0, B.y, V.hw * (.4 + k * 2.4), '#ffd23f'); }); K.beginPath(); K.arc(0, B.y, V.hw * k * 2.2, 0, 7); ink(160 * (1 - k) + 10, '#ffffff'); }
        const f = S.n; for (const m of MEN) drawMech({ i: m.i, f, x: m.x * (t > 4.6 ? 1 - (t - 4.6) * .2 : 1), y: V.hh * .2 + 900 * m.k, k: m.k, dir: m.dir, look: t < 2 ? 'ouch' : t < 4.6 ? 'happy' : 'yell', white: t > 4.6 ? (t - 4.6) / 2 : 0 }); if (t > 5.2) banner('SWALLOW THE SUNLIGHT!', .16, .07); }, end: () => nextSize() }) });
  return B;
};
function drawSun(x, y, r, broken) { if (film()) return filmSun(x, y, r, broken); lit(() => { glo(x, y, r * 2.5, '#ff9a2b', .9); for (let i = 0; i < 12; i++) at(x, y, i * PI / 6 + clock * .15, r / 500, () => { see(.5, () => kp(`M430 -90Q760 ${sin(clock * 3 + i) * 60} 900 0Q760 ${60 + sin(clock * 2 + i) * 60} 430 90Z`, '#ff7a1f', 0)); }); }); orb('sun', x, y, r, clock * .06); cracks(x, y, r, Math.min(4, Math.ceil(broken * 4)), '#ffffff'); if (broken > .6) star8(x, y, r * (.5 + broken * .5), '#ffffffcc', clock * .5); }

/* ================= STAR SIZE: SOLARIEL, HEART OF THE SUN ================= */
const GD = '#8a5a14', gold = (x0, y0, x1, y1, l = ['#fffdf2', '#ffe9a8', '#ffb52b']) => { const q = K.createLinearGradient(x0, y0, x1, y1); l.forEach((c, i) => q.addColorStop(i / (l.length - 1), c)); return q; };
const SOL = {
  wing: [[-140, -560, 2260, 1360], () => { // points right; six of these
    for (let i = 8; i >= 0; i--) { const x = 180 + i * 175, a = .95 - i * .1, l = 620 + i * 66; at(x, 10 - i * 20, a, 1, () => { glow(l * .7, 0, 190, '#ff9a2b88'); pg([[-20, -60], [l * .55, -88], [l, 0], [l * .55, 60], [-20, 56]], gold(0, 0, l, 0, ['#ffffff', '#fff6d8', '#ffd23f', '#ff7a1f']), 10, GD); kl([[30, 0], [l * .8, 0]], '#ffb52b', 13); kl([[40, -34], [l * .5, -52]], '#ffffff', 11); }); }
    pg([[-60, -90], [500, -190], [1200, -330], [1780, -500], [1980, -520], [1880, -380], [1240, -160], [560, 20], [-60, 90]], gold(0, -300, 0, 90, ['#ffffff', '#ffe9a8', '#d99a2a']), 13, GD); for (const [x, y, q] of [[90, -20, 70], [560, -96, 58], [1080, -210, 48], [1560, -350, 38]]) { ke(x, y, q, q, '#fffdf2', 11, GD); ke(x, y, q * .5, q * .5, '#ff9a2b', 7, GD); } kl([[180, -60], [500, -120], [1010, -230]], '#ffffff', 14);
  }],
  halo: [[-1040, -1040, 2080, 2080], () => { ke(0, 0, 800, 800, null, 74, GD); ke(0, 0, 800, 800, null, 54, '#ffd86b'); ke(0, 0, 812, 812, null, 16, '#fffdf2'); for (let i = 0; i < 24; i++) at(0, 0, i * PI / 12, 1, () => { pg(i % 3 ? [[836, -20], [900, 0], [836, 20]] : [[830, -44], [1020, 0], [830, 44]], i % 3 ? '#ffb52b' : '#fffdf2', 8, GD); if (i % 2) kr(680, -14, 80, 28, '#fff0b8', 10, 7, GD); }); }],
  halo2: [[-640, -640, 1280, 1280], () => { ke(0, 0, 520, 520, null, 40, GD); ke(0, 0, 520, 520, null, 24, '#fffdf2'); for (let i = 0; i < 12; i++) at(0, 0, i * PI / 6, 1, () => { ke(520, 0, 36, 36, i % 2 ? '#ff9a2b' : '#ffd86b', 9, GD); kl([[440, 0], [360, 0]], '#ffd86b', 15); }); }],
  body: [[-900, -900, 1800, 2500], () => {
    for (let i = 0; i < 9; i++) { const n = i - 4, l = 1330 - Math.abs(n) * 150; at(n * 56, 430, -n * .13, 1, () => pg([[-70, 0], [70, 0], [54, l * .5], [0, l], [-54, l * .5]], gold(0, 0, 0, l, ['#ffffff', '#ffe9a8', '#ffb52b', '#ff5a1f']), 11, GD)); }
    pg([[-170, 60], [170, 60], [230, 500], [120, 640], [0, 700], [-120, 640], [-230, 500]], gold(-200, 0, 200, 0, ['#ffd86b', '#fffdf2', '#ffd86b']), 13, GD); for (const y of [150, 240, 330]) { kl([[-150, y], [0, y + 34], [150, y]], GD, 15); kl([[-150, y], [0, y + 34], [150, y]], '#ffb52b', 7); }
    both(() => { // long mechanical arms, held open
      pg([[330, -250], [470, -230], [640, 60], [600, 130], [520, 110], [360, -90]], '#fffdf2', 12, GD); ke(620, 110, 66, 66, '#ffd86b', 11, GD); ke(620, 110, 26, 26, '#ff9a2b', 6, GD); pg([[570, 120], [670, 90], [830, -190], [790, -250], [730, -220]], '#fff0c8', 12, GD); kl([[640, 60], [760, -170]], '#ffb52b', 12); for (const [a, l] of [[-2.1, 180], [-1.75, 220], [-1.4, 210], [-1, 160]]) at(800, -250, a, 1, () => pg([[0, -20], [l, 0], [0, 20]], '#fffdf2', 9, GD)); ke(800, -250, 48, 48, '#ffd86b', 10, GD);
      pg([[60, -330], [350, -420], [520, -300], [460, -120], [330, -20], [60, 120]], gold(0, -400, 0, 100), 14, GD); pg([[330, -420], [640, -560], [560, -360], [470, -230]], '#ffd86b', 12, GD); pg([[350, -350], [450, -290], [400, -170], [300, -140]], '#ffffff', 9, GD); for (const y of [-250, -190, -130]) kl([[120, y], [250, y - 26]], '#d99a2a', 9);
    });
    ke(0, -100, 190, 190, '#fff6d8', 15, GD); ke(0, -100, 150, 150, '#ff9a2b', 9, GD); glow(0, -100, 150, '#ffffff'); pg([[-80, -300], [80, -300], [100, -440], [-100, -440]], '#ffd86b', 12, GD); for (const y of [-340, -390]) kl([[-84, y], [84, y]], GD, 9);
  }],
  head: [[-420, -760, 840, 800], () => { // a mask with no mouth
    for (const [a, l] of [[-.85, 420], [-.45, 540], [0, 640], [.45, 540], [.85, 420]]) at(0, -260, a, 1, () => pg([[-44, 0], [0, -l * .95], [44, 0]], gold(0, 0, 0, -l, ['#ffb52b', '#fff0b8', '#ffffff']), 11, GD));
    pg([[-190, -300], [-150, -430], [0, -500], [150, -430], [190, -300], [150, -90], [0, 30], [-150, -90]], gold(-190, 0, 190, 0, ['#ffffff', '#fffdf2', '#ffe0a0']), 14, GD); pg([[-20, -490], [20, -490], [12, -150], [0, 20], [-12, -150]], '#ffd23f', 8, GD); both(() => { kp('M44 -236Q100 -276 156 -246Q110 -190 56 -204Z', '#7a3410', 9, GD); kl([[70, -170], [96, -60]], '#ff9a2b', 13); kl([[130, -170], [120, -110]], '#ffd23f', 9); pg([[176, -330], [270, -420], [250, -240], [180, -190]], '#ffd86b', 11, GD); }); ke(0, -380, 34, 34, '#ff5a1f', 9, GD); ke(0, -380, 12, 12, '#fff', 0);
  }],
};
const solPic = n => art('sol-' + n, SOL[n][0], SOL[n][1], .5);
const WING = [[-1, -.78], [1, -.78], [-1, -.12], [1, -.12], [-1, .5], [1, .5]];
const lightShafts = (x, y, a = .5) => lit(() => { for (let i = 0; i < 9; i++) { const q = i * .7 + clock * .05, w = .05 + (i % 3) * .03; K.beginPath(); K.moveTo(x, y); K.lineTo(x + cos(q - w) * V.hw * 3, y + sin(q - w) * V.hw * 3); K.lineTo(x + cos(q + w) * V.hw * 3, y + sin(q + w) * V.hw * 3); K.closePath(); K.fillStyle = `rgba(255,214,120,${(.09 + (i % 2) * .05) * a})`; K.fill(); } });
function drawSolariel(B, o = {}) {
  const spread = o.spread ?? 1, fl = sin(clock * 1.7) * .06; lightShafts(B.x, B.y, 2); lit(() => glo(B.x, B.y, 2300 * B.k, '#ffd23f', .8));
  at(B.x + shaken(B, 14), B.y + sin(clock * 1.2) * 40, 0, B.k, () => {
    if (B.left('halo')) { at(0, -560, clock * .22, (o.halo ?? 1) * 1.05, () => solPic('halo')); at(0, -560, -clock * .5, o.halo ?? 1, () => solPic('halo2')); }
    WING.forEach(([s, a], i) => { const p = B.parts[i]; if (p.gone) { sparks(s * 230, -120 + i * 40); return; } K.save(); K.scale(s, 1); at(210, -140 + (i >> 1) * 90, (1 - spread) * 1.2 + (a + fl * (1 + (i >> 1)) - (B.flap ?? 0) * .25) * spread, .4 + spread * .6, () => { solPic('wing'); if (p.hurt > 0) lit(() => glo(900, 0, 900, '#ffffff', .6)); }); if (B.openParts().includes(p)) lit(() => at(210, -140 + (i >> 1) * 90, a, 1, () => glo(1000, 0, 420, '#ff5a1f', .4 + sin(clock * 8) * .3))); K.restore(); });
    solPic('body'); const hot = 1 + sin(clock * 11) * .07; lit(() => glo(0, -100, 420 * hot, '#ffd23f')); star8(0, -100, (B.weak > 0 ? 560 : 300) * hot, '#ffffff', clock * .6); star8(0, -100, 200 * hot, '#fff3a0', -clock);
    at(0, -440, sin(clock * .9) * .03, 1, () => { solPic('head'); for (const s of [-1, 1]) glo(s * 100, -230, B.rage ? 150 : 90, B.rage ? '#ff3d1f' : '#ff9a2b', .8 + sin(clock * 4) * .2); });
  });
}
const solariel = () => {
  const wingAt = i => B => { const [s, a] = WING[i], [ox, oy] = [210, -140 + (i >> 1) * 90]; return [B.x + s * (ox + cos(a) * 1050) * B.k, B.y + (oy + sin(a) * 1050) * B.k]; };
  const pair = i => B => [0, 1, 2].findIndex(n => B.left('w' + n * 2) || B.left('w' + (n * 2 + 1))) === i >> 1;
  const B = makeBoss({ name: 'SOLARIEL, HEART OF THE SUN', x: 0, y: -V.hh * .02, k: V.bk * .92, body: (x, y, r) => Math.hypot(x - B.x, y - B.y) < 620 * B.k + r,
    parts: [...[0, 1, 2, 3, 4, 5].map(i => ({ id: 'w' + i, hp: 62, r: 460, c: '#ffe9a8', open: pair(i), at: wingAt(i), shout: ['SNIP!', 'CLIP!', 'SNAP!', 'TWANG!', 'CRACK!', 'SHING!'][i] })), { id: 'halo', hp: 100, r: 620, c: '#ffd86b', open: B => pair(4)(B) === false && ![0, 1, 2, 3, 4, 5].some(i => B.left('w' + i)), at: B => [B.x, B.y - 560 * B.k], shout: 'HALO DOWN!', say: 'Now the heart! Hit the star in the middle!' }, { id: 'core', hp: 170, r: 280, core: true, c: '#ffffff', open: B => !B.left('halo'), at: B => [B.x, B.y - 100 * B.k] }],
    draw: () => drawSolariel(B), onBreak: p => { B.act = null; B.cool = 1.2; const n = [0, 1, 2, 3, 4, 5].filter(i => B.left('w' + i)).length; if (n === 4 || n === 2) { tell(n === 4 ? 'Two wings gone! Get the next ones!' : 'Last pair of wings!'); B.stage++; } if (!n) { B.rage = true; B.weak = 3; } },
    tick: dt => {
      B.flap = Math.max(0, (B.flap ?? 0) - dt * 2); if (!B.act) { if ((B.cool -= dt) < 0) { newAct(B, B.rage ? ['light', 'feathers', 'rain'] : B.stage > 1 ? ['light', 'feathers', 'rain'] : ['light', 'feathers']); if (!B.told) { B.told = true; tell('Slide out of the light before it burns!'); } } return; }
      const t = B.t; if (B.act === 'light') { if (B.n < 1 + B.stage && t > B.n * .55) { for (const m of MEN) pillar(m.x, 520, 1.05, { c: '#ffe066' }); B.n++; note(700, 1400, .8, 'sine', .06); } if (B.n > B.stage && t > B.n * .55 + 1.4) { B.weak = 2.4; endAct(B, 1.3); } }
      else if (B.act === 'feathers') { if (!B.n) B.flap = 1; if (B.n < 4 + B.stage * 2 && t > .4 + B.n * .17) { foeTo('feather', B.n % 2, [B.x + (B.n % 2 ? 1 : -1) * rand(400, 1500) * B.k, B.y - rand(100, 1100) * B.k], { arc: rand(-200, 300), r: 170, d: 1.35, spin: 0 }); B.n++; note(1500, 700, .12, 'triangle', .06); } if (B.n >= 4 + B.stage * 2) endAct(B, 1.6); }
      else { if (!B.n) tell('Sun rain!'); if (B.n < 7 && t > B.n * .25) { pillar(rand(-.85, .85) * V.hw, 300, 1, { c: '#ff9a2b' }); B.n++; } if (B.n >= 7 && t > 3) { B.weak = 2.4; endAct(B, 1.2); } }
    },
    enter: () => ({ len: 8.4, tick: (t, dt, now) => { if (now(.1)) { tell('There is someone inside the Sun.'); note(523, 523, 3, 'sine', .1); note(784, 784, 3, 'sine', .07); } if (now(2.4)) { tune([523, 659, 784, 1047, 1319]); flashNow(); } for (const [i, k] of [2.8, 3.4, 4].entries()) if (now(k)) { shake = .7; bang(1.5, 1); word(['SHING!', 'SHING!', 'SHIIING!'][i], (i - 1) * V.hw * .5, -V.hh * .5, 2); note(900 + i * 300, 1800, .4, 'triangle', .1); } if (now(5.6)) note(196, 98, 2, 'sawtooth', .12); }, hideBoss: () => true,
      draw: t => { see(1 - clamp((t - 2.4) * 2, 0, 1), () => fillView('#1a0a02')); if (t < 2.6) { const k = t / 2.6; lightShafts(0, B.y, k * 3); lit(() => glo(0, B.y, 300 + k * 1600, '#ffd23f')); star8(0, B.y, 160 + k * 700, '#ffffff', t); ke(0, B.y, 40 + k * 130, 70 + k * 330, '#fff', 0); } else drawSolariel(B, { spread: clamp((t - 2.7) / 1.6, .04, 1), halo: clamp((t - 4.2) * 1.6, 0, 1) }); if (t > 5.4) named('SOLARIEL', 'heart of the Sun', t - 5.4, '#ffe066'); }, end: () => {} }),
    finish: () => { let push = 0; return { len: 11.5, mash: 'PUSH! TAP AS FAST AS YOU CAN!', full: true, tick: (t, dt, now) => { // two beams meet and the boys push hers back
      if (now(.1)) { tell('She is charging a SUPERNOVA!'); note(80, 900, 2, 'sawtooth', .14); } if (now(1.8)) { flashNow(1.2); bang(2.4, 2); } if (t > 1.8 && t < 7) { push = clamp(push + dt * .1 + S.mashNew * .04, 0, 1); shake = .4 + push * .3; if (t > 6.6 && push < 1) push = 1; } if (now(7)) { flashNow(1.6); slow = .9; bang(2.4, 2.6); shake = 1.5; B.gone = true; word('SUPERNOVAAAA!', 0, -V.hh * .3, 3.6); } if (now(8.6)) { tell('They popped the heart back in. The Sun is shining again!'); tune([523, 659, 784, 1047, 1319]); } if (t > 8.4 && Math.random() < .6) air('star', rand(-V.hw, V.hw), rand(-V.hh, V.hh), { s: 6 }); },
      draw: t => { S.def.sky(); const top = -V.hh * .5, bot = V.hh * .5, y = bot - 700 * V.mk + (top + 700 * B.k - bot + 700 * V.mk) * (.42 + push * .5); if (t < 7) { const ox = B.x, oy = B.y; B.y = top - 100; B.k *= .8; drawSolariel(B); B.k /= .8; B.x = ox; B.y = oy; if (t > 1.8) { beam(0, top + 200, 0, y, 260 * (1.2 - push * .6), '#ffb52b'); for (const m of MEN) beam(m.side * 700 * V.mk, bot - 500 * V.mk, 0, y, 130 + push * 170, [M1, Y1][m.i]); lit(() => { glo(0, y, 1500, '#ffffff'); }); star8(0, y, 900 + sin(t * 40) * 120, '#ffffff', t * 3); speedLines(0, y, V.hw * 1.5, '#ffffff99'); } }
        else { const k = clamp((t - 7) / 1.4, 0, 1); lit(() => glo(0, 0, V.hw * (2.2 - k), '#ffd23f', 1 - k * .5)); drawSun(0, -V.hh * .1, 900 * V.bk * k, 0); if (t > 8.4) at(0, -V.hh * .1, 0, 900 * V.bk / 500, () => { both(() => { kl([[90, -60], [130, -92], [170, -60]], '#7a3410', 18); }); K.beginPath(); K.arc(0, 40, 120, .3, PI - .3); ink(18, '#7a3410'); }); }
        for (const m of MEN) drawMech({ i: m.i, f: S.n, x: m.side * 1050 * V.mk, y: bot + 700 * V.mk, k: V.mk * 1.05, dir: m.dir, look: t < 7 ? 'yell' : 'happy', hands: t < 7 ? [[430, -1500], [560, -1350]] : null }); }, end: () => nextSize() }; } });
  return B;
};

/* ================= SOLAR SYSTEM SIZE: CATACLYSM, THE BROKEN SKY ================= */
const VI = '#b48aff';
const CAT = {
  cloak: [[-1900, -1500, 3800, 3300], () => { // night sky worn as a cloak
    const d = 'M0 -1250C-500 -1300 -900 -1050 -1150 -700C-1500 -300 -1750 300 -1820 1200L-1500 820L-1330 1500L-1020 950L-800 1680L-480 1020L-240 1720L0 1080L240 1720L480 1020L800 1680L1020 950L1330 1500L1500 820L1820 1200C1750 300 1500 -300 1150 -700C900 -1050 500 -1300 0 -1250Z'; kp(d, '#0a0620', 22, VI); K.save(); K.clip(pathOf(d)); for (const [x, y, r, c] of [[-700, 100, 700, '#7a3dffaa'], [650, -200, 640, '#e0307a99'], [100, 900, 700, '#2f6fffaa'], [-1100, 800, 500, '#e0307a77'], [1200, 700, 560, '#5fe0ff66'], [0, -700, 520, '#ffb52b55']]) glow(x, y, r, c); const r = seeded(4242); for (let i = 0; i < 420; i++) { const s = r() < .08 ? 9 : 2 + r() * 3; ke(-1800 + r() * 3600, -1250 + r() * 2900, s, s, pick(['#ffffff', '#ffe9a8', '#cfe3ff', '#ffc8ec']), 0); } for (const [x, y] of [[-900, 300], [820, 500], [300, 1100]]) for (let n = 0; n < 60; n++) { const a = n * .22, q = n * 4; ke(x + cos(a) * q, y + sin(a) * q * .5, 6, 6, '#ffffffbb', 0); } K.restore();
  }],
  chest: [[-760, -700, 1520, 1500], () => { // what is left of the stars they broke
    const p = [[-620, -420], [-260, -610], [260, -610], [620, -420], [640, 60], [420, 440], [180, 700], [-180, 700], [-420, 440], [-640, 60]]; K.save(); track(p); K.clip(); at(0, 0, 0, 1.55, () => paintOrb('sun')); K.fillStyle = '#2a0f5a77'; K.fillRect(-800, -800, 1600, 1600); K.restore(); pg(p, null, 20, D_); for (const [a, b] of [[[-620, -420], [-250, -140]], [[620, -420], [250, -140]], [[-640, 60], [-280, 40]], [[640, 60], [280, 40]], [[-420, 440], [-160, 240]], [[420, 440], [160, 240]], [[0, 700], [0, 290]], [[0, -610], [0, -290]]]) { const m = [(a[0] + b[0]) / 2 + 40, (a[1] + b[1]) / 2 - 40]; kl([a, m, b], D_, 42); kl([a, m, b], VI, 20); kl([a, m, b], '#fff', 7); }
    both(() => { for (let i = 0; i < 4; i++) at(560 - i * 60, -300 + i * 230, .3 + i * .1, .24 - i * .02, () => paintOrb('rock')); }); ke(0, 0, 300, 300, '#05020c', 20, VI);
  }],
  head: [[-620, -1160, 1240, 1240], () => { // half a moon, half night
    for (const [a, l, c] of [[-1.15, 560, '#8fe9ff'], [-.75, 760, VI], [-.32, 900, '#ffffff'], [.1, 1000, VI], [.5, 860, '#ff9ad0'], [.95, 640, '#ffb52b']]) at(0, -330, a, 1, () => { pg([[-70, 0], [-16, -l * .7], [10, -l], [40, -l * .6], [76, 0]], c, 14, D_); pg([[-10, 0], [6, -l * .8], [30, 0]], '#ffffff88', 0); });
    const skull = [[-300, -330], [-250, -560], [0, -650], [250, -560], [300, -330], [240, -120], [130, 40], [0, 90], [-130, 40], [-240, -120]]; pg(skull, '#0a0620', 18, VI); K.save(); track(skull); K.clip(); K.beginPath(); K.rect(-400, -700, 420, 900); K.clip(); at(-60, -270, 0, .84, () => paintOrb('moon')); K.restore(); kl([[20, -650], [-30, -480], [40, -330], [-20, -160], [20, 90]], D_, 34); kl([[20, -650], [-30, -480], [40, -330], [-20, -160], [20, 90]], VI, 15); kl([[20, -650], [-30, -480], [40, -330], [-20, -160], [20, 90]], '#fff', 5);
    both(s => { pg([[60, -330], [250, -430], [220, -290], [100, -250]], D_, 0); glow(160, -330, 130, s < 0 ? '#ff5fd0ff' : '#8fe9ffff'); pg([[90, -322], [232, -400], [204, -302], [116, -278]], '#ffffff', 0); }); kl([[-170, -90], [-120, -50], [-80, -96], [-30, -40], [20, -92], [70, -38], [120, -90], [170, -60]], D_, 34); kl([[-170, -90], [-120, -50], [-80, -96], [-30, -40], [20, -92], [70, -38], [120, -90], [170, -60]], '#fff', 14);
  }],
  claw: [[-120, -330, 760, 660], () => { for (const [a, l] of [[-.62, 470], [-.2, 580], [.22, 560], [.64, 440]]) at(60, 0, a, 1, () => { pg([[60, -66], [l * .7, -44], [l, 20], [l * .6, 50], [60, 60]], '#8fe9ff', 13, D_); pg([[80, -30], [l * .7, -24], [l * .9, 10], [80, 6]], '#ffffffaa', 0); }); }],
};
const catPic = n => art('cat-' + n, CAT[n][0], CAT[n][1], .5);
function blackHole(x, y, r, t = clock) { lit(() => glo(x, y, r * 2.4, '#7a3dff', .9)); ke(x, y, r, r, '#05020c', 0); const disc = f => { K.save(); K.translate(x, y); K.rotate(-.25); for (const [q, w, c] of [[1.75, .34, '#ff7a1f'], [1.5, .22, '#ffd23f'], [1.32, .1, '#ffffff']]) { K.beginPath(); K.ellipse(0, 0, r * q, r * q * .26, 0, f ? 0 : PI, f ? PI : PI * 2); ink(r * w, c + 'cc'); } K.restore(); }; disc(false); K.beginPath(); K.arc(x, y, r, 0, 7); K.fillStyle = '#05020c'; K.fill(); ink(r * .07, '#ffe9a8'); disc(true); for (let i = 0; i < 6; i++) { const a = t * 2.4 + i * 1.05, q = r * (2.1 - (t * .6 + i * .2) % 1.1); ke(x + cos(a) * q, y + sin(a) * q * .5, r * .05, r * .05, '#fff', 0); } }
const CATP = { jup: [-900, -560, 430, 'jupiter'], nep: [910, -540, 400, 'neptune'], mars: [-1560, 420, 270, 'mars'], ven: [1560, 380, 270, 'venus'] };
function drawCataclysm(B, o = {}) {
  const k = o.k ?? 1, away = (n, x, y) => { if (k >= 1) return [x, y]; const q = clamp((k * 1.7 - n * .1) , 0, 1), e = 1 - Math.pow(1 - q, 3), a = n * 2.4 + clock * .4; return [x * e + cos(a) * 4200 * (1 - e), y * e + sin(a) * 3000 * (1 - e)]; };
  at(B.x + shaken(B, 18), B.y + sin(clock) * 30, 0, B.k, () => {
    lit(() => glo(0, 0, 2400, '#7a3dff', .5 * k)); see(clamp(k * 2 - 1, 0, 1), () => at(0, 0, sin(clock * .7) * .012, 1 + sin(clock * 1.1) * .015, () => catPic('cloak')));
    if (B.left('ring')) { const [x, y] = away(9, 0, -820); K.save(); K.translate(x, y); K.rotate(-.22 + sin(clock * .5) * .06); for (const [q, w, c] of [[1040, 100, D_], [1040, 78, '#e3bd74'], [1068, 20, '#fff3cf'], [990, 14, '#b5863c']]) for (let i = 0; i < 7; i++) { K.beginPath(); K.ellipse(0, 0, q, q * .82, 0, i * .8976 + clock * .15, i * .8976 + .74 + clock * .15); ink(w, c); } K.restore(); }
    const [ax, ay] = B.reach ?? [0, 0], joint = {}; for (const [id, i] of [['jup', 2], ['nep', 3], ['mars', 4], ['ven', 5]]) { const [x, y] = CATP[id], hand = i > 3, w = sin(clock * 1.4 + i * 2) * 50; joint[id] = away(i, x + (hand ? (i === 4 ? -1 : 1) * ax : 0), y + w + (hand ? ay : 0)); }
    see(clamp(k * 2 - 1, 0, 1), () => { for (const [a, b] of [['jup', 'mars'], ['nep', 'ven']]) for (let i = 0; i < 6; i++) { const q = (i + .5) / 6, [x0, y0] = joint[a], [x1, y1] = joint[b], s = a === 'jup' ? -1 : 1; orb('rock', x0 + (x1 - x0) * q + s * sin(q * PI) * 190, y0 + (y1 - y0) * q, 120 - i * 6, clock * (i % 2 ? .6 : -.5)); } for (const l of [[joint.mars, joint.jup, [0, -500], joint.nep, joint.ven], [joint.jup, [0, 640], joint.nep], [[0, -500], [0, -1100]]]) { kl(l, '#8fe9ff44', 26); kl(l, '#ffffffcc', 7); for (const p of l) star8(...p, 90, '#fff', clock); } });
    for (const [id, i] of [['jup', 2], ['nep', 3], ['mars', 4], ['ven', 5]]) { const [x, y] = joint[id], [, , r, kind] = CATP[id]; if (!B.left(id)) { sparks(x, y); continue; } if (i > 3) at(x, y, i === 4 ? 2.1 : 1.05, 1, () => catPic('claw')); orb(kind, x, y, r, clock * .2); cracks(x, y, r, 2 + (B.p(id).hp < B.p(id).max * .6 ? 2 : 0), VI); if (B.p(id).hurt > 0) lit(() => glo(x, y, r * 1.6, '#ffffff', .7)); }
    const [cx, cy] = away(0, 0, 0); at(cx, cy, 0, 1, () => { catPic('chest'); blackHole(0, 0, (B.weak > 0 ? 300 : 230) * (1 + sin(clock * 5) * .03)); if (B.weak > 0) star8(0, 0, 640, '#ffffffbb', clock); });
    const [hx, hy] = away(1, 0, -760); at(hx, hy, sin(clock * .8) * .04, 1, () => { if (B.left('mask')) catPic('head'); else { at(0, -300, 0, 1, () => { lit(() => glo(0, 0, 420, '#ff5fd0')); star8(0, 0, 420, '#ffffff', clock * 2); }); } for (const s of [-1, 1]) glo(s * 160, -340, 170, s < 0 ? '#ff5fd0' : '#8fe9ff', .7 + sin(clock * 6) * .3); });
  });
}
const cataclysm = () => {
  const spot = id => B => [B.x + CATP[id][0] * B.k, B.y + CATP[id][1] * B.k], order = ['mars', 'ven', 'jup', 'nep', 'ring', 'mask'], first = B => order.find(id => B.left(id));
  const P_ = (id, hp, r, at, more) => ({ id, hp, r, at, soft: .55, c: VI, open: B => first(B) === id, ...more });
  const B = makeBoss({ name: 'CATACLYSM, THE BROKEN SKY', x: 0, y: V.hh * .06, k: V.bk * .86, body: (x, y, r) => Math.abs(x - B.x) < 900 * B.k + r && Math.abs(y - B.y) < 1300 * B.k + r,
    parts: [P_('mars', 80, 320, spot('mars'), { shout: 'GOODBYE HAND!' }), P_('ven', 80, 320, spot('ven'), { shout: 'NO MORE HANDS!', say: 'Now his shoulders!' }), P_('jup', 95, 460, spot('jup'), { shout: 'JUPITER IS FREE!' }), P_('nep', 95, 440, spot('nep'), { shout: 'NEPTUNE IS FREE!' }), P_('ring', 90, 640, B => [B.x, B.y - 1250 * B.k], { shout: 'RING OUT!', say: 'Knock his face off!' }), P_('mask', 100, 420, B => [B.x, B.y - 1080 * B.k], { shout: 'WHAT A FACE!', say: 'His heart is a black hole. Fill it up!' }), { id: 'core', hp: 190, r: 330, core: true, c: '#ffd23f', open: B => !first(B), at: B => [B.x, B.y] }],
    draw: () => drawCataclysm(B), onBreak: () => { B.act = null; B.cool = 1.4; B.stage = 1 + Math.floor(order.filter(id => !B.left(id)).length / 2); B.weak = first(B) ? 0 : 4; },
    onReturn: f => { const p = B.p(first(B) ?? 'core'); word(pick(['HOME RUN!', 'RETURN TO SENDER!', 'ACE!']), f.x, f.y - 200, 2.4); boom(f.x, f.y, 420, 2); harm(B, p, first(B) ? 62 : 46); },
    tick: dt => {
      B.reach = B.act === 'serve' && B.t < .7 ? [-300 * sin(B.t / .7 * PI), -900 * sin(B.t / .7 * PI)] : [0, 0]; if (!B.act) { if ((B.cool -= dt) < 0) { newAct(B, B.stage === 1 ? ['serve', 'serve2'] : ['serve', 'pull', 'shards', 'serve2']); if (!B.told) { B.told = true; tell('Planet tennis! Hit the planets back at him!'); } } return; }
      const t = B.t, serve = who => { foeTo('planet', who, [B.x + (who ? 1 : -1) * 1100 * B.k, B.y - 500 * B.k], { kind: pick(['mercury', 'uranus', 'red', 'blue', 'moon', 'mars']), r: 330, d: Math.max(1.25, 2 - B.stage * .2), arc: 500, n: 2, rally: Math.min(2, B.stage - 1) }); note(180, 520, .4, 'sawtooth', .1); };
      if (B.act === 'serve') { if (t > .5 && !B.n) { B.n = 1; serve(+(Math.random() < .5)); } if (t > 1.2 && !S.foes.some(f => f.k === 'planet')) endAct(B, .8); }
      else if (B.act === 'serve2') { if (B.n < 2 && t > .4 + B.n * .7) serve(B.n++); if (B.n > 1 && !S.foes.some(f => f.k === 'planet')) endAct(B, .9); }
      else if (B.act === 'pull') { if (!B.n) { B.n = 1; tell('The black hole is pulling! Hold on and move away!'); note(300, 50, 2.4, 'sawtooth', .12); } S.pull = t < 2.4 ? 1 : 0; shake = .25; if (t > 2.4) { S.pull = 0; B.weak = 3; endAct(B, 2.4); } }
      else { if (B.n < 7 && t > .2 + B.n * .2) { foeTo('shard', B.n % 2, [B.x + rand(-900, 900) * B.k, B.y - 900 * B.k], { arc: rand(200, 900), r: 170, d: 1.5 }); B.n++; } if (B.n >= 7) endAct(B, 1.4); }
    },
    enter: () => ({ len: 10.5, tick: (t, dt, now) => { if (now(.1)) { tell('The broken pieces are moving...'); note(60, 45, 3, 'sawtooth', .2); } if (t > 1 && t < 5.6) { shake = .15 + t * .06; if (Math.random() < .25) { bang(.8, .4); note(rand(100, 300), 60, .3, 'sawtooth', .05); } } if (now(5.8)) { flashNow(1.3); bang(2.4, 2.6); shake = 1.4; word('GRRROOOAAAR!', 0, -V.hh * .55, 3); note(110, 30, 2.4, 'sawtooth', .3); } if (now(7.6)) tell('He is made of everything you smashed!'); }, hideBoss: () => true, draw: t => { see(.5, () => fillView('#05020c')); drawCataclysm(B, { k: clamp((t - .6) / 5, 0, 1) }); if (t < 5.8) speedLines(0, B.y, V.hw * 1.7, '#b48aff55', 24); if (t > 6.6) named('CATACLYSM', 'the broken sky', t - 6.6, '#d9b8ff'); }, end: () => {} }),
    finish: () => ({ len: 13, full: true, mash: 'BIGGER! TAP TO GROW THE DRILL!', tick: (t, dt, now) => {
      if (now(.1)) { tell('Together! Make the biggest drill EVER!'); note(80, 1200, 4.4, 'sawtooth', .12); } if (t < 5) { shake = .2 + t * .08; if (Math.random() < .6) air('star', rand(-V.hw, V.hw), rand(-V.hh, V.hh), { s: 5, life: .5 }); } if (now(5)) { flashNow(1.2); tell('PIERCE THE SKY!'); bang(2.4, 2); note(200, 2400, 1.6, 'sawtooth', .16); } if (now(6.6)) { flashNow(1.6); slow = 1; bang(2.4, 2.8); shake = 1.6; B.gone = true; word('GIGA! DRILL! BOOOOM!', 0, -V.hh * .2, 3); } if (now(9)) { tell('All the planets rolled back home.'); tune([523, 523, 659, 784, 1047, 1319]); } },
      draw: t => { S.def.sky(); const size = Math.min(1, .25 + t * .09 + S.mash * .012), go = clamp((t - 5) / 1.6, 0, 1), len = V.hw * 1.75 * size, wid = len * .17, x0 = -V.hw * .95 + go * go * V.hw * 2.6, y0 = V.hh * .42 - go * go * V.hh * .7;
        if (t < 6.6) { const ox = B.x, oy = B.y, kk = B.k; B.x = V.hw * .42; B.y = -V.hh * .2; B.k = kk * .8; drawCataclysm(B); B.x = ox; B.y = oy; B.k = kk; speedLines(V.hw * .3, -V.hh * .1, V.hw * 1.7, '#ffffff88', 50); lit(() => glo(x0, y0, V.hw, '#8fe9ff', .8)); giantDrill(x0, y0, -.42, len, wid, t); for (const m of MEN) drawMech({ i: m.i, f: S.n, x: x0 - 250 + m.side * 420 * V.mk, y: y0 + 900 * V.mk, k: V.mk * .8, dir: 1, tilt: .2, look: 'yell', hands: [[430, -1400], [600, -1250]] }); }
        else { const k = clamp((t - 6.6) / 2.2, 0, 1), l = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'], y = -V.hh * .12; lit(() => glo(0, y, V.hw * (2.6 - k * 1.7), '#ffffff', 1 - k * .6)); for (let i = 0; i < 8; i++) { K.beginPath(); K.ellipse(0, y, V.hw * (.2 + i * .1), V.hw * (.2 + i * .1) * .42, 0, 0, 7); ink(9, `rgba(190,220,255,${k * .5})`); } drawSun(0, y, 230 * k + 1, 0); l.forEach((n, i) => { const a = t * (.7 - i * .06) + i * 2.2, q = V.hw * (.2 + i * .1) / Math.max(.12, k), r = [50, 70, 74, 60, 130, 110, 84, 80][i]; orb(n, cos(a) * q, y + sin(a) * q * .42, r, t); }); for (const m of MEN) drawMech({ i: m.i, f: S.n, x: m.side * V.hw * .62, y: V.hh * .55 + 500 * V.mk, k: V.mk, dir: m.dir, look: 'happy', hands: [[-560, -1500], [500, -1800]] }); if (t > 9.4) banner('THE SKY IS FIXED!', .13, .085); } }, end: () => winAll() }) });
  return B;
};
