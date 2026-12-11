/* SCPO method animation */
(function () {
'use strict';
const TOY = {
 "M": 8, "P": 3, "Wtoy": 4, "t": 12, "focus": "a2",
 "paper": {"G": 16, "P": 8, "M": 8, "B": 128, "W": 75},
 "pool": [
  {"skill": "Area", "fill": "#9EE6F2", "sampled": true},
  {"skill": "Proportion", "fill": "#FFD3B8", "sampled": true},
  {"skill": "Equation", "fill": "#CBF0BC", "sampled": false},
  {"skill": "Modulo", "fill": "#E3B1F1", "sampled": false},
  {"skill": "Probability", "fill": "#FFADAD", "sampled": true}
 ],
 "groups": [
  {"id": "area", "skill": "Area", "fill": "#9EE6F2", "ink": "#1B6F80",
   "prompts": [
    {"id": "a1", "label": "Triangle area", "full": "Find area of the equilateral triangle.", "src": "Fig. 1 left", "r": [1,1,1,1,1,1,0,1]},
    {"id": "a2", "label": "Circle area", "full": "Find area of the circle.", "src": "Fig. 1 right", "r": [1,1,0,1,1,1,0,1]},
    {"id": "a3", "label": "Parallelogram area", "full": "Find area of the parallelogram.", "src": "Fig. 1 right", "r": [1,1,1,1,1,1,1,1]}
   ],
   "history": [{"t": 8, "n": 24, "k": 16}, {"t": 9, "n": 24, "k": 19}, {"t": 10, "n": 24, "k": 20}, {"t": 11, "n": 24, "k": 18}]},
  {"id": "prop", "skill": "Proportion", "fill": "#FFD3B8", "ink": "#A3501A",
   "prompts": [
    {"id": "p1", "label": "a:b=3:5, b:c=2:3, a:c?", "full": "If a:b=3:5 and b:c=2:3, find a:c.", "src": "Fig. 1 left", "r": [1,1,0,1,1,1,0,1]},
    {"id": "p2", "label": "a:b=2:3, b:c=3:4, a:c?", "full": "If a:b=2:3 and b:c=3:4, find a:c.", "src": "Fig. 1 right", "r": [0,1,0,0,1,0,0,0]},
    {"id": "p3", "label": "Red:Blue=3:2, Red=12", "full": "Red:Blue=3:2, Red=12. Blue=?", "src": "Fig. 1 right", "r": [1,0,1,1,0,1,0,1]}
   ],
   "history": [{"t": 8, "n": 24, "k": 10}, {"t": 9, "n": 24, "k": 14}, {"t": 10, "n": 24, "k": 12}, {"t": 11, "n": 24, "k": 15}]},
  {"id": "prob", "skill": "Probability", "fill": "#FFADAD", "ink": "#A8283E",
   "prompts": [
    {"id": "q1", "label": "Two dice: P(sum=7)", "full": "Roll two fair dice. P(sum=7)?", "src": "Fig. 1 left", "r": [1,0,0,0,1,0,0,0]},
    {"id": "q2", "label": "Three dice: P(sum=10)", "full": "Roll three fair dice. P(sum=10)?", "src": "Fig. 1 right", "r": [0,0,0,1,0,0,0,0]},
    {"id": "q3", "label": "Two dice: expected max", "full": "Roll two fair dice. Expected value of the larger?", "src": "toy (not in Fig. 1)", "r": [0,1,0,0,1,0,1,0]}
   ],
   "history": [{"t": 8, "n": 24, "k": 4}, {"t": 9, "n": 24, "k": 8}, {"t": 10, "n": 24, "k": 7}, {"t": 11, "n": 24, "k": 9}]}
 ]
};

// compute(toy = TOY): pure; returns raw numbers. Keys match final_oracle.json.
function computeToy(T) {
  const sum = a => a.reduce((s, v) => s + v, 0);
  const M = T.M, P = T.P, win = [];
  for (let s = T.t - T.Wtoy + 1; s <= T.t; s++) win.push(s);          // W(t) = {t-W_t+1, ..., t}
  const out = { window: win, groups: {}, prompts: {}, batch: {} };
  const all = [], means = [];
  T.groups.forEach(g => {
    const rbar = g.prompts.map(p => sum(p.r) / M);                                    // method.tex:40
    const sig2 = g.prompts.map((p, i) => sum(p.r.map(v => (v - rbar[i]) ** 2)) / (M * (M - 1)));  // :82-84
    const rcur = sum(rbar) / P;                                                       // :79
    const S2 = sum(rbar.map(v => (v - rcur) ** 2)) / (P - 1);                         // :86-88
    const n_t = P * M, k_t = sum(g.prompts.map(p => sum(p.r)));                       // :99-104
    const Rhat_t = k_t / n_t;
    const entries = g.history.concat([{ t: T.t, n: n_t, k: k_t }]);
    const inW = entries.filter(h => win.includes(h.t));
    const mu_win = sum(inW.map(h => h.n * (h.k / h.n))) / sum(inW.map(h => h.n));    // :108-112
    out.groups[g.id] = { rcur, S2, S: Math.sqrt(S2), Rhat_t, n_t, mu_cur: Rhat_t, mu_win,
      win_k: inW.map(h => h.k), win_n: inW.map(h => h.n), win_t: inW.map(h => h.t),
      win_R: inW.map(h => h.k / h.n), dropped: entries.filter(h => !win.includes(h.t)) };
    g.prompts.forEach((p, i) => {
      const den = sig2[i] + S2, lam = den > 0 ? sig2[i] / den : 0;                    // :76-79
      const b_cur = (1 - lam) * rbar[i] + lam * Rhat_t;                               // :43, current-batch target
      const b_win = (1 - lam) * rbar[i] + lam * mu_win;                               // :43, window target
      out.prompts[p.id] = { group: g.id, k: sum(p.r), rbar: rbar[i], sig2: sig2[i], sig: Math.sqrt(sig2[i]),
        lam, b_cur, b_win, A1: 1 - b_win, A0: 0 - b_win };                            // :46
      all.push(...p.r); means.push(rbar[i]);
    });
  });
  const n = means.length, mbar = sum(means) / n;
  const mu_batch = sum(all) / all.length;                                             // background.tex:61-62
  const S2_all = sum(means.map(v => (v - mbar) ** 2)) / (n - 1);                      // ILLUSTRATIVE
  out.batch = { n, m: M, k: sum(all), nm: all.length, mu_batch, S2_all };
  Object.values(out.prompts).forEach(d => {                                           // ILLUSTRATIVE whole-batch shrink
    const den = d.sig2 + S2_all; d.lam_glob = den > 0 ? d.sig2 / den : 0;
    d.b_glob = (1 - d.lam_glob) * d.rbar + d.lam_glob * mu_batch;
  });
  return out;
}

const fmt = (x, d) => (Math.sign(x) * Math.round(Math.abs(x) * 10 ** d + 1e-9) / 10 ** d).toFixed(d);
const rd = v => Math.round(v * 100) / 100;
const root = document.getElementById('scpo-anim'), svg = document.getElementById('sa-svg');
if (!root || !svg || !window.requestAnimationFrame) return;
root.classList.add('js');

// Data and the 5.7 copy check
const C = computeToy(TOY), B = C.batch, GR = TOY.groups, NST = 7;
if (!(TOY.M === 8 && TOY.Wtoy === 4 && TOY.P === 3 && TOY.groups.length === 3)) console.error('scpo-anim: caption copy out of sync with TOY');
const FIG1 = { a1: '1,1,1,1', p1: '1,1,0,1', q1: '1,0,0,0' }; // Fig. 1 left, first 4 rollouts
const ROWS = [], HT = {};
GR.forEach((g, gi) => {
  const d = C.groups[g.id];
  HT[g.id] = d.dropped.concat(d.win_t.map((t, i) => ({ t, n: d.win_n[i], k: d.win_k[i] }))).sort((a, b) => a.t - b.t);
  g.prompts.forEach((p, k) => {
    if (FIG1[p.id] && FIG1[p.id] !== p.r.slice(0, 4).join()) console.error('scpo-anim: Figure 1 marks out of sync with TOY');
    ROWS.push({ id: p.id, p, g, gi, k, i: ROWS.length, d: C.prompts[p.id] });
  });
});
const F = TOY.focus, FR = ROWS.find(w => w.id === F), FD = FR.d, FGD = C.groups[FD.group], NF = ROWS.filter(w => w !== FR);
// R9: a shaded normal curve per prompt, centre r-bar, sd sigma-hat (the step-2 estimate), PH px high (equal heights:
// only the width varies), with a darker core over r-bar +- sigma-hat (R9b). None when sigma-hat = 0.
// R9b: 9 px keeps the peak 3 px below the label baseline (T+14) and 2.3 px below the narrow-mode discs.
const PH = 9;
const st = { cur: 1, playing: false, userPaused: false, autoPaused: false, loops: 0, stopped: false, reduced: false };

// Geometry (2.4); 1:1 viewBox
let W = 342, X1 = 330, XR = 330, GUT = 0, MODE = '', LAMON = false; // nominal while hidden
const X0 = 12, RP = 36, HD = 32, GS = 152, TY = 26, GB = HD + 3 * RP, HH = 488, YB = 22 + 2 * GS + GB; // H5
const X = v => X0 + (X1 - X0) * v, Yg = gi => 20 + GS * gi, rowTop = w => Yg(w.gi) + HD + RP * w.k;
const bandX = d => [X(Math.max(0, d.rcur - d.S)), X(Math.min(1, d.rcur + d.S))];
function layout() {
  const bw = root.clientWidth, m = bw < 560 ? 'narrow' : bw < 880 ? 'medium' : 'wide';
  if (!bw) return false;
  if (m !== MODE) { root.classList.remove('is-' + MODE); root.classList.add('is-' + m); MODE = m; }
  const w = svg.getBoundingClientRect().width;
  if (!w) return false;
  W = w; GUT = m === 'narrow' ? 0 : 104; XR = W - 12; X1 = XR - GUT; LAMON = GUT > 0 || W >= 300;
  return true;
}

const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
function A(e, a) { for (const k in a) e.setAttribute(k, typeof a[k] === 'number' ? rd(a[k]) : a[k]); return e; }
function sv(tag, a, par, txt) { const e = A(document.createElementNS('http://www.w3.org/2000/svg', tag), a); if (txt != null) e.textContent = txt; return par.appendChild(e); }
function ht(tag, cls, txt, par) { const e = document.createElement(tag); e.className = cls; if (txt != null) e.textContent = txt; return par.appendChild(e); }

// data-v numbers, pool chips, window cells
const t7 = [FD.rbar, B.mu_batch, FD.b_glob, FD.b_win];
const V = { G: GR.length, P: TOY.P, B: B.n, M: TOY.M, Wtoy: TOY.Wtoy, nm: B.nm, bk: B.k,
  mub: fmt(B.mu_batch, 2), flabel: FR.p.label, fgroup: FR.g.skill, fk: FD.k, frbar: fmt(FD.rbar, 2), fsig: fmt(FD.sig, 2),
  fsig2: fmt(FD.sig2, 4), fS2: fmt(FGD.S2, 4), fS: fmt(FGD.S, 3), fsig3: fmt(FD.sig, 3), flam: fmt(FD.lam, 2), flamg: fmt(FD.lam_glob, 2), fbglob: fmt(FD.b_glob, 2),
  fmucur: fmt(FGD.mu_cur, 2), fbcur: fmt(FD.b_cur, 2), sumK: FGD.win_k.join(' + '), sumN: FGD.win_n.join(' + '),
  fmuwin: fmt(FGD.mu_win, 2), nwin: FGD.win_n.reduce((a, b) => a + b), nnow: FGD.n_t, fbwin: fmt(FD.b_win, 2) };
t7.forEach((b, i) => { V['t-b-' + i] = fmt(b, 2); V['t-a1-' + i] = '+' + fmt(1 - b, 2); V['t-a0-' + i] = '\u2212' + fmt(b, 2); });
$$('[data-v]').forEach(e => { const v = V[e.dataset.v]; if (v != null) e.textContent = v; });
const pool = $('.sa-pool'), winBox = $('.sa-win'), tbl = $('.sa-table');
TOY.pool.forEach(s => {
  const li = ht('li', 'sa-pchip' + (s.sampled ? '' : ' is-out'), s.skill, pool);
  li.style.setProperty('--c', s.fill);
  if (!s.sampled) ht('span', 'sa-sr', ' (not sampled this step)', li);
});
let outCell = null;
ht('span', 'sa-win-label', FR.g.skill, winBox);
HT[FR.g.id].forEach((h, i) => {
  const c = ht('span', 'sa-cell' + (h.t === TOY.t ? ' is-now' : ''), null, winBox);
  c.style.transitionDelay = 120 * i + 'ms';
  ht('small', '', h.t === TOY.t ? 't' : 't\u2212' + (TOY.t - h.t), c);
  ht('b', '', fmt(h.k / h.n, 2), c);
  if (FGD.win_t.indexOf(h.t) < 0) { outCell = c; ht('span', 'sa-sr', ' (dropped)', c); }
});
tbl.querySelectorAll('tbody tr').forEach((r, i) => { r.style.transitionDelay = 100 * i + 'ms'; });

// Tween engine: one rAF loop, cubic-bezier easing
const R = {}, act = new Set(), NT = { q: 1, fill: 1 };
let raf = 0, SPD = 1;
function bez(x1, y1, x2, y2) {
  const f = (t, a, b) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
  return x => {
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 20; i++) { const v = f(t, x1, x2); if (Math.abs(v - x) < 1e-5) break; if (v < x) lo = t; else hi = t; t = (lo + hi) / 2; }
    return f(t, y1, y2);
  };
}
const LIN = u => u, STD = bez(.4, 0, .2, 1), OUT = bez(0, 0, .2, 1), SLIDE = bez(.65, 0, .35, 1);
function apply(r, p, v) {
  const e = r.el, s = r.v.s;
  if (p === 'tx' || p === 'ty' || p === 's') e.setAttribute('transform', 'translate(' + rd(r.v.tx || 0) + ' ' + rd(r.v.ty || 0) + ')' + (s != null && s !== 1 ? ' scale(' + rd(s) + ')' : ''));
  else if (p === 'val') r.vEl.textContent = fmt(v, 2);
  else if (p === 'q') r.qEl.textContent = v;
  else if (p === 'h') curve(r.w, v);
  else [].concat(e).forEach(x => x.setAttribute(p, typeof v === 'number' ? rd(v) : v));
}
function tw(r, p, to, dur, ease) {
  r = typeof r === 'string' ? R[r] : r;
  if (!r) return;
  if (r.t[p]) { act.delete(r.t[p]); delete r.t[p]; }
  const from = r.v[p];
  if (NT[p] || typeof from !== 'number' || !(dur > 0) || st.reduced || from === to) {
    if (from !== to) { r.v[p] = to; apply(r, p, to); }
    return;
  }
  act.add(r.t[p] = { r, p, a: from, b: to, t0: performance.now(), d: dur / SPD, e: ease || LIN });
  if (!raf) raf = requestAnimationFrame(tick);
}
const set = (r, p, v) => tw(r, p, v, 0);
const fade = (r, to, dur) => tw(r, 'opacity', to, dur == null ? 250 : dur, LIN);
function tick(now) {
  raf = 0;
  act.forEach(t => {
    const u = Math.min(1, Math.max(0, (now - t.t0) / t.d));
    t.r.v[t.p] = u >= 1 ? t.b : t.a + (t.b - t.a) * t.e(u);
    apply(t.r, t.p, t.r.v[t.p]);
    if (u >= 1) { act.delete(t); delete t.r.t[t.p]; }
  });
  if (act.size) raf = requestAnimationFrame(tick);
}
function snap() { act.forEach(t => { t.r.v[t.p] = t.b; apply(t.r, t.p, t.b); delete t.r.t[t.p]; }); act.clear(); }
function render(S, dur) {
  for (const key in S) { const r = R[key]; if (r) for (const p in S[key]) tw(r, p, S[key][p], dur, p === 'opacity' ? LIN : STD); }
}
let timers = [];
const at = (ms, fn) => { timers.push(setTimeout(fn, ms / SPD)); };
const cancel = () => { timers.forEach(clearTimeout); timers = []; };

// SVG, built once; registry key = id minus 'sa-'
const O0 = { opacity: 0 }, M0 = { opacity: 0, tx: 0, ty: 0 }, SW = 'stroke-width';
function reg(key, el, v) { R[key] = { el, v: {}, t: {} }; for (const p in v) set(R[key], p, v[p]); return el; }
const mk = (key, tag, a, par, v, txt) => reg(key, sv(tag, Object.assign({ id: 'sa-' + key }, a), par, txt), v || O0);
const L = {}, rootG = mk('root', 'g', {}, svg, { opacity: 1 });
'bg grid bands batch targets tracks seg pdf marks dots lane text discs'.split(' ').forEach(n => { L[n] = sv('g', { id: 'sa-l-' + n }, rootG); });
const TICKS = [0, .25, .5, .75, 1], GRIDK = [];
TICKS.forEach((v, i) => {
  mk('gl' + i, 'line', { stroke: '#EFEFEF', [SW]: 1, y1: 18, y2: YB - 2 }, L.grid);
  mk('gt' + i, 'text', { 'text-anchor': 'middle', fill: '#6B6B6B', y: 13 }, L.grid, O0, String(v));
  GRIDK.push('gl' + i, 'gt' + i);
});
mk('fbg', 'rect', { fill: '#FFF1D6', x: 0, y: rowTop(FR), height: RP }, L.bg);
mk('bl', 'line', { stroke: '#4A4A4A', [SW]: 1.5, 'stroke-dasharray': '4 4', y1: 18 }, L.batch, { opacity: 0, y2: YB });
mk('bl-lab', 'text', { 'text-anchor': 'middle', fill: '#4A4A4A', class: 'sa-halo', y: HH - 6 }, L.batch, O0, 'batch mean ' + fmt(B.mu_batch, 2));
GR.forEach((g, gi) => {
  const id = g.id, d = C.groups[id], Y = Yg(gi), ink = g.ink, lv = d.rcur >= .7 ? 0 : d.rcur >= .4 ? 1 : 2, fx = id === FR.g.id;
  mk('band-' + id, 'rect', { fill: g.fill, y: Y + 20, height: GB - 20 }, L.bands);
  mk('tlc-' + id, 'line', { stroke: ink, [SW]: 1.5, 'stroke-dasharray': '3 3', y1: Y + 20, y2: Y + GB }, L.targets);
  mk('tl-' + id, 'line', { stroke: ink, [SW]: 2, y1: Y + 20 }, L.targets);
  if (fx) { R['band-' + id].el.classList.add('sa-fx-sc'); R['tl-' + id].el.classList.add('sa-fx-m'); } // H3
  mk('lanebg-' + id, 'rect', { fill: '#F5F5F5', rx: 5, y: Y + 21, height: 10 }, L.lane);
  HT[id].forEach(h => mk('ht-' + id + '-' + h.t, 'rect', { x: -1.25, y: -4.5, width: 2.5, height: 9, fill: ink }, L.lane, M0));
  mk('dm-' + id, 'path', { d: 'M0,-5.66L5.66,0L0,5.66L-5.66,0Z', fill: ink, stroke: '#fff', [SW]: 1 }, L.lane, M0);
  const ch = mk('chip-' + id, 'g', {}, L.text, { opacity: 0, tx: 0, ty: Y + 10, s: 1 });
  ch.box = sv('rect', { y: -9, height: 18, rx: 9, fill: g.fill }, ch);
  ch.lbl = sv('text', { y: 4.5, class: 'sa-gs', fill: '#1A1A1A', opacity: 1 }, ch, g.skill);
  mk('sw-' + id, 'text', { fill: ['#2F7D12', '#B4540A', '#C0262D'][lv], class: 'sa-halo', y: Y + 14.5 }, L.text, O0, ['high', 'medium', 'low'][lv] + ' success');
  const ro = mk('ro-' + id, 'text', { 'text-anchor': 'end', fill: ink, class: 'sa-halo', y: Y + 14.5 }, L.text);
  ro.append('target ');
  R['ro-' + id].vEl = sv('tspan', { class: 'v', 'font-weight': 700 }, ro);
  ro.append(' \u00b7 ');
  R['ro-' + id].qEl = sv('tspan', { class: 'q' }, ro);
});
const TRI = 'M0,4L5,10L-5,10Z';
ROWS.forEach(w => {
  const id = w.id, ink = w.g.ink, foc = w === FR, hc = 'sa-halo' + (foc ? ' is-focus' : ''), T = rowTop(w), y = T + TY, wr = {}, ln = { y1: y, y2: y };
  'tracks seg pdf marks dots text discs'.split(' ').forEach(n => { wr[n] = sv('g', { 'data-row': id }, L[n]); });
  reg('rw-' + id, ['seg', 'pdf', 'marks', 'dots', 'text', 'discs'].map(n => wr[n]), { opacity: 1 });
  mk('track-' + id, 'line', Object.assign({ stroke: '#DADADA', [SW]: 3, 'stroke-linecap': 'round' }, ln), wr.tracks);
  mk('split-r-' + id, 'rect', { fill: '#F14668', y: y - 2.5, height: 5 }, wr.tracks);
  mk('split-g-' + id, 'rect', { fill: '#48C774', y: y - 2.5, height: 5 }, wr.tracks);
  mk('guide-' + id, 'line', Object.assign({ stroke: '#6B6B6B', [SW]: 1, 'stroke-dasharray': '3 3' }, ln), wr.tracks);
  if (foc) mk('fguide', 'line', Object.assign({ stroke: '#1D2B53', [SW]: 1.5, 'stroke-dasharray': '3 3' }, ln), wr.tracks);
  mk('seg-' + id, 'rect', { fill: '#1D2B53', y: y - 1.5, height: 3 }, wr.seg);
  const pg = mk('pdf-' + id, 'g', {}, wr.pdf); // R9: shaded curve; its 'h' (0..1) grows it
  w.pf = sv('path', { class: 'sa-pf', fill: ink, 'fill-opacity': .25 }, pg);
  w.pc = sv('path', { class: 'sa-pc', fill: ink, 'fill-opacity': .3 }, pg); // R9b: the core, r-bar +- sigma-hat
  w.pl = sv('path', { class: 'sa-pl', fill: 'none', stroke: ink, [SW]: 1, 'stroke-opacity': .85, 'stroke-linejoin': 'round' }, pg);
  R['pdf-' + id].w = w; set('pdf-' + id, 'h', 0);
  mk('gr-' + id, 'path', { d: TRI, fill: '#767676' }, wr.marks, M0);
  mk('ho-' + id, 'path', { d: TRI, fill: '#fff', stroke: '#4A4A4A', [SW]: 1.5 }, wr.marks, M0);
  mk('nb-' + id, 'path', { d: TRI, fill: '#1D2B53' }, wr.marks, M0);
  if (foc) mk('ring', 'circle', { r: 9, fill: 'none', stroke: '#0A6AAD', [SW]: 2 }, wr.marks, M0);
  mk('dot-' + id, 'circle', { r: 5, fill: ink, stroke: '#fff', [SW]: 1.5 }, wr.dots, M0);
  const lab = mk('lab-' + id, 'text', { class: hc, fill: '#363636', 'font-weight': foc ? 700 : 400, x: X0, y: T + 14 }, wr.text);
  sv('title', {}, lab, w.p.full);
  lab.append(w.p.label);
  const lg = mk('lam-' + id, 'g', {}, wr.text), ta = { class: hc, 'text-anchor': 'end', fill: '#363636', opacity: 1, y: T + 14 };
  w.ls = sv('text', ta, lg, '\u03bb');
  w.lv = sv('text', ta, lg, fmt(w.d.lam, 2));
  w.lh = sv('path', { fill: 'none', stroke: '#363636', [SW]: 1.1, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, lg);
  w.discs = [];
  for (let j = 0; j < 8; j++) { // this batch's rollouts (R9: fixed; no re-draws)
    const dg = mk('disc-' + id + '-' + j, 'g', {}, wr.discs), ok = w.p.r[j] === 1;
    dg.c = sv('circle', { r: 4.5, [SW]: 1.4, fill: ok ? '#3D9A10' : '#fff', stroke: ok ? 'none' : '#D2232A' }, dg);
    dg.x = sv('path', { d: 'M-2,-2L2,2M2,-2L-2,2', stroke: '#D2232A', [SW]: 1.3, display: ok ? 'none' : 'inline' }, dg);
    w.discs.push(dg);
  }
  if (foc) [['dot-', 'r'], ['pdf-', 's'], ['lam-', 'l'], ['nb-', 'b'], ['ho-', 'bj']].forEach(([p, k]) => R[p + id].el.classList.add('sa-fx-' + k)); // H3
});
// R9: the curve at growth v (0..1). Width and height both scale with v, so it grows out of the dot; cut at 0 and 1.
// R9b: the core fills the same curve over u in [-1, 1] (cut the same way), 33 points.
function curve(w, v) {
  const s = w.d.sig * v, m = w.d.rbar, y = rowTop(w) + TY, h = v * PH, pts = [], cp = [];
  if (!(s > 0)) { [w.pf, w.pc, w.pl].forEach(e => e.setAttribute('d', 'M0,0')); return; }
  const a = Math.max(-3, -m / s), b = Math.min(3, (1 - m) / s), c0 = Math.max(-1, a), c1 = Math.min(1, b);
  const pt = u => rd(X(m + u * s)) + ',' + rd(y - h * Math.exp(-u * u / 2)), ft = u => rd(X(m + u * s)) + ',' + y;
  for (let i = 0; i <= 64; i++) pts.push(pt(a + (b - a) * i / 64));
  for (let i = 0; i <= 32; i++) cp.push(pt(c0 + (c1 - c0) * i / 32));
  w.pl.setAttribute('d', 'M' + pts.join('L'));
  w.pf.setAttribute('d', 'M' + ft(a) + 'L' + pts.join('L') + 'L' + ft(b) + 'Z');
  w.pc.setAttribute('d', 'M' + ft(c0) + 'L' + cp.join('L') + 'L' + ft(c1) + 'Z');
}

// Width-dependent geometry
const MS = {}, len = (e, fb) => e.getComputedTextLength() || fb;
function measure() {
  GR.forEach(g => { MS[g.id] = len(R['chip-' + g.id].el.lbl, g.skill.length * 7.5); });
  MS.lv = len(ROWS[0].lv, 26); MS.ls = len(ROWS[0].ls, 7); MS.bl = len(R['bl-lab'].el, 100);
}
function place() {
  svg.setAttribute('viewBox', '0 0 ' + rd(W) + ' ' + HH);
  TICKS.forEach((v, i) => { A(R['gl' + i].el, { x1: X(v), x2: X(v) }); A(R['gt' + i].el, { x: X(v) }); });
  A(R.fbg.el, { width: W });
  A(R['bl-lab'].el, { x: Math.min(X1 - MS.bl / 2, Math.max(X0 + MS.bl / 2, X(B.mu_batch))) });
  GR.forEach(g => {
    const id = g.id, cw = MS[id] + 16, ch = R['chip-' + id];
    A(ch.el.box, { x: -cw / 2, width: cw }); A(ch.el.lbl, { x: -cw / 2 + 8 });
    set(ch, 'tx', 10 + cw / 2);
    A(R['sw-' + id].el, { x: cw + 18 });
    A(R['ro-' + id].el, { x: X1 });
    A(R['lanebg-' + id].el, { x: X0, width: X1 - X0 });
  });
  ROWS.forEach(w => {
    const id = w.id, T = rowTop(w), vx = GUT ? XR : X1 - 94, sx = vx - MS.lv - 3, cx = sx - MS.ls / 2,
      dy = GUT ? T + TY : T + 9.5; // H5: discs on the track line in the gutter, else on the label line
    A(R['track-' + id].el, { x1: X0, x2: X1 });
    curve(w, R['pdf-' + id].v.h);
    A(w.lv, { x: vx }); A(w.ls, { x: sx });
    w.lh.setAttribute('d', 'M' + rd(cx - 2.8) + ',' + rd(T + 3.6) + 'L' + rd(cx) + ',' + rd(T + 1.4) + 'L' + rd(cx + 2.8) + ',' + rd(T + 3.6));
    w.discs.forEach((g, j) => { const dx = (GUT ? XR : X1) - 4.5 - 11 * (7 - j); A(g.c, { cx: dx, cy: dy }); g.x.setAttribute('transform', 'translate(' + rd(dx) + ' ' + rd(dy) + ')'); });
  });
}

// End states (4.8); index 0 = empty
const OP = {
  track: [0, .4, 1, 1, 1, 1, 1, 1], disc: [0, 1, 1, .35, .35, .35, .35, 1], fbg: [0, 0, 1, 1, 1, 1, 1, 1], dot: [0, 0, 1, 1, 1, 1, 1, 1],
  pdf: [0, 0, 1, 0, 1, 0, 0, 0], nb: [0, 0, 1, 0, 1, 1, 1, 1],
  seg: [0, 0, 0, 0, 0, 1, 1, 1], bl: [0, 0, 0, 1, .2, .2, .2, .12], bll: [0, 0, 0, 1, .4, .4, .4, .3],
  gr: [0, 0, 0, .55, 0, 0, 0, 0], guide: [0, 0, 0, .5, 0, 0, 0, 0], ho: [0, 0, 0, 1, 0, 0, 0, 0],
  band: [0, 0, 0, 0, .4, .4, .4, .15], tl: [0, 0, 0, 0, 1, 1, 1, 1], tlc: [0, 0, 0, 0, 0, 0, .45, 0],
  lam: [0, 0, 0, 0, 1, 1, 1, 1], lane: [0, 0, 0, 0, 0, 0, 1, 1], split: [0, 0, 0, 0, 0, 0, 0, .5], sw: [0, 1, 1, 1, 0, 0, 0, 0]
};
const TK = [.45, .6, .75, 1], TKD = [.45, .55, .7, .85];
const bAt = (d, k) => k >= 6 ? d.b_win : k === 5 ? d.b_cur : d.rbar;
const wo = (w, o) => w.d.sig > 0 ? o : 0; // no curve when sigma-hat = 0
function endState(k) {
  const S = {}, o = (key, v) => { S[key] = Object.assign(S[key] || {}, v); }, on = k ? 1 : 0, xb = X(B.mu_batch);
  o('root', { opacity: 1 });
  GRIDK.forEach(key => o(key, { opacity: on }));
  o('fbg', { opacity: OP.fbg[k] });
  o('bl', { opacity: OP.bl[k], x1: xb, x2: xb, y2: YB });
  o('bl-lab', { opacity: OP.bll[k] });
  GR.forEach((g, gi) => {
    const id = g.id, d = C.groups[id], Y = Yg(gi), mu = k >= 6 ? d.mu_win : d.mu_cur, xm = X(mu), [lo, hi] = bandX(d), r = (p, v) => o(p + id, v);
    r('chip-', { opacity: on, s: 1 });
    r('sw-', { opacity: OP.sw[k] });
    r('ro-', { opacity: OP.tl[k], val: mu, q: k >= 6 ? 'window' : 'this batch' });
    r('band-', { opacity: OP.band[k], x: lo, width: hi - lo });
    r('tl-', { opacity: OP.tl[k], x1: xm, x2: xm, y2: Y + GB });
    r('tlc-', { opacity: OP.tlc[k], x1: X(d.mu_cur), x2: X(d.mu_cur) });
    r('dm-', { opacity: OP.tl[k], tx: xm, ty: Y + 26 });
    r('lanebg-', { opacity: OP.lane[k] });
    HT[id].forEach(h => {
      const wi = d.win_t.indexOf(h.t);
      o('ht-' + id + '-' + h.t, { opacity: wi < 0 ? 0 : k === 6 ? TK[wi] : k === 7 ? TK[wi] / 2 : 0, tx: X(h.k / h.n), ty: Y + 26, fill: g.ink });
    });
  });
  ROWS.forEach(w => {
    const id = w.id, d = w.d, y = rowTop(w) + TY, xr = X(d.rbar), b = X(bAt(d, k)), xw = X(d.b_win), r = (p, v) => o(p + id, v);
    r('rw-', { opacity: 1 });
    r('track-', { opacity: OP.track[k] });
    r('lab-', { opacity: on });
    for (let j = 0; j < 8; j++) o('disc-' + id + '-' + j, { opacity: OP.disc[k] });
    r('dot-', { opacity: OP.dot[k], tx: xr, ty: y });
    r('pdf-', { opacity: wo(w, OP.pdf[k]), h: k >= 2 ? 1 : 0 });
    r('nb-', { opacity: OP.nb[k], tx: b, ty: y });
    r('seg-', { opacity: OP.seg[k], x: Math.min(xr, b), width: Math.abs(b - xr) });
    r('gr-', { opacity: OP.gr[k], tx: xb, ty: y });
    r('guide-', { opacity: OP.guide[k], x1: xr, x2: xb });
    r('ho-', { opacity: OP.ho[k], tx: X(d.b_glob), ty: y });
    r('lam-', { opacity: LAMON ? OP.lam[k] : 0 });
    r('split-r-', { opacity: d.k < TOY.M ? OP.split[k] : 0, x: X0, width: xw - X0 }); // only with a wrong rollout
    r('split-g-', { opacity: d.k ? OP.split[k] : 0, x: xw, width: X1 - xw });
  });
  o('ring', { opacity: 0, r: 9, tx: X(FD.b_glob), ty: rowTop(FR) + TY + 7 });
  o('fguide', { opacity: 0, x1: X(FD.rbar), x2: X(FD.rbar) });
  return S;
}

// HTML state of a step
const stacks = $$('.sa-stack'), steps = $$('.sa-step'), forms = $$('.sa-f'), chips = $$('.sa-chip'), legend = $$('.sa-legend li');
const back = $('#sa-back'), playBtn = $('#sa-play'), next = $('#sa-next'), replayBtn = $('#sa-replay');
const statusEl = $('#sa-status'), live = $('#sa-live'), countEl = $('#sa-count');
const LIT = { 1: 'B', 2: 's', 3: 'mb bj', 4: 'l', 5: 'b', 6: 'mt b', 7: 'a j' }, pad = n => (n < 10 ? '0' : '') + n; // H4 end states
function quiet(e, fn) { e.classList.add('sa-notr'); fn(); void e.offsetWidth; e.classList.remove('sa-notr'); }
// H2: a pill behind each \class{sa-t-KEY} term, in a back layer of its MathJax SVG (built once MathJax has rendered)
function pills(f) {
  f.querySelectorAll('mjx-container svg').forEach(s => {
    const top = s.firstElementChild, ts = s.querySelectorAll('[class*="sa-t-"]');
    if (!top || !ts.length || !s.getBoundingClientRect().width || top.querySelector(':scope > .sa-hls')) return; // unrendered: retry later
    const L = sv('g', { class: 'sa-hls' }, top), inv = top.insertBefore(L, top.firstChild).getCTM().inverse();
    ts.forEach(t => {
      const k = /sa-t-(\S+)/.exec(t.getAttribute('class'))[1], b = t.getBBox(), m = inv.multiply(t.getCTM()),
        p = (x, y) => new DOMPoint(x, y).matrixTransform(m), a = p(b.x, b.y), c = p(b.x + b.width, b.y + b.height),
        ys = [a.y, c.y, p(0, -250).y, p(0, 750).y], y0 = Math.min(...ys), z = 100 * Math.hypot(m.a, m.b); // even heights; pad by size
      t.setAttribute('data-k', k);
      sv('rect', { class: 'sa-hl', 'data-k': k, x: Math.min(a.x, c.x) - z, y: y0 - 60,
        width: Math.abs(c.x - a.x) + 2 * z, height: Math.max(...ys) - y0 + 120, rx: 160 }, L);
    });
  });
}
// lit(v): the active keys of a step's formulas, numbers and (via #scpo-anim[data-lit]) focus-prompt marks (H3)
function lit(v, f) {
  f = f || forms[st.cur - 1];
  const ks = v ? v.split(' ') : [];
  if (v) { f.setAttribute('data-lit', v); pills(f); } else f.removeAttribute('data-lit');
  f.querySelectorAll('[data-k]').forEach(e => e.classList.toggle('is-lit', ks.indexOf(e.getAttribute('data-k')) >= 0));
  if (f === forms[st.cur - 1]) root.setAttribute('data-lit', v || '');
}
const relit = () => { const f = forms[st.cur - 1], v = f.getAttribute('data-lit'); if (v) lit(v, f); };
function strike(on) { pool.querySelectorAll('.is-out').forEach(e => e.classList.toggle('is-struck', on)); }
function hstate(k, play) {
  stacks.forEach(s => [...s.children].forEach(e => e.classList.toggle('is-current', +e.dataset.step === k)));
  countEl.textContent = pad(k) + ' / ' + pad(NST);
  chips.forEach(c => { if (+c.dataset.step === k) c.setAttribute('aria-current', 'step'); else c.removeAttribute('aria-current'); });
  legend.forEach(li => li.classList.toggle('is-later', +li.dataset.from > k));
  back.setAttribute('aria-disabled', k === 1 ? 'true' : 'false');
  forms.forEach(f => lit('', f));
  if (!play) lit(LIT[k]);
  if (play && k === 1) quiet(pool, () => strike(false)); else strike(true);
  quiet(winBox, () => { winBox.classList.toggle('is-pre', play && k === 6); if (outCell) outCell.classList.toggle('is-out', k === 6 && !play); });
  quiet(tbl, () => tbl.classList.toggle('is-pre', play && k === 7));
}
function announce(k) {
  const li = steps[k - 1];
  live.textContent = 'Step ' + k + ' of ' + NST + '. ' + li.querySelector('.sa-step-title').textContent + '. ' + li.dataset.say;
}

// Choreographies (4); ms from the step start
const each = fn => ROWS.forEach(fn), fr = (pre, to, dur) => each(w => fade(pre + w.id, to, dur));
function slideB(w, key, dur) {
  const xr = X(w.d.rbar), b = X(w.d[key]), s = 'seg-' + w.id;
  tw('nb-' + w.id, 'tx', b, dur, SLIDE);
  set(s, 'opacity', 1);
  tw(s, 'x', Math.min(xr, b), dur, SLIDE); tw(s, 'width', Math.abs(b - xr), dur, SLIDE);
}
const CH = [null, () => { // 1 batch
  GRIDK.forEach(k => fade(k, 1));
  lit('G'); at(200, () => lit('G P')); at(850, () => lit('B'));
  GR.forEach((g, i) => at(120 * i, () => { const k = 'chip-' + g.id; set(k, 's', .8); tw(k, 'opacity', 1, 250, OUT); tw(k, 's', 1, 250, OUT); }));
  each(w => at(200 + 50 * w.i, () => fade('lab-' + w.id, 1)));
  at(300, () => fr('track-', .4));
  for (let j = 0; j < 8; j++) at(400 + 90 * j, () => each(w => fade('disc-' + w.id + '-' + j, 1, 150)));
  at(900, () => strike(true));
  GR.forEach((g, i) => at(1300 + 100 * i, () => fade('sw-' + g.id, 1)));
}, () => { // 2 own mean and its spread (R9): nothing moves once placed; the curves grow out of the dots
  fr('track-', 1); fade('fbg', 1);
  at(150, () => lit('r')); at(1500, () => lit('s'));
  each(w => at(150 + 40 * w.i, () => {
    const k = 'dot-' + w.id, y = rowTop(w) + TY;
    set(k, 'ty', y - 8); tw(k, 'opacity', 1, 400, OUT); tw(k, 'ty', y, 400, OUT);
  }));
  at(900, () => fr('nb-', 1));
  each(w => at(1500 + 40 * w.i, () => { const k = 'pdf-' + w.id; set(k, 'opacity', wo(w, 1)); tw(k, 'h', 1, 900, STD); }));
}, () => { // 3 REINFORCE++ batch mean, then JSPO-style shrink
  const xb = X(B.mu_batch);
  each(w => { fade('pdf-' + w.id, 0); fade('nb-' + w.id, 0); });
  at(250, () => { lit('mb'); each(w => { for (let j = 0; j < 8; j++) fade('disc-' + w.id + '-' + j, .35, 400); }); });
  at(3200, () => lit('mi')); at(3350, () => lit('mi lj mg')); at(4200, () => lit('mb bj'));
  at(250, () => { set('bl', 'y2', 18); set('bl', 'opacity', 1); tw('bl', 'y2', YB, 600, STD); });
  at(600, () => fade('bl-lab', 1));
  each(w => at(1000 + 40 * w.i, () => {
    const k = 'gr-' + w.id;
    set(k, 'tx', X(w.d.rbar)); fade(k, 1, 150); at(150, () => tw(k, 'tx', xb, 600, STD));
  }));
  at(2900, () => { fr('gr-', .55); fr('guide-', .5); });
  at(3200, () => each(w => { set('ho-' + w.id, 'tx', X(w.d.rbar)); fade('ho-' + w.id, 1, 150); }));
  at(3350, () => each(w => tw('ho-' + w.id, 'tx', X(w.d.b_glob), 900, SLIDE)));
  [4200, 4600].forEach(t => at(t, () => { set('ring', 'r', 7); set('ring', 'opacity', 1); tw('ring', 'r', 11, 400, OUT); tw('ring', 'opacity', 0, 400, OUT); }));
}, () => { // 4 skill-group targets and weights
  fr('gr-', 0); fr('ho-', 0); fr('guide-', 0);
  at(300, () => lit('sc')); at(900, () => lit('m')); at(1600, () => lit('s sc')); at(2300, () => lit('l'));
  fade('bl', .2); fade('bl-lab', .4);
  GR.forEach((g, i) => {
    const id = g.id, [lo, hi] = bandX(C.groups[id]), Y = Yg(i), b = 'band-' + id, t = 'tl-' + id;
    fade('sw-' + id, 0);
    at(300 + 100 * i, () => { set(b, 'x', (lo + hi) / 2); set(b, 'width', 0); tw(b, 'x', lo, 500, OUT); tw(b, 'width', hi - lo, 500, OUT); tw(b, 'opacity', .4, 500, OUT); });
    at(900 + 100 * i, () => { set(t, 'y2', Y + 20); set(t, 'opacity', 1); tw(t, 'y2', Y + GB, 400, STD); fade('dm-' + id, 1); fade('ro-' + id, 1); });
  });
  [[1600, .65], [1900, .4]].forEach(([t, o]) => at(t, () => GR.forEach(g => tw('band-' + g.id, 'opacity', o, 300, STD))));
  at(1250, () => each(w => fade('pdf-' + w.id, wo(w, 1), 300))); // R4/R9: the curves return next to the bands (R9c: 1250 + 300 ms, in place before s sc at 1600)
  if (LAMON) each(w => at(2300 + 50 * w.i, () => fade('lam-' + w.id, 1)));
  at(3000, () => fr('nb-', 1));
}, () => { // 5 shrink, focus prompt first
  NF.forEach(w => fade('rw-' + w.id, .45)); fr('pdf-', 0); lit('r');
  at(250, () => { set('fguide', 'opacity', .5); tw('fguide', 'x2', X(FGD.mu_cur), 300, STD); lit('r m'); });
  at(600, () => { slideB(FR, 'b_cur', 1000); lit('l'); });
  at(1650, () => lit('b'));
  at(1900, () => NF.forEach(w => fade('rw-' + w.id, 1)));
  at(2000, () => NF.forEach(w => slideB(w, 'b_cur', 900)));
  at(3000, () => fade('fguide', 0));
}, () => { // 6 history window
  winBox.classList.remove('is-pre');
  lit('rh'); at(1200, () => lit('w')); at(1800, () => lit('mt')); at(2800, () => lit('mt b'));
  GR.forEach((g, gi) => {
    const id = g.id, d = C.groups[id], Y = Yg(gi) + 26, xw = X(d.mu_win);
    fade('lanebg-' + id, 1);
    HT[id].forEach((h, i) => {
      const k = 'ht-' + id + '-' + h.t, wi = d.win_t.indexOf(h.t);
      if (h.t === TOY.t) at(700, () => fade(k, 1, 200));
      else at(120 * i, () => { set(k, 'ty', Y - 8); tw(k, 'ty', Y, 300, OUT); tw(k, 'opacity', TKD[i], 300, OUT); });
      at(1200, () => { if (wi >= 0) return fade(k, TK[wi]); set(k, 'fill', '#9A9A9A'); tw(k, 'ty', Y + 8, 400, STD); tw(k, 'opacity', 0, 400, STD); });
    });
    at(1800, () => {
      fade('tlc-' + id, .45); tw('tl-' + id, 'x1', xw, 800, SLIDE); tw('tl-' + id, 'x2', xw, 800, SLIDE); tw('dm-' + id, 'tx', xw, 800, SLIDE);
      tw('ro-' + id, 'val', d.mu_win, 800, SLIDE); set('ro-' + id, 'q', 'window');
    });
  });
  at(1200, () => outCell && outCell.classList.add('is-out'));
  at(2800, () => slideB(FR, 'b_win', 700));
  at(3300, () => NF.forEach(w => slideB(w, 'b_win', 700)));
}, () => { // 7 advantage
  lit('b'); at(650, () => lit('a j'));
  each(w => { for (let j = 0; j < 8; j++) fade('disc-' + w.id + '-' + j, 1, 300); });
  GR.forEach(g => {
    const d = C.groups[g.id];
    fade('tlc-' + g.id, 0); fade('band-' + g.id, .15);
    HT[g.id].forEach(h => { const wi = d.win_t.indexOf(h.t); if (wi >= 0) fade('ht-' + g.id + '-' + h.t, TK[wi] / 2); });
  });
  fade('bl', .12); fade('bl-lab', .3);
  at(300, () => each(w => {
    const xw = X(w.d.b_win), r = 'split-r-' + w.id, g = 'split-g-' + w.id;
    [r, g].forEach((k, i) => { set(k, 'x', xw); set(k, 'width', 0); set(k, 'opacity', (i ? w.d.k : w.d.k < TOY.M) ? .5 : 0); });
    tw(r, 'x', X0, 500, OUT); tw(r, 'width', xw - X0, 500, OUT); tw(g, 'width', X1 - xw, 500, OUT);
  }));
  at(900, () => tbl.classList.remove('is-pre'));
}];
const CHEND = [0, 1750, 2800, 5000, 3250, 3250, 4000, 1600];

// Player (5.1)
const DWELL = [0, 7000, 8000, 8000, 8500, 8000, 9000, 8000], HOLD = 3000, LOOPS = 3;
let dwellLeft = DWELL[1], dT = 0, dStart = 0, fading = false, played = false, ratio = 0;
function goTo(k, how, silent) {
  cancel(); snap();
  clearTimeout(dT); dT = 0; fading = false;
  st.cur = k;
  const play = how === 'play' && !st.reduced;
  hstate(k, play);
  if (!silent) announce(k);
  if (play) { render(endState(k - 1), 0); CH[k](); at(CHEND[k] + 100, () => { render(endState(k), 250); lit(LIT[k]); }); }
  else render(endState(k), how === 'jump' ? 250 : 0);
  dwellLeft = DWELL[k] + (k === NST ? HOLD : 0);
  if (st.playing) sched();
}
function sched() { clearTimeout(dT); dStart = performance.now(); dT = setTimeout(() => { dT = 0; dwellLeft = 0; advance(); }, dwellLeft / SPD); }
function advance() {
  if (st.cur < NST) return goTo(st.cur + 1, st.reduced ? 'instant' : 'play');
  if (++st.loops >= LOOPS) { st.playing = false; st.stopped = true; replayBtn.classList.add('is-emph'); return ui(); }
  if (st.reduced) return goTo(1, 'instant');
  fading = true;
  fade('root', 0, 300);
  dT = setTimeout(() => { goTo(1, 'play'); set('root', 'opacity', 0); fade('root', 1, 300); }, 300 / SPD);
}
function run() {
  if (dwellLeft > 0) sched();
  else if (st.cur === NST) goTo(1, st.reduced ? 'instant' : 'play');
  else advance();
  ui();
}
function play() {
  played = true;
  Object.assign(st, { playing: true, userPaused: false, autoPaused: false, stopped: false, loops: 0 });
  replayBtn.classList.remove('is-emph');
  run();
}
function pause(byUser) {
  if (st.playing && dT) dwellLeft = Math.max(0, dwellLeft - (performance.now() - dStart) * SPD);
  clearTimeout(dT); dT = 0;
  if (fading) { fading = false; snap(); set('root', 'opacity', 1); dwellLeft = 0; }
  st.playing = false;
  if (byUser) { st.userPaused = true; st.autoPaused = false; }
  ui();
}
function ui() {
  playBtn.classList.toggle('is-playing', st.playing);
  playBtn.setAttribute('aria-label', st.playing ? 'Pause animation' : 'Play animation');
  live.setAttribute('aria-live', st.playing ? 'off' : 'polite');
  statusEl.textContent = st.playing ? 'Playing' : st.stopped ? 'Paused \u00b7 Replay to watch again'
    : st.reduced ? 'Motion reduced \u00b7 use Next or the steps' : 'Paused';
}

// Controls and environment (5.2-5.8)
const doBack = () => { if (st.cur > 1) { pause(true); goTo(st.cur - 1, st.reduced ? 'instant' : 'jump'); } };
const doNext = () => { pause(true); goTo(st.cur === NST ? 1 : st.cur + 1, st.reduced ? 'instant' : 'play'); };
const doChip = k => { pause(true); goTo(k, st.reduced ? 'instant' : 'jump'); };
back.addEventListener('click', doBack);
next.addEventListener('click', doNext);
playBtn.addEventListener('click', () => { if (st.playing) pause(true); else play(); });
replayBtn.addEventListener('click', () => { st.loops = 0; replayBtn.classList.remove('is-emph'); goTo(1, st.reduced ? 'instant' : 'play'); play(); });
chips.forEach(c => c.addEventListener('click', () => doChip(+c.dataset.step)));
root.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !e.target.closest('.sa-ctrl')) return;
  const f = { ArrowRight: doNext, ArrowLeft: doBack, Home: () => doChip(1), End: () => doChip(NST) }[e.key];
  if (f) { e.preventDefault(); f(); }
});
function vis() {
  const hidden = document.visibilityState === 'hidden';
  if (st.playing) { if (hidden || ratio < .15) { pause(false); st.autoPaused = true; } return; }
  if (hidden || ratio < .35 || st.reduced || st.userPaused || st.stopped) return;
  if (!played) { goTo(1, 'play'); play(); } else if (st.autoPaused) { st.playing = true; st.autoPaused = false; run(); }
}
if (window.IntersectionObserver) {
  new IntersectionObserver(es => { ratio = es[es.length - 1].intersectionRatio; vis(); }, { threshold: [0, .15, .35] }).observe($('.sa-figure'));
}
document.addEventListener('visibilitychange', vis);
const untab = () => $$('mjx-container[tabindex="0"]').forEach(e => { e.tabIndex = -1; }); // 5.3 tab order
let moT = 0;
new MutationObserver(() => { untab(); if (!moT) moT = setTimeout(() => { moT = 0; relit(); }, 60); }).observe(root, { childList: true, subtree: true }); untab();
const mq = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
st.reduced = !!(mq && mq.matches);
function onMotion() {
  if (mq.matches) {
    if (st.playing) pause(false);
    st.autoPaused = false; // only Play resumes
    st.reduced = true; cancel(); snap(); render(endState(st.cur), 0); hstate(st.cur, false);
  } else st.reduced = false;
  ui();
}
if (mq) { if (mq.addEventListener) mq.addEventListener('change', onMotion); else if (mq.addListener) mq.addListener(onMotion); }
function relayout(fonts) {
  const m = MODE, w = W;
  if (!layout()) return;
  const moved = m !== MODE || Math.abs(w - W) >= .1;
  if (!moved && !fonts) return;
  if (moved) { cancel(); snap(); }
  measure(); place();
  if (moved) { render(endState(st.cur), 0); hstate(st.cur, false); }
}
let rzT = 0;
const rz = () => { clearTimeout(rzT); rzT = setTimeout(relayout, 150); };
if (window.ResizeObserver) new ResizeObserver(rz).observe(root); else addEventListener('resize', rz);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => relayout(true));
setTimeout(() => relayout(true), 1500);

// Init and the test API (5.10)
layout(); measure(); place();
goTo(st.reduced ? NST : 1, 'instant', true);
ui();
window.SCPOAnim = {
  compute: toy => computeToy(toy || TOY),
  state: () => ({ step: st.cur, playing: st.playing, userPaused: st.userPaused, autoPaused: st.autoPaused, loops: st.loops,
    stopped: st.stopped, reduced: st.reduced, mode: MODE, svgW: W, x1: X1, tweening: act.size > 0 }),
  goTo: (k, o) => { pause(true); goTo(k, o && o.instant ? 'instant' : 'jump'); },
  play,
  pause: () => pause(true),
  speed: f => { SPD = f > 0 ? f : 1; }
};
})();
