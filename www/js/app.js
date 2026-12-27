'use strict';
/* Neura app */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const dk = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const str = v => (typeof v === 'string' ? v : v == null ? '' : String(v)).trim();
const arr = v => Array.isArray(v) ? v : [];
const SH = { pfc: 'prefrontal cortex', ofc: 'orbitofrontal cortex', motor: 'motor cortex', parietal: 'parietal cortex', temporal: 'temporal cortex', visual: 'visual cortex', amygdala: 'amygdala', hippocampus: 'hippocampus', acc: 'anterior cingulate', insula: 'insula', striatum: 'striatum', hypothalamus: 'hypothalamus', thalamus: 'thalamus', pcc: 'posterior cingulate', brainstem: 'brainstem', cerebellum: 'cerebellum' };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const RG = Object.fromEntries(ND.REGIONS.map(r => [r.id, r]));
const PT = Object.fromEntries(ND.PATTERNS.map(p => [p.id, p]));
const TL = Object.fromEntries(ND.TOOLS.map(t => [t.id, t]));
const CR = Object.fromEntries(ND.COURSES.map(c => [c.id, c]));
const CFG = window.NEURA_CONFIG || {};
const partOfDay = ts => { const h = new Date(ts).getHours(); return h < 5 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night'; };
const greeting = () => { const h = new Date().getHours(); return h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 21 ? 'Good evening' : 'Hey night owl'; };
const fmtDate = ts => new Date(ts).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const fmtTime = ts => new Date(ts).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
const ago = ts => { const m = Math.round((Date.now() - ts) / 6e4); if (m < 1) return 'just now'; if (m < 60) return m + ' min ago'; const h = Math.round(m / 60); if (h < 24 && dk(new Date(ts)) === dk()) return h + ' h ago'; const d = Math.round((new Date(dk()) - new Date(dk(new Date(ts)))) / 864e5); return d <= 1 ? 'yesterday' : d + ' days ago'; };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const firstSent = t => t.split(/(?<=\.)\s/)[0].replace(/\.*$/, '.');
const wait = ms => new Promise(r => setTimeout(r, ms));
const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');

const I = {
  spark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
  calm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 12c2.5-4 5-4 7.5 0s5 4 7.5 0 3.5-3 5-1.5"/></svg>',
  think: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
  self: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  move: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
  rest: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
  medal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="15" r="6"/><path d="M8.5 10L6 3h4l2 5M15.5 10L18 3h-4l-2 5"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  bloom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="2.6" fill="currentColor"/><path d="M12 9.4V3M14.3 10.7 19.5 7M14.3 13.3 19.5 17M12 14.6V21M9.7 13.3 4.5 17M9.7 10.7 4.5 7"/><circle cx="12" cy="3" r="1.2" fill="currentColor"/><circle cx="19.5" cy="7" r="1.2" fill="currentColor"/><circle cx="19.5" cy="17" r="1.2" fill="currentColor"/><circle cx="12" cy="21" r="1.2" fill="currentColor"/><circle cx="4.5" cy="17" r="1.2" fill="currentColor"/><circle cx="4.5" cy="7" r="1.2" fill="currentColor"/></svg>'
};
const groupIcon = id => I[TL[id]?.group] || I.spark;

/* ---------------- state ---------------- */
const defState = () => ({ v: 2, name: '', goals: [], style: 'gentle', created: Date.now(), xp: 0, days: {}, frozen: {}, freezes: 0, best: 0,
  lessons: {}, quizOK: 0, toolLog: [], regionHeat: {}, patternCount: {}, labels: {}, factsSeen: {}, atlas: {}, ach: {}, plans: [], deep: null, roots: [], rootFits: {}, rootsOK: false, goalList: [],
  seed: 1 + Math.floor(Math.random() * 1e6), grow: { k: '', log: [] }, remind: { on: false, time: '20:30' }, ai: null, onboarded: false, updated: 0 });
let S = Store.loadState(defState());
AI.bind(() => S.ai);
let E = Store.loadEntries();
let cur = null, view = 'home', atlasSel = 'amygdala', runToken = 0, pendingGrow = false, moodNote = '', openMood = false;
const TTS = Native.speech();
let Dict = Native.voice();

function save() { S.updated = Date.now(); Store.saveState(S); }
function saveEntry(e) { e.u = Date.now(); if (!Store.saveEntries(E, e)) toast('Storage is full. Export a backup in You, then delete old talks.'); }
const entry = id => E.find(e => e.id === id);

/* ---------------- progress ---------------- */
function level(xp = S.xp) {
  let i = 0; while (i + 1 < ND.LEVELS.length && xp >= ND.LEVELS[i + 1][1]) i++;
  const c = ND.LEVELS[i], n = ND.LEVELS[i + 1];
  return { i, name: c[0], from: c[1], to: n ? n[1] : c[1] + 1000, next: n ? n[0] : null };
}
const active = k => (S.days[k] && S.days[k].acts > 0) || !!S.frozen[k];
function streak() { let n = 0; const d = new Date(); if (!active(dk(d))) d.setDate(d.getDate() - 1); while (active(dk(d))) { n++; d.setDate(d.getDate() - 1); } return n; }
function gapDays() {
  if (active(dk())) return 0;
  if (!Object.keys(S.days).length) return 0;
  const d = new Date(); let n = 0;
  while (n < 60) { n++; d.setDate(d.getDate() - 1); if (active(dk(d))) return n; }
  return n;
}
const vitality = () => { const g = gapDays(); return g <= 1 ? 1 : clamp(1 - 0.13 * (g - 1), 0.35, 1); };
const bootGap = gapDays();
function applyFreeze() {
  const y = new Date(); y.setDate(y.getDate() - 1); const y2 = new Date(); y2.setDate(y2.getDate() - 2);
  if (!active(dk(y)) && active(dk(y2)) && S.freezes > 0) { S.frozen[dk(y)] = 1; S.freezes--; save(); setTimeout(() => toast('Streak shield used. Your streak is safe.'), 1500); }
}
function touch() {
  const k = dk(), was = active(k);
  S.days[k] = Object.assign({ acts: 0 }, S.days[k]); S.days[k].acts++;
  if (!was) {
    const s = streak(); S.best = Math.max(S.best || 0, s);
    if (s > 0 && s % 7 === 0 && S.freezes < 2) { S.freezes++; setTimeout(() => toast('<b>Streak shield earned.</b> Miss a day and it covers you.'), 2600); }
    setTimeout(planReminders, 0);
  }
  return !was;
}
const GROW_NAMES = { t: 'Talks', o: 'Tool sessions', l: 'Lessons', g: 'Goal steps', m: 'Check-ins', f: 'Brain facts', r: 'Origin stories', b: 'Full blooms', s: 'Your first cell' };
function grow(kind, why) {
  S.grow.k += kind; S.grow.log.unshift({ k: kind, ts: Date.now(), why }); S.grow.log = S.grow.log.slice(0, 40);
  if (view === 'home' && $('#sheet').hidden && $('#onb').hidden) homeBrain(kind); else pendingGrow = kind;
}
function addXP(n, why, kind = 't') {
  const before = level().i, first = touch();
  S.xp += n;
  if ('tolgr'.includes(kind)) { const d = S.days[dk()]; if (!d.rep) d.rep = why; }
  grow(kind, why);
  save(); renderTop();
  toast(`<b>+${n} XP</b> ${esc(why)}`); burst(); Native.haptic(first ? 'medium' : 'light');
  if (level().i > before) { if ($('#sheet').hidden) setTimeout(levelUp, 1300); else pendingLvl = true; }
  if (view === 'home') { renderToday(); renderHomeMore(); homeText(); }
  checkBloom(); checkAch();
}
const doneCourses = () => Object.values(S.lessons).filter(v => v === 'done').length;
const sumObj = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
const checkins = () => Object.values(S.days).filter(d => d.mood != null).length;
const talks = () => E.filter(e => e.a);
const ACH = [
  ['first', 'First talk', 'You looked under the hood', () => talks().length >= 1],
  ['five', 'Pattern spotter', '5 talks', () => talks().length >= 5],
  ['twenty', 'Self-scientist', '20 talks', () => talks().length >= 20],
  ['s3', 'Warming up', '3-day streak', () => (S.best || 0) >= 3],
  ['s7', 'Wired in', '7-day streak', () => (S.best || 0) >= 7],
  ['s30', 'Rewired', '30-day streak', () => (S.best || 0) >= 30],
  ['bloom', 'Full bloom', 'Lit all 3 sparks in a day', () => Object.values(S.days).some(d => d.bloom)],
  ['b50', 'Branching out', 'Grew 50 branches', () => S.grow.k.length >= 50],
  ['b150', 'Arborist', 'Grew 150 branches', () => S.grow.k.length >= 150],
  ['t3', 'Explorer', 'Tried 3 different tools', () => new Set(S.toolLog.map(x => x.id)).size >= 3],
  ['t10', 'State shifter', '10 tool sessions', () => S.toolLog.length >= 10],
  ['c1', 'Student', 'Finished a lesson', () => doneCourses() >= 1],
  ['c5', 'Brain nerd', 'Finished 5 lessons', () => doneCourses() >= 5],
  ['call', 'Neuro-literate', 'Finished every lesson', () => doneCourses() >= ND.COURSES.length],
  ['lab', 'Wordsmith', 'Named 10 feelings precisely', () => sumObj(S.labels) >= 10],
  ['win', 'Savorer', 'Shared a win', () => (S.patternCount.win || 0) >= 1],
  ['atlas', 'Cartographer', 'Explored 8 brain regions', () => Object.keys(S.atlas).length >= 8],
  ['quiz', 'Sharp', '10 quiz answers right', () => S.quizOK >= 10],
  ['mood7', 'Weather watcher', '7 check-ins', () => checkins() >= 7],
  ['deep', 'Big picture', 'Ran a deep pattern read', () => !!S.deep],
  ['origin', 'Origin story', 'Explored where a pattern comes from', () => S.roots.length >= 1],
  ['goal1', 'Goal setter', 'Set your first goal', () => S.goalList.length >= 1],
  ['ms5', 'Milestone maker', 'Hit 5 milestones', () => S.goalList.reduce((n, g) => n + g.milestones.filter(m => m.done && m.id !== 'm0').length, 0) >= 5],
  ['comeback', 'Comeback', 'Logged a slip and kept going', () => S.goalList.some(g => g.slips.length)],
  ['finisher', 'Finisher', 'Completed a goal', () => S.goalList.some(g => g.done)]
];
function checkAch() {
  const got = ACH.filter(([id, , , t]) => !S.ach[id] && t());
  if (!got.length) return;
  got.forEach(([id]) => S.ach[id] = Date.now()); save();
  setTimeout(() => toast(`<b>Badge unlocked:</b> ${esc(got[0][1])}`), 1900);
}

/* ---------------- ui helpers ---------------- */
const tq = []; let tBusy = false;
function toast(html) { tq.push(html); if (!tBusy) nextToast(); }
function nextToast() {
  const t = $('#toast'); const h = tq.shift(); if (!h) { tBusy = false; return; }
  tBusy = true; t.innerHTML = h; t.classList.add('on');
  setTimeout(() => { t.classList.remove('on'); setTimeout(nextToast, 380); }, 2300);
}
function burst() {
  if (reduce || !document.body.animate) return;
  const x = innerWidth / 2, y = 60;
  for (let i = 0; i < 14; i++) {
    const d = document.createElement('i'); d.className = 'burst'; d.style.left = x + 'px'; d.style.top = y + 'px';
    if (i % 3 === 0) d.style.background = 'var(--mint)'; if (i % 4 === 0) d.style.background = 'var(--amber)';
    document.body.appendChild(d);
    const a = (i / 14) * Math.PI * 2, r = 60 + Math.random() * 60;
    d.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r + 40}px) scale(.3)`, opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => d.remove();
  }
}
function ring(f, size = 100, col = '#8f7cff') {
  const c = 2 * Math.PI * 44;
  return `<svg class="rg" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="none" stroke="rgba(200,190,255,.14)" stroke-width="9"/><circle cx="50" cy="50" r="44" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - clamp(f, 0, 1))).toFixed(1)}"/></svg>`;
}
async function copy(text, btn) {
  try { await navigator.clipboard.writeText(text); if (btn) { const o = btn.innerHTML; btn.textContent = 'Copied'; setTimeout(() => btn.innerHTML = o, 1400); } }
  catch { sheet(`<div class="bar-top"><h2>Copy this</h2>${xBtn()}</div><textarea id="cpy" rows="10" readonly>${esc(text)}</textarea><p class="small mute">Select all and copy.</p>`); $('#cpy').select(); }
}
async function shareOrCopy(text, title, btn) { try { if (await Native.share(text, title)) return; } catch (e) { if (e && e.name === 'AbortError') return; } copy(text, btn); }
const xBtn = () => `<button class="x" data-close aria-label="Close">${I.x}</button>`;

/* 3D brain (atlas, talk, goals) */
const BR = window.Brain;
let brainFail = false;
function mountBrain(stage) {
  if (!stage) return;
  if (!BR || brainFail) { if (!stage.querySelector('.fallback')) stage.insertAdjacentHTML('afterbegin', '<div class="fallback">The 3D view needs WebGL, which is turned off here. Everything else works.</div>'); return; }
  try { BR.mount(stage); } catch (e) { brainFail = true; mountBrain(stage); }
}
const bset = (m, o) => { try { BR && !brainFail && BR.set(m, o); } catch {} };
const bscan = on => { try { BR && !brainFail && BR.scan(on); } catch {} };
const regMap = a => Object.fromEntries(arr(a && a.regions).map(r => [r.id, r.level]));
function heatMap() { const h = S.regionHeat, m = Math.max(0, ...Object.values(h)); if (!m) return {}; return Object.fromEntries(Object.entries(h).map(([k, v]) => [k, 0.15 + 0.85 * v / m])); }
function brainFor(v) {
  if (v === 'talk') { const e = cur && entry(cur); bset(e && e.a ? regMap(e.a) : null); }
  else if (v === 'goals') goalBrain();
  else if (v === 'learn') bset({ [atlasSel]: 1 });
  else if (v === 'you') bset(heatMap());
  else if (v === 'home') { const k = $('#sheet').hidden && pendingGrow; if (k) pendingGrow = false; homeBrain(k); }
}
if (BR) BR.onPick(id => {
  if (!$('#onb').hidden) return;
  if (view === 'learn' && $('#sheet').hidden) { selectRegion(id); return; }
  regionSheet(id);
});

/* home brain: lights up where you have been using it */
const GROW_REG = {
  t: { pfc: 1, temporal: .7, acc: .5 }, o: { insula: 1, brainstem: .8, hypothalamus: .5 }, l: { hippocampus: 1, pfc: .6, parietal: .4 },
  g: { striatum: 1, pfc: .7, motor: .4 }, m: { insula: 1, acc: .6, amygdala: .4 }, f: { hippocampus: 1, visual: .6 },
  r: { hippocampus: 1, amygdala: .8, pcc: .6 }, s: { pfc: .8, hippocampus: .8, striatum: .8 }
};
GROW_REG.b = Object.fromEntries(ND.REGIONS.map(r => [r.id, .9]));
function lifeMap() {
  const acc = {}, k = S.grow.k, n = k.length;
  for (let i = 0; i < n; i++) { const w = 0.4 + 0.6 * (i + 1) / n, m = GROW_REG[k[i]]; if (m) for (const r in m) acc[r] = (acc[r] || 0) + m[r] * w; }
  const h = S.regionHeat, hm = Math.max(0, ...Object.values(h)), am = Math.max(0, ...Object.values(acc));
  for (const r in h) if (hm && h[r] > 0) acc[r] = (acc[r] || 0) + am * 0.8 * h[r] / hm;
  const m = Math.max(0, ...Object.values(acc)); if (!m) return {};
  const vit = 0.55 + 0.45 * vitality();
  return Object.fromEntries(Object.entries(acc).map(([r, v]) => [r, (0.12 + 0.68 * v / m) * vit]));
}
let flashT = 0;
function homeBrain(kind) {
  if (view !== 'home') return;
  mountBrain($('#nbrain')); setBranchN();
  clearTimeout(flashT);
  if (kind && GROW_REG[kind]) {
    bset(GROW_REG[kind], { spin: true });
    flashT = setTimeout(() => { if (view === 'home' && $('#sheet').hidden && $('#onb').hidden) bset(lifeMap()); }, 2600);
  } else bset(lifeMap());
}

/* living neuron: the zoomed-in view of your growth, inside the growth sheet */
const NR = window.Neuron;
let neuronFail = false;
function nmount(el) {
  if (!el) return false;
  if (!NR || neuronFail) {
    if (!el.querySelector('.fallback')) el.insertAdjacentHTML('afterbegin', `<div class="fallback"><svg viewBox="0 0 32 32" width="140" height="140" aria-hidden="true"><path d="M16 18c-1-4-4-6-8-8M16 18c1-5 0-9-1-13M16 18c2-3 6-4 10-4M16 18c3 1 5 4 6 8M16 18c-3 2-6 2-9 6" fill="none" stroke="#5ff2cf" stroke-width="1.2" stroke-linecap="round"/><circle cx="16" cy="18" r="4" fill="#8f7cff"/><circle cx="16" cy="18" r="1.6" fill="#fff"/></svg></div>`);
    return false;
  }
  try { NR.mount(el); return true; } catch (e) { neuronFail = true; return nmount(el); }
}

function setBranchN() { const n = S.grow.k.length, b = $('#branchN'), l = $('#branchL'); if (b) b.textContent = n; if (l) l.textContent = n === 1 ? 'connection' : 'connections'; }

/* ---------------- sheet ---------------- */
let onSheetClose = null, pendingLvl = false;
function sheet(html, onClose) {
  const pn = $('#pane'); pn.onclick = pn.onchange = pn.onkeydown = pn.oninput = null;
  pn.innerHTML = html; $('#sheet').hidden = false; $('#pane').scrollTop = 0; onSheetClose = onClose || null;
  setTimeout(() => { const f = $('#pane [data-close]'); f && f.focus({ preventScroll: true }); }, 30);
}
function closeSheet() {
  if ($('#sheet').hidden) return;
  runToken++; try { TTS && TTS.stop(); } catch {}
  $('#sheet').hidden = true; $('#pane').innerHTML = '';
  const f = onSheetClose; onSheetClose = null; f && f();
  mountBrain($(`#v-${view} [data-stage]`)); brainFor(view);
  if (pendingLvl) { pendingLvl = false; setTimeout(levelUp, 500); }
}
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet' || e.target.closest('[data-close]')) closeSheet(); });
addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

function regionSheet(id) {
  const r = RG[id]; if (!r) return;
  S.atlas[id] = 1; save(); checkAch();
  sheet(`<div class="bar-top"><h2>${esc(r.name)}</h2>${xBtn()}</div>
    <p style="font:600 18px var(--head);color:var(--mint)">${esc(r.nick)}</p><p>${esc(r.does)}</p>
    <div><div class="label">In daily life</div><p>${esc(r.daily)}</p></div>
    <div><div class="label">How to work with it</div><p>${esc(r.work)}</p></div>
    <button class="btn" id="toAtlas">Open in the brain atlas</button>`);
  $('#toAtlas').onclick = () => { atlasSel = id; closeSheet(); go('learn'); };
}

/* ---------------- top bar ---------------- */
function renderTop() {
  const L = level();
  $('#lvlArc').setAttribute('stroke-dashoffset', (119.4 * (1 - (S.xp - L.from) / (L.to - L.from))).toFixed(1));
  $('#streakN').textContent = streak();
  $('#avI').textContent = (S.name || '').trim().charAt(0).toUpperCase() || L.i + 1;
  $('#avBtn').setAttribute('aria-label', `You. Level ${L.i + 1}, ${L.name}. ${S.xp} XP`);
  $('#streakPill').setAttribute('aria-label', `${streak()} day streak`);
}
function levelUp() {
  const L = level();
  sheet(`<div class="bar-top"><span class="spacer"></span>${xBtn()}</div><div class="lvlup">
    <div class="label">Level ${L.i + 1} reached</div><div class="n">${esc(L.name)}</div>
    <p style="max-width:42ch">Every rep you have done here is a vote for a new pattern. That is neuroplasticity, and you are doing it on purpose.</p>
    ${L.next ? `<p class="mute small">Next up: ${esc(L.next)} at ${L.to} XP</p>` : ''}
    <button class="btn hot" data-close>Keep going</button></div>`);
  Native.haptic('heavy');
}
function streakSheet() {
  const s = streak(), wk = [];
  const d0 = new Date(); d0.setDate(d0.getDate() - 6);
  for (let i = 0; i < 7; i++) { const d = new Date(d0); d.setDate(d0.getDate() + i); const k = dk(d); wk.push(`<div><i class="${S.frozen[k] ? 'fz' : active(k) ? 'on' : ''} ${i === 6 ? 'today' : ''}"></i>${d.toLocaleDateString(undefined, { weekday: 'narrow' })}</div>`); }
  sheet(`<div class="bar-top"><h2>${s} day streak</h2>${xBtn()}</div>
    <div class="week">${wk.join('')}</div>
    <p>${s ? 'Any talk, check-in, tool or lesson keeps it alive.' : 'Do any one thing today to start a streak. Small and daily beats big and rare.'}</p>
    <div class="card row"><span>Best streak</span><span class="spacer"></span><b>${S.best || 0} days</b></div>
    <div class="card row"><span>Streak shields</span><span class="spacer"></span><b>${S.freezes || 0} of 2</b></div>
    <p class="small mute">You earn a shield every 7 days in a row. If you miss a day, a shield covers it automatically. Missing one day has no real effect on building a habit (Lally et al., 2010). The trick is never missing two.</p>`);
}
$('#avBtn').onclick = () => go('you');
$('#streakPill').onclick = streakSheet;
$('#logo').onclick = () => go('home');

/* ---------------- router ---------------- */
const VIEWS = ['home', 'talk', 'goals', 'tools', 'learn', 'you'];
const LEGACY = { today: 'home', decode: 'talk', shift: 'tools' };
const R = { home: renderHome, talk: renderTalk, goals: renderGoals, tools: renderTools, learn: renderLearn, you: renderYou };
function go(v, setHash = true) {
  v = LEGACY[v] || v;
  if (!VIEWS.includes(v)) v = 'home';
  view = v;
  $$('.view').forEach(s => s.hidden = s.dataset.view !== v);
  $$('#tabs button').forEach(b => b.dataset.go === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  R[v]();
  mountBrain($(`#v-${v} [data-stage]`)); brainFor(v);
  if (setHash && location.hash !== '#' + v) history.replaceState(null, '', '#' + v);
  $('#views').scrollTop = 0;
}
function refresh() { renderTop(); R[view](); mountBrain($(`#v-${view} [data-stage]`)); brainFor(view); }
$('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { Native.haptic('light'); go(b.dataset.go); } });
addEventListener('hashchange', () => go(location.hash.slice(1), false));

/* ---------------- home ---------------- */
const MOODS = [[-2, 'Stormy', '#6a78c9'], [-1, 'Heavy', '#7cc4ff'], [0, 'Okay', '#b8adff'], [1, 'Bright', '#ffbf73'], [2, 'Electric', '#5ff2cf']];
const dayNo = () => Math.floor((new Date(dk()) - new Date('2024-01-01')) / 864e5);
const factIdx = () => dayNo() % ND.FACTS.length;
const today = () => S.days[dk()] || {};
function sparks() { const t = today(); return { mood: t.mood != null, fact: S.factsSeen[factIdx()] === dk(), rep: !!t.rep }; }
function homeText() {
  const name = S.name || 'friend';
  $('#hDate').textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  $('#greet').innerHTML = `${esc(greeting())},<br><em>${esc(name)}</em>`;
  $('#askTxt').textContent = `What's on your mind, ${name}?`;
  setBranchN();
  const sp = sparks(), n = Object.values(sp).filter(Boolean).length;
  const todayN = S.grow.log.filter(x => dk(new Date(x.ts)) === dk()).length;
  let msg;
  if (!S.grow.k.length) msg = 'Your brain lights up where you use it. Tap any part to see what it does.';
  else if (bootGap >= 3 && !active(dk())) msg = `${bootGap} days away, so it dimmed a little. That is how brains save energy. One small thing and it lights back up.`;
  else if (today().bloom) msg = 'Full bloom today. Every region is lit. Tap any part to explore it.';
  else if (todayN) msg = `${todayN} new connection${todayN > 1 ? 's' : ''} today. ${3 - n} spark${3 - n === 1 ? '' : 's'} left for a full bloom.`;
  else msg = 'Light today\'s three sparks and watch it glow.';
  $('#nMsg').textContent = msg;
}
function renderHome() {
  homeText();
  renderToday(); renderHomeMore();
}
function renderToday() {
  const sp = sparks(), t = today(), n = Object.values(sp).filter(Boolean).length;
  const f = ND.FACTS[factIdx()], [tid] = suggestTool(), tool = TL[tid];
  const mood = MOODS.find(m => m[0] === t.mood);
  const showMoods = !sp.mood || openMood;
  $('#todayCard').innerHTML = `
    <div class="row"><h3>Today's sparks</h3><span class="spacer"></span><span class="small mute">${n} of 3</span></div>
    <p class="small mute" style="margin-top:4px">${n === 3 ? 'All three lit. Same time tomorrow?' : 'Light all three for a full bloom and a surprise bonus.'}</p>
    <div style="margin-top:6px">
      <button class="spk ${sp.mood ? 'done' : ''}" data-spark="mood" aria-expanded="${showMoods}"><span class="ck">${I.check}</span><span><b>Check in</b><br><span class="small mute">${sp.mood ? `Feeling ${esc(mood[1].toLowerCase())} today. Tap to change` : 'How is your inner weather?'}</span></span><span class="go2">${I.chev}</span></button>
      ${showMoods ? `<div class="moods" id="moods">${MOODS.map(([v, l, c]) => `<button data-mood="${v}" aria-pressed="${t.mood === v}"><i style="background:${c};color:${c}"></i>${l}</button>`).join('')}</div>` : ''}
      ${moodNote ? `<p class="small" style="margin:10px 0 4px">${moodNote}</p>` : ''}
      <button class="spk ${sp.fact ? 'done' : ''}" data-spark="fact"><span class="ck">${I.check}</span><span><b>${sp.fact ? 'Today\'s brain fact' : 'Unlock today\'s brain fact'}</b><br><span class="small mute">${sp.fact ? 'A new one tomorrow' : 'One surprising thing about your brain'}</span></span><span class="go2">${sp.fact ? '' : I.chev}</span></button>
      ${sp.fact ? `<div class="factbox"><p class="q">${esc(f[0])}</p><p class="small mute" style="margin-top:8px">${esc(f[1])}</p></div>` : ''}
      <button class="spk ${sp.rep ? 'done' : ''}" ${sp.rep ? 'data-go2="tools"' : `data-tool="${tid}"`}><span class="ck">${I.check}</span><span><b>${sp.rep ? 'Rep done' : 'Do one small rep'}</b><br><span class="small mute">${sp.rep ? esc(t.rep) : `${esc(tool.name)} · ${esc(tool.time)}. Or talk, or a lesson`}</span></span><span class="go2">${I.chev}</span></button>
      ${t.bloom ? `<div class="bloom">${I.bloom}<span><b>Full bloom.</b> +${t.bloom} bonus XP and a golden branch. Your brain loves a surprise, and so does your streak.</span></div>` : ''}
    </div>`;
}
function checkBloom() {
  const sp = sparks(), t = S.days[dk()];
  if (!t || t.bloom || !(sp.mood && sp.fact && sp.rep)) return;
  t.bloom = 10 + Math.floor(Math.random() * 16); save();
  setTimeout(() => { addXP(t.bloom, 'Full bloom bonus', 'b'); Native.haptic('heavy'); }, 1600);
}
function nextCourse() {
  const inProg = ND.COURSES.find(c => typeof S.lessons[c.id] === 'number');
  return inProg || ND.COURSES.find(c => S.lessons[c.id] !== 'done');
}
function suggestTool() {
  const rec = talks().reverse().slice(0, 5);
  for (const e of rec) for (const s of e.a.shifts) if (TL[s.tool] && !S.toolLog.some(l => l.id === s.tool && Date.now() - l.ts < 864e5)) return [s.tool, e.a.patterns[0] ? e.a.patterns[0].name : ''];
  const g = S.goals[0]; const map = { Anxiety: 'sigh', Overthinking: 'ground', Procrastination: 'start2', Confidence: 'distance', 'Low mood': 'walk', Focus: 'start2', Habits: 'ifthen', Relationships: 'connect', Anger: 'sigh', Sleep: 'nsdr', Motivation: 'start2', 'Self-understanding': 'label' };
  return [TL[map[g]] ? map[g] : 'sigh', ''];
}
function quickTools() {
  const st = Mind.toolStats(S);
  const mine = Object.entries(st).filter(([id, o]) => TL[id] && o.avg > 0).sort((a, b) => b[1].avg - a[1].avg).map(([id]) => id);
  return [...new Set([suggestTool()[0], ...mine, 'sigh', 'ground', 'label', 'start2', 'nsdr'])].filter(id => TL[id]).slice(0, 5);
}
function renderHomeMore() {
  const c = nextCourse(), ag = activeGoals()[0], L = level();
  const prog = c && typeof S.lessons[c.id] === 'number' ? S.lessons[c.id] / (c.cards.length + 1) : 0;
  const last = talks().slice(-1)[0];
  $('#homeMore').innerHTML = `
    ${ag ? `<div><div class="label">Goal focus</div>${goalCard(ag)}</div>` : `<button class="shift" data-go2="goals"><span class="ic">${I.move}</span><span><b>Set a goal for this month</b><br><span class="small mute">Neura predicts where you'll slip, from your own patterns</span></span></button>`}
    <div><div class="label">Quick shifts</div><div class="qtools">${quickTools().map(id => `<button data-tool="${id}"><span class="ic g-${TL[id].group}" style="width:34px;height:34px;border-radius:11px;display:grid;place-items:center">${groupIcon(id)}</span>${esc(TL[id].name)}</button>`).join('')}</div></div>
    ${c ? `<button class="course" data-course="${c.id}"><span class="pr">${ring(prog, 46)}</span><span><span class="label" style="margin:0">${prog ? 'Pick up where you left off' : 'Next lesson'} · ${c.mins} min</span><br><b>${esc(c.title)}</b></span></button>` : ''}
    ${last ? `<button class="shift" data-open-talk="${esc(last.id)}"><span class="ic">${I.think}</span><span><span class="small mute">Last talk · ${esc(ago(last.ts))}</span><br><b>${esc(last.a.headline)}</b></span></button>` : ''}
    <button class="card" style="text-align:left;width:100%" id="lvlCard"><div class="row"><b>${esc(L.name)}</b><span class="spacer"></span><span class="small mute">${S.xp} / ${L.to} XP${L.next ? ' to ' + esc(L.next) : ''}</span></div><div class="bar" style="margin-top:10px"><i style="width:${(100 * (S.xp - L.from) / (L.to - L.from)).toFixed(1)}%"></i></div></button>`;
}
function growthSheet() {
  const k = S.grow.k, counts = {}; for (const c of k) counts[c] = (counts[c] || 0) + 1;
  const col = (NR && NR.colors) || {};
  const v = Math.round(vitality() * 100);
  sheet(`<div class="bar-top"><h2>Your growth</h2>${xBtn()}</div>
    <div class="row" style="align-items:flex-end"><div><b style="font:600 48px/1 var(--head);color:var(--mint)">${k.length}</b> <span class="mute">new connection${k.length === 1 ? '' : 's'}</span></div><span class="spacer"></span><span class="small mute">Vitality ${v}%</span></div>
    <div class="stage" id="gstage" style="height:min(42vh,320px)"><span class="tag">Zoom in: one neuron, grown by you</span></div>
    ${k.length ? `<div class="legend">${Object.keys(GROW_NAMES).filter(c => counts[c]).map(c => `<span><i style="background:${col[c]};color:${col[c]}"></i>${GROW_NAMES[c]} · ${counts[c]}</span>`).join('')}</div>` : ''}
    <div class="card stack"><div class="label" style="margin:0">How it grows</div><p>Every talk, tool, lesson, check-in and goal step lights up the brain regions it uses and grows one branch on this neuron, coloured by what grew it. Skip a few days and it dims a little. Come back and it lights up again.</p><p class="small mute">This mirrors real brains. New dendritic spines can form within hours of practising a skill, and the ones you keep using can last a lifetime (Yang, Pan &amp; Gan, 2009). Connections you stop using get pruned.</p></div>
    ${S.grow.log.length ? `<div><div class="label">Newest branches</div><div class="stack" style="gap:8px">${S.grow.log.slice(0, 8).map(x => `<p class="small"><i style="display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:8px;background:${col[x.k] || '#fff'}"></i>${esc(x.why || GROW_NAMES[x.k])} <span class="mute">· ${esc(ago(x.ts))}</span></p>`).join('')}</div></div>` : ''}
    <p class="small mute">${k.length >= 300 ? 'Your neuron is fully branched. New growth now adds spines along the branches.' : `${300 - k.length} branches until your neuron is fully grown.`}</p>
    <button class="btn hot" data-close>Back to it</button>`);
  if (nmount($('#gstage'))) { try { NR.set(k, S.seed, { animate: false, vital: vitality() }); } catch {} }
}
$('#askBtn').onclick = () => { go('talk'); setTimeout(() => $('#inp').focus(), 60); };
$('#growBtn').onclick = growthSheet;
$('#todayCard').addEventListener('click', e => {
  const sp = e.target.closest('[data-spark]');
  if (sp && sp.dataset.spark === 'mood') { if (sparks().mood) { openMood = !openMood; renderToday(); } return; }
  if (sp && sp.dataset.spark === 'fact') {
    if (sparks().fact) return;
    S.factsSeen[factIdx()] = dk(); addXP(5, 'Brain fact unlocked', 'f'); return;
  }
  const b = e.target.closest('[data-mood]'); if (!b) return;
  const v = +b.dataset.mood, k = dk(), first = !(S.days[k] && S.days[k].mood != null);
  S.days[k] = Object.assign({ acts: 0 }, S.days[k], { mood: v });
  moodNote = esc({ '-2': 'Rough weather. That is information, not a verdict. Talk it through, or take a 1-minute reset.', '-1': 'Heavy days pass faster when you name what is weighing on you.', '0': 'Okay is a fine place to build from.', '1': 'Nice. Notice what is helping, so you can do more of it.', '2': 'Electric! Savor it for a moment. Brains are wired to let good moments slip by.' }[v])
    + (v < 0 ? ' <span class="row" style="margin-top:10px"><button class="btn sm hot" data-tool="sigh">1-minute reset</button><button class="btn sm" data-go2="talk">Talk it out</button></span>' : v > 0 ? ' <span class="row" style="margin-top:10px"><button class="btn sm" data-tool="savor">Savor it</button></span>' : '');
  openMood = false;
  if (first) addXP(10, 'Checked in', 'm'); else { save(); renderToday(); }
});
document.addEventListener('click', e => {
  const t = e.target.closest('[data-tool]'); if (t) { openTool(t.dataset.tool); return; }
  const c = e.target.closest('[data-course]'); if (c) { openCourse(c.dataset.course); return; }
  const gi = e.target.closest('[data-gid]'); if (gi) { openGoal(gi.dataset.gid); return; }
  const ot = e.target.closest('[data-open-talk]'); if (ot) { cur = ot.dataset.openTalk; closeSheet(); go('talk'); return; }
  if (e.target.closest('#lvlCard')) { go('you'); return; }
  const g = e.target.closest('[data-go2]'); if (g) { closeSheet(); go(g.dataset.go2); }
});

/* ---------------- talk ---------------- */
const CRISIS_HTML = `<div class="crisis"><h3>You matter, and you don't have to hold this alone.</h3>
<p>If you're thinking about suicide or hurting yourself, please reach a real person right now:</p>
<ul><li>US &amp; Canada: call or text <b>988</b></li><li>UK &amp; Ireland: Samaritans <b>116 123</b></li><li>India: Tele-MANAS <b>14416</b></li><li>Australia: Lifeline <b>13 11 14</b></li><li>Anywhere: <a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a></li><li>In immediate danger: your local emergency number (911, 112, 999)</li></ul>
<p class="small">Neura is a learning and reflection tool, not a crisis service. Telling one trusted person how you feel tonight is a strong move.</p></div>`;
const SUPPORT_HTML = `<div class="crisis"><h3>Thank you for trusting Neura with this.</h3><p>If someone hurt you, it was not your fault, and you deserve support from a real person trained in this.</p>
<ul><li>A trauma-informed therapist can help you work through it safely</li><li>Free, confidential helplines in your country: <a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a></li><li>If you or anyone else is in danger now, call your local emergency number (911, 112, 999)</li></ul>
<p class="small">You can keep going here, pause, or stop. All are okay.</p></div>`;
const THINK = ['Reading between the lines', 'Listening for feelings and who is involved', 'Mapping your words onto 16 brain regions', 'Checking for thinking traps', 'Comparing with your past patterns', 'Picking the best way to shift this'];
let thinkTimer = null;
function renderTalk() {
  const e = cur && entry(cur);
  $('#decTitle').textContent = e ? fmtDate(e.ts) + ' · ' + fmtTime(e.ts) : 'Talk';
  $('#newBtn').hidden = !e;
  $('#pastBtn').hidden = !talks().length;
  const th = $('#thread');
  clearInterval(thinkTimer);
  if (!e) {
    th.innerHTML = `<div class="stage dstage" data-stage><span class="tag">Waiting for your words</span></div>
      <div class="empty"><h2>What's going on <em>in there?</em></h2><p class="mute">Vent, ramble, celebrate. Neura names the pattern, shows which parts of your brain are running it, and hands you a way to shift it.</p></div>`;
    $('#prompts').innerHTML = ND.PROMPTS.map(p => `<button class="chip" data-prompt>${esc(p)}</button>`).join('');
    $('#prompts').hidden = false;
  } else {
    $('#prompts').hidden = true;
    let h = `<div class="msg me">${esc(e.text)}</div>`;
    if (ND.CRISIS.test(e.text) || (e.a && e.a.risk === 'crisis')) h += CRISIS_HTML;
    else if (ND.ABUSE.test(e.text)) h += SUPPORT_HTML;
    if (!e.a) h += `<div class="stage sstage" data-stage><span class="tag">Scanning</span></div><div class="thinking"><div class="dots"><i></i><i></i><i></i></div><span id="thinkTxt">${THINK[0]}</span></div>`;
    else h += anHTML(e);
    let crisisShown = ND.CRISIS.test(e.text);
    const lastAi = e.chat.map(m => m.role).lastIndexOf('assistant');
    e.chat.forEach((m, i) => {
      h += `<div class="msg ${m.role === 'user' ? 'me' : 'ai'}">${esc(m.content)}</div>`;
      if (m.role === 'user' && !crisisShown && ND.CRISIS.test(m.content)) { h += CRISIS_HTML; crisisShown = true; }
      if (i === lastAi && i === e.chat.length - 1) h += replyExtras(m.chips, m.tools);
    });
    if (e.a && !e.chat.length) h += replyExtras(Object.values(Mind.CHIPS));
    th.innerHTML = h;
    if (!e.a) { let k = 0; thinkTimer = setInterval(() => { const t = $('#thinkTxt'); if (!t) return clearInterval(thinkTimer); t.textContent = THINK[++k % THINK.length]; }, 1500); }
  }
  $('#inp').placeholder = e && e.a ? 'Reply, push back, or go deeper...' : 'Say it how it is. Messy is fine.';
}
function replyExtras(chips, tools) {
  const t = arr(tools).filter(id => TL[id]).slice(0, 2), c = arr(chips).slice(0, 4);
  return (t.length ? `<div class="stack" style="gap:8px;max-width:88%">${t.map(id => `<button class="shift" data-tool="${id}"><span class="ic">${groupIcon(id)}</span><span><b>${esc(TL[id].name)}</b> <span class="mute small">· ${esc(TL[id].time)}</span></span></button>`).join('')}</div>` : '')
    + (c.length ? `<div class="qr">${c.map(x => `<button class="chip" data-say="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : '');
}
function anHTML(e) {
  const a = e.a;
  const lvl = l => `<span class="bar"><i style="width:${Math.round(l * 100)}%"></i></span>`;
  return `<article class="an" id="an">
    <p class="hl">${esc(a.headline)}</p>
    ${a.heard ? `<p class="heard">${esc(a.heard)}</p>` : ''}
    ${arr(a.feelings).length ? `<div class="feel">${a.feelings.map(f => `<span>${esc(f)}</span>`).join('')}</div>` : ''}
    ${a.praise ? `<div class="praise">${I.spark}<span>${esc(a.praise)}</span></div>` : ''}
    ${a.connection ? `<p class="conn">${esc(a.connection)}</p>` : ''}
    <div class="chips">${a.patterns.map(p => `<span class="chip hotc">${esc(p.name)}</span>`).join('')}</div>
    <div class="sec"><h3>Brain at work · tap one to isolate it</h3>
      <div class="stage sstage" data-stage><span class="tag">Your brain on this</span></div>
      <div class="stack" style="gap:8px;margin-top:10px">${a.regions.map(r => `<button class="reg" data-reg="${esc(r.id)}" aria-pressed="false"><b>${esc(RG[r.id].name)}</b>${lvl(r.level)}<span class="role">${esc(r.role || RG[r.id].nick)}</span></button>`).join('')}</div></div>
    ${a.chemistry.length ? `<div class="sec"><h3>Chemistry</h3><div class="chem">${a.chemistry.map(c => `<span><b class="${c.direction}">${c.direction === 'up' ? '&#9650;' : '&#9660;'}</b>${esc(c.name)}</span>`).join('')}</div></div>` : ''}
    ${a.mechanism ? `<div class="sec"><h3>What's actually happening</h3><p>${esc(a.mechanism)}</p></div>` : ''}
    ${a.roots ? `<div class="sec"><h3>Where this might come from</h3>
      ${a.roots.belief ? `<p class="belief">The core belief this pattern often runs on: <b>"${esc(a.roots.belief)}"</b></p>` : ''}
      <div class="stack" style="gap:8px;margin-top:10px">${a.roots.possible.map((r, i) => { const f = (e.rootFit || {})[i]; return `<div class="root"><b>${esc(r.theme)}</b><p class="small mute">${esc(r.how)}</p><p class="rq">${esc(r.ask)}</p><div class="chips">${[['yes', 'That fits'], ['unsure', 'Not sure'], ['no', 'Not really']].map(([v, l]) => `<button class="chip" data-fit="${v}" data-ri="${i}" aria-pressed="${f === v}">${l}</button>`).join('')}</div></div>`; }).join('')}</div>
      <p class="small mute" style="margin:10px 0">Common origins, not claims about your life. Only you know your story.</p>
      <button class="btn" data-roots>${I.self} Explore where this comes from</button></div>` : ''}
    ${a.distortions.length ? `<div class="sec"><h3>Thinking traps spotted</h3><div class="stack" style="gap:8px">${a.distortions.map(d => `<div class="trap"><b>${esc(d.name)}</b>${d.quote ? `<q>${esc(d.quote)}</q>` : ''}<span class="small">${esc(d.fix)}</span></div>`).join('')}</div></div>` : ''}
    ${a.reframe.new ? `<div class="sec ref"><h3>Reframe</h3>${a.reframe.old ? `<p class="old">${esc(a.reframe.old)}</p>` : ''}<p class="new">${esc(a.reframe.new)}</p></div>` : ''}
    ${a.shifts.length ? `<div class="sec"><h3>Shift your state now</h3><div class="stack" style="gap:8px">${a.shifts.map(s => TL[s.tool] ? `<button class="shift" data-tool="${s.tool}"><span class="ic">${groupIcon(s.tool)}</span><span><b>${esc(s.title)}</b> <span class="mute small">· ${esc(TL[s.tool].time)}</span><br><span class="small mute">${esc(s.why)}</span></span></button>` : '').join('')}</div></div>` : ''}
    ${a.eyeOpener ? `<p class="eye"><b>Eye-opener:</b> ${esc(a.eyeOpener)}</p>` : ''}
    ${a.question ? `<button class="btn" data-q style="justify-content:flex-start;text-align:left;height:auto;padding:12px 16px">${esc(a.question)}</button>` : ''}
    <p class="small mute">${a.by === 'claude' ? 'Read by Claude' : 'Read by Neura\'s on-device engine'}</p>
    <div class="row"><button class="btn sm ghost" data-listen ${TTS ? '' : 'hidden'}>${I.speaker} Listen</button><button class="btn sm ghost" data-share>${I.share} Share</button><span class="spacer"></span><button class="btn sm ghost" data-del>Delete</button></div>
  </article>`;
}
$('#thread').addEventListener('click', e => {
  const r = e.target.closest('[data-reg]');
  if (r) {
    const on = r.getAttribute('aria-pressed') !== 'true';
    $$('#thread [data-reg]').forEach(b => b.setAttribute('aria-pressed', 'false'));
    const en = entry(cur);
    if (on) { r.setAttribute('aria-pressed', 'true'); bset({ [r.dataset.reg]: 1 }); } else if (en) bset(regMap(en.a));
    const st = $('#thread [data-stage]'); st && st.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
    return;
  }
  const say = e.target.closest('[data-say]'); if (say) { send(say.dataset.say); return; }
  const en = entry(cur); if (!en || !en.a) return;
  const fb = e.target.closest('[data-fit]');
  if (fb && en.a.roots) {
    const i = +fb.dataset.ri, v = fb.dataset.fit, rt = en.a.roots.possible[i]; if (!rt) return;
    en.rootFit = Object.assign({}, en.rootFit, { [i]: v });
    S.rootFits[rt.theme] = { fit: v, pattern: en.a.patterns[0].id, ts: Date.now() };
    $$(`#thread [data-ri="${i}"]`).forEach(b => b.setAttribute('aria-pressed', b === fb));
    saveEntry(en); save();
    toast(v === 'yes' ? 'Noted. Neura will connect future patterns to this.' : v === 'no' ? 'Got it. Neura won\'t suggest that again.' : 'That\'s okay. Not knowing is normal.');
    return;
  }
  if (e.target.closest('[data-roots]')) { const y = Object.entries(en.rootFit || {}).find(([, v]) => v === 'yes'); openRoots(en.id, y ? +y[0] : null); return; }
  if (e.target.closest('[data-q]')) { $('#inp').value = ''; $('#inp').placeholder = 'Answer: ' + en.a.question; $('#inp').focus(); return; }
  const lb = e.target.closest('[data-listen]');
  if (lb && TTS) { const a = en.a; TTS.speak([a.headline, a.heard, a.praise, a.mechanism, a.reframe.new ? 'Try this reframe: ' + a.reframe.new : ''].filter(Boolean).join(' ')).catch(() => {}); return; }
  const sb = e.target.closest('[data-share]');
  if (sb) { const a = en.a; shareOrCopy(`${a.headline}\n\nPatterns: ${a.patterns.map(p => p.name).join(', ')}\nBrain: ${a.regions.map(r => RG[r.id].name).join(', ')}\n\n${a.mechanism}\n\nReframe: ${a.reframe.new}\n\nFrom Neura`, 'My Neura read', sb); return; }
  if (e.target.closest('[data-del]')) {
    sheet(`<div class="bar-top"><h2>Delete this talk?</h2>${xBtn()}</div><p>It will be removed from this device${Store.Cloud.signedIn ? ' and your account' : ''}. Your XP and branches stay.</p><div class="row"><button class="btn hot" id="delY">Delete</button><button class="btn ghost" data-close>Keep it</button></div>`);
    $('#delY').onclick = () => {
      en.a.patterns.forEach(p => { if (S.patternCount[p.id]) S.patternCount[p.id]--; });
      en.a.regions.forEach(x => { if (S.regionHeat[x.id]) S.regionHeat[x.id] = Math.max(0, S.regionHeat[x.id] - x.level); });
      E = E.filter(x => x.id !== en.id); Store.deleteEntry(E, en.id); save(); cur = null; closeSheet(); renderTalk(); mountBrain($('#v-talk [data-stage]')); bset(null);
    };
  }
});
$('#prompts').addEventListener('click', e => { const b = e.target.closest('[data-prompt]'); if (!b) return; const i = $('#inp'); i.value = b.textContent + ' '; i.focus(); fit(); });
$('#newBtn').onclick = () => { cur = null; renderTalk(); mountBrain($('#v-talk [data-stage]')); bset(null); $('#inp').focus(); };
$('#pastBtn').onclick = () => pastSheet();
function pastSheet(filter = '') {
  const list = talks().filter(e => !filter || (e.text + ' ' + e.a.headline + ' ' + e.a.patterns.map(p => p.name).join(' ')).toLowerCase().includes(filter.toLowerCase())).reverse();
  const html = list.map(e => `<button data-open="${esc(e.id)}"><b>${esc(e.a.headline)}</b><small>${esc(fmtDate(e.ts))} · ${esc(e.a.patterns.map(p => p.name).join(', '))}</small></button>`).join('') || '<p class="mute">Nothing matches.</p>';
  if ($('#sheet').hidden || !$('#pastList')) {
    sheet(`<div class="bar-top"><h2>Your talks</h2>${xBtn()}</div><input type="text" id="pastQ" placeholder="Search your talks" value="${esc(filter)}"><div class="hist" id="pastList">${html}</div>`);
    $('#pastQ').oninput = ev => pastSheet(ev.target.value);
    $('#pastList').onclick = ev => { const b = ev.target.closest('[data-open]'); if (!b) return; cur = b.dataset.open; closeSheet(); go('talk'); };
  } else $('#pastList').innerHTML = html;
}
function fit() { const i = $('#inp'); i.style.height = 'auto'; i.style.height = Math.min(180, i.scrollHeight) + 'px'; try { localStorage.setItem(Store.K.draft, JSON.stringify(i.value)); } catch {} }
$('#inp').addEventListener('input', fit);
$('#inp').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && matchMedia('(hover: hover)').matches) { e.preventDefault(); $('#form').requestSubmit(); } });
$('#form').addEventListener('submit', e => { e.preventDefault(); const v = $('#inp').value.trim(); if (!v) return; $('#inp').value = ''; fit(); send(v); });
$('#inp').value = Store.LS.get(Store.K.draft, '') || '';

let sending = false;
async function send(text) {
  if (sending) return;
  const e = cur && entry(cur);
  sending = true; $('#send').disabled = true;
  try {
    if (AI.needsConsent()) await askConsent();
    if (e && e.a) await followUp(e, text); else await newEntry(text);
  }
  finally { sending = false; $('#send').disabled = false; }
}

/* ---------------- Claude (see js/ai.js); the on-device engine covers whenever Claude can't ---------------- */
let aiWarned = false;
function aiErr(e) {
  console.warn('Claude unavailable:', e && (e.code || e.message));
  if (!e || e.code === 'off') return;
  if (e.code === 'not_granted') { AI.setSample(null); setAINote(); return; }
  if (e.code === 'daily_limit') { toast('You have used today\'s Claude reads. Neura\'s on-device engine has you until tomorrow.'); return; }
  if (e.code === 'rate_limited') { toast('Claude is busy right now, so Neura\'s on-device engine read this one.'); return; }
  if (!aiWarned) { aiWarned = true; toast('Could not reach Claude, so Neura\'s on-device engine read this one.'); }
}
function setAINote() {
  const n = $('#aiNote'); if (!n) return;
  n.textContent = AI.preview ? 'Read by Claude. Your talks stay private to you.'
    : AI.on ? 'Read by Claude. What you write is sent securely for analysis and never stored on our servers.'
    : AI.cloud ? 'Read by Neura\'s on-device engine. Turn on Claude in You, Settings, for deeper reads.'
    : `Read by Neura's on-device engine. ${Store.Cloud.signedIn ? 'Saved privately to your account.' : 'Your words stay on your phone.'}`;
}
function askConsent() {
  return new Promise(res => {
    let done = false;
    const pick = v => { if (done) return; done = true; if (v) { S.ai = v; save(); } setAINote(); renderAISet(); closeSheet(); res(v); };
    sheet(`<div class="bar-top"><h2>Let Claude read you?</h2>${xBtn()}</div>
      <p>Neura's deepest reads are written by <b>Claude</b>, an AI made by Anthropic. When this is on, what you write in Neura, plus a short summary of your past patterns and goals, is sent securely to Anthropic so Claude can write your analysis, replies and plans.</p>
      <p class="small mute">It is not stored on Neura's servers, not sold, and not used for ads or tracking. You can switch it off any time in You, Settings. Off means Neura's on-device engine reads everything and nothing is sent to Anthropic.</p>
      <div class="stack" style="gap:8px"><button class="btn hot" id="aiYes">${I.spark} Use Claude</button><button class="btn ghost" id="aiNo">No thanks, use the on-device engine</button></div>`, () => pick(null));
    $('#aiYes').onclick = () => pick('on');
    $('#aiNo').onclick = () => pick('off');
  });
}
function renderAISet() {
  const box = $('#aiSet'); if (!box) return;
  if (AI.preview) { box.innerHTML = `<div class="set"><span><b>Analysis</b><br><span class="small mute">Claude reads your talks in this preview</span></span></div>`; return; }
  if (!AI.cloud) { box.innerHTML = ''; return; }
  const on = S.ai === 'on';
  box.innerHTML = `<div class="set"><span><b>Deep analysis by Claude</b><br><span class="small mute">${on ? 'On: what you write is sent securely to Claude (by Anthropic) for analysis' : 'Off: the on-device engine reads everything and nothing leaves your phone'}</span></span><button class="switch" role="switch" id="aiSw" aria-checked="${on}" aria-label="Deep analysis by Claude"></button></div>`;
}
async function newEntry(text) {
  const e = { id: 'e' + Date.now(), ts: Date.now(), text, a: null, chat: [] };
  E.push(e); cur = e.id;
  if (view !== 'talk') go('talk');
  renderTalk(); mountBrain($('#thread [data-stage]')); bscan(true);
  $('#thread [data-stage]').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  const t0 = Date.now();
  let a = null, local = null;
  try { local = Mind.analyze(text, { S, E, cur: e.id }); }
  catch (err) { console.error(err); }
  if (AI.on) {
    try { a = AI.fixAnalysis(await AI.askJSON(AI.P.analyze(text, { S, E, cur: e.id }), { tier: 'default', effort: 'medium' }), local, text); }
    catch (err) { aiErr(err); }
    if (a && !(a.patterns.length && a.regions.length)) a = null;
  }
  if (!a) { a = local; await wait(Math.max(0, 1900 - (Date.now() - t0))); }
  if (!a) { bscan(false); E = E.filter(x => x !== e); cur = null; renderTalk(); toast('Something went wrong reading that. Try saying it another way.'); return; }
  e.a = a;
  a.patterns.forEach(p => S.patternCount[p.id] = (S.patternCount[p.id] || 0) + 1);
  a.regions.forEach(r => S.regionHeat[r.id] = (S.regionHeat[r.id] || 0) + r.level);
  saveEntry(e);
  bscan(false);
  if (cur !== e.id) return;
  renderTalk(); mountBrain($('#thread [data-stage]')); bset(regMap(a), { spin: true });
  const an = $('#an'); an && an.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  addXP(30, talks().length === 1 ? 'First talk!' : 'Talked it through', 't');
}
async function followUp(e, text) {
  const firstFollow = !e.chat.length;
  e.chat.push({ role: 'user', content: text });
  renderTalk(); mountBrain($('#thread [data-stage]')); bset(regMap(e.a));
  const th = $('#thread');
  th.insertAdjacentHTML('beforeend', '<div class="msg ai" id="live"><span class="dots"><i></i><i></i><i></i></span></div>');
  const vw = $('#views'); vw.scrollTo({ top: vw.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
  let r = null;
  if (AI.on) {
    const live = $('#live');
    const show = t => { if (live && live.isConnected && t) live.textContent = t.replace(/\n?\s*TOOL:[\s\S]*$/i, ''); };
    try {
      const sp = AI.splitTool(await AI.ask(AI.P.chat(e, text, { S, E, cur: e.id }), { tier: 'default', effort: 'low', onText: show }));
      if (sp.text) r = { text: sp.text, chips: Object.values(Mind.CHIPS).filter(c => c !== text).slice(0, 3), tools: sp.tools };
    } catch (err) { aiErr(err); }
  }
  if (!r) await wait(650 + Math.min(900, text.length * 6));
  if (!r) try { r = Mind.reply(e, text, { S, E }); } catch (err) { console.error(err); r = { text: 'Say a little more about that? I want to make sure I follow.', chips: Object.values(Mind.CHIPS).slice(0, 3) }; }
  e.chat.push({ role: 'assistant', content: r.text, chips: r.chips || [], tools: r.tools || [] });
  saveEntry(e);
  if (cur === e.id && view === 'talk') { renderTalk(); mountBrain($('#thread [data-stage]')); bset(regMap(e.a)); vw.scrollTo({ top: vw.scrollHeight, behavior: reduce ? 'auto' : 'smooth' }); }
  if (firstFollow) addXP(10, 'Went deeper', 't'); else { touch(); save(); }
}

/* dictation: native plugin or browser speech, or Claude's when previewed inside Claude */
function setupMic() {
  if (!Dict) return;
  const m = $('#mic'); m.hidden = false; let base = '';
  const setState = st => { const on = st === 'listening'; m.classList.toggle('live', on); m.setAttribute('aria-label', on ? 'Stop dictation' : 'Dictate'); if (st === 'denied') { m.hidden = true; toast('Microphone access is off. You can turn it on in Settings.'); } };
  m.onclick = () => {
    if (m.classList.contains('live')) { Dict.stop(); return; }
    base = $('#inp').value.trim();
    Dict.start(t => { $('#inp').value = (base + ' ' + t).trim(); fit(); }, t => { base = (base + ' ' + t).trim(); $('#inp').value = base; fit(); }, setState)
      .catch(err => { setState('idle'); if (err && err.code === 'not_granted') { m.hidden = true; toast('Microphone access is off. You can turn it on in Settings.'); } });
  };
}

/* ---------------- tools ---------------- */
function toolStats() {
  return ND.TOOLS.map(t => { const l = S.toolLog.filter(x => x.id === t.id && x.before != null && x.after != null); const avg = l.length ? l.reduce((s, x) => s + (x.before - x.after), 0) / l.length : 0; return { id: t.id, name: t.name, n: l.length, avg }; })
    .sort((a, b) => b.avg - a.avg);
}
function renderTools() {
  const st = Object.fromEntries(toolStats().map(t => [t.id, t]));
  $('#toolList').innerHTML = ND.GROUPS.map(([g, label]) => `<div><h2 style="margin:6px 0 12px">${esc(label)}</h2><div class="tools">${ND.TOOLS.filter(t => t.group === g).map(t => `<button class="tool" data-tool="${t.id}"><span class="row" style="gap:10px;flex-wrap:nowrap"><span class="ic g-${g}">${I[g]}</span><span class="t">${esc(t.name)}</span></span><span class="m">${esc(firstSent(t.why))}</span><span class="row"><span class="small mute">${esc(t.time)}</span><span class="spacer"></span>${st[t.id].n ? `<span class="eff">${st[t.id].avg > 0 ? '-' + st[t.id].avg.toFixed(1) + ' intensity for you' : 'Used ' + st[t.id].n + 'x'}</span>` : ''}</span></button>`).join('')}</div></div>`).join('');
}
function rateUI(box, q, cb, skip = true) {
  box.innerHTML = `<div class="card stack"><label class="label" for="rate" style="margin:0">${esc(q)}</label><input type="range" id="rate" min="0" max="10" value="5"><div class="row"><span class="small mute">0 calm</span><span class="spacer"></span><b id="rateV" style="font:600 28px var(--head)">5</b><span class="spacer"></span><span class="small mute">10 intense</span></div><div class="row"><button class="btn hot" id="rateGo">Continue</button>${skip ? '<button class="btn ghost" id="rateSkip">Skip</button>' : ''}</div></div>`;
  $('#rate').oninput = ev => $('#rateV').textContent = ev.target.value;
  $('#rateGo').onclick = () => cb(+$('#rate').value);
  const s = $('#rateSkip'); if (s) s.onclick = () => cb(null);
}
function openTool(id) {
  const t = TL[id]; if (!t) return;
  const tok = ++runToken, st = { before: null };
  sheet(`<div class="bar-top"><h2>${esc(t.name)}</h2>${xBtn()}</div><p class="mute">${esc(t.why)}</p><div id="tb"></div><p class="small mute">Science: ${esc(t.src)}</p>`);
  const box = $('#tb');
  const finish = () => {
    if (tok !== runToken) return;
    rateUI(box, 'How intense does it feel now?', after => {
      S.toolLog.push({ id, ts: Date.now(), before: st.before, after });
      const drop = st.before != null && after != null ? st.before - after : null;
      box.innerHTML = `<div class="card stack" style="text-align:center"><p class="big">${drop != null && drop > 0 ? `${st.before} → ${after}` : 'Done'}</p><p>${drop > 0 ? `You just moved your state by ${drop} point${drop > 1 ? 's' : ''}. You did that, with your own body and brain.` : drop === 0 ? 'No change this time, and that is useful data too. Different tools fit different brains; try another.' : drop != null ? 'Higher than before. Sometimes noticing a feeling makes it louder first. Be gentle with yourself, or try a calming tool.' : 'Nice work showing up for yourself.'}</p><button class="btn hot" data-close>Finish</button></div>`;
      addXP(15, t.name, 'o');
    });
  };
  rateUI(box, 'How intense is what you are feeling right now?', v => { st.before = v; (RUN[t.type] || RUN.steps)(t, box, finish, tok); });
}
const RUN = {
  async breath(t, box, done, tok) {
    box.innerHTML = `<div class="orb" id="orb"></div><p class="big" id="ph">Get comfortable</p><p class="mute" style="text-align:center" id="rd">Round 1 of ${t.rounds}</p><div class="row" style="justify-content:center"><button class="btn ghost sm" id="skipB">I'm done</button></div>`;
    let stopped = false;
    $('#skipB').onclick = () => { stopped = true; done(); };
    const orb = $('#orb');
    await wait(1200);
    for (let r = 0; r < t.rounds; r++) {
      for (const [label, secs] of t.pattern) {
        if (tok !== runToken || stopped) return;
        $('#ph').textContent = label; $('#rd').textContent = `Round ${r + 1} of ${t.rounds}`;
        const sc = /inhale|top up|sniff/i.test(label) ? (/top up|sniff/i.test(label) ? 1 : 0.88) : /exhale/i.test(label) ? 0.55 : null;
        orb.style.transitionDuration = secs + 's'; if (sc) orb.style.transform = `scale(${sc})`;
        if (sc) Native.haptic('light');
        await wait(secs * 1000);
      }
    }
    if (tok === runToken && !stopped) done();
  },
  steps(t, box, done, tok) {
    let i = 0; const ans = {};
    const show = () => {
      if (tok !== runToken) return;
      const [q, key] = t.steps[i];
      box.innerHTML = `<div class="card stack"><div class="label" style="margin:0">Step ${i + 1} of ${t.steps.length}</div><p style="font:600 19px/1.35 var(--head)">${esc(q)}</p>${key ? `<textarea id="sa" placeholder="Type here (optional)">${esc(ans[key] || '')}</textarea>` : ''}<div class="row"><button class="btn hot" id="sn">${i + 1 < t.steps.length ? 'Next' : 'Finish'}</button>${i ? '<button class="btn ghost" id="sb">Back</button>' : ''}</div></div>`;
      const sa = $('#sa'); if (sa) setTimeout(() => sa.focus(), 50);
      $('#sn').onclick = () => { if (sa) ans[key] = sa.value; if (++i < t.steps.length) show(); else done(); };
      const sb = $('#sb'); if (sb) sb.onclick = () => { if (sa) ans[key] = sa.value; i--; show(); };
    };
    show();
  },
  label(t, box, done) {
    let fam = null, word = null;
    const show = () => {
      box.innerHTML = `<div class="card emo"><p style="font:600 19px var(--head)">${fam ? 'Which word fits best?' : 'Roughly, what family is it?'}</p>
        <div class="chips">${fam ? ND.EMOTIONS.find(f => f[0] === fam)[1].map(w => `<button class="chip" data-w="${w}" aria-pressed="${w === word}">${w}</button>`).join('') : ND.EMOTIONS.map(f => `<button class="chip" data-f="${f[0]}">${f[0]}</button>`).join('')}</div>
        ${word ? `<p class="big" style="text-align:left">"I notice I'm feeling ${esc(word)}."</p><p class="mute">Say it slowly, in your head or out loud. You just gave your prefrontal cortex a handle on the feeling.</p><button class="btn hot" id="ld">Done</button>` : ''}
        ${fam ? '<button class="btn ghost sm" id="lb">Back to families</button>' : ''}</div>`;
      box.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { fam = b.dataset.f; show(); });
      box.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { word = b.dataset.w; show(); });
      const lb = $('#lb'); if (lb) lb.onclick = () => { fam = null; word = null; show(); };
      const ld = $('#ld'); if (ld) ld.onclick = () => { S.labels[word] = (S.labels[word] || 0) + 1; done(); };
    };
    show();
  },
  reframe(t, box, done) {
    const F = [['sit', 'What happened? Just the facts.'], ['th', 'What thought popped into your head?'], ['fo', 'Evidence that supports the thought'], ['ag', 'Evidence against it, or what a friend would point out'], ['bal', 'A more balanced thought']];
    box.innerHTML = `<div class="card stack">${F.map(([k, q]) => `<label class="stack" style="gap:6px"><span class="label" style="margin:0">${q}</span><textarea id="rf-${k}" rows="2"></textarea></label>`).join('')}
      <div class="row"><button class="btn" id="rfAI">${I.spark} Suggest a balanced thought</button><button class="btn hot" id="rfD">Done</button></div></div>`;
    $('#rfAI').onclick = async () => {
      const g = k => $('#rf-' + k).value.trim();
      if (!g('th')) { $('#rf-th').focus(); toast('Write the thought first.'); return; }
      const b = $('#rfAI');
      const local = () => Mind.balance({ th: g('th'), ag: g('ag'), fo: g('fo') });
      if (!AI.on) { $('#rf-bal').value = local(); b.innerHTML = I.spark + ' Suggest again'; return; }
      b.disabled = true; b.textContent = 'Thinking...';
      try { $('#rf-bal').value = (await AI.ask(AI.P.balance({ sit: g('sit'), th: g('th'), fo: g('fo'), ag: g('ag') }), { tier: 'quick', effort: 'low' })).trim().replace(/^["“]|["”]$/g, ''); }
      catch (err) { aiErr(err); $('#rf-bal').value = local(); }
      if (!b.isConnected) return;
      b.disabled = false; b.innerHTML = I.spark + ' Suggest again';
    };
    $('#rfD').onclick = done;
  },
  dump(t, box, done) {
    box.innerHTML = `<div class="card stack"><label class="label" for="dmp" style="margin:0">Everything on your mind, one per line. Do not organise, just empty it.</label><textarea id="dmp" rows="7" placeholder="email Sara back&#10;rent&#10;that thing I said yesterday"></textarea><button class="btn hot" id="dmpGo">Sort it</button></div>`;
    $('#dmpGo').onclick = () => {
      const items = $('#dmp').value.split('\n').map(s => s.trim()).filter(Boolean);
      if (!items.length) { $('#dmp').focus(); return; }
      box.innerHTML = `<div class="card stack"><p style="font:600 19px var(--head)">${items.length} thing${items.length > 1 ? 's' : ''} out of your head. Which one would make the biggest difference?</p><div class="chips">${items.map((x, i) => `<button class="chip" data-i="${i}">${esc(x)}</button>`).join('')}</div><div id="dmpNext"></div></div>`;
      box.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
        box.querySelectorAll('[data-i]').forEach(c => c.setAttribute('aria-pressed', c === b));
        $('#dmpNext').innerHTML = `<label class="label" for="dmpS">The smallest next step for "${esc(items[+b.dataset.i])}"</label><input type="text" id="dmpS" placeholder="e.g. open the email and write one line"><div class="row" style="margin-top:12px"><button class="btn hot" id="dmpD">Done</button><button class="btn ghost" id="dmpC">${I.copy} Copy list</button></div>`;
        $('#dmpD').onclick = done; $('#dmpC').onclick = ev => copy(items.join('\n') + '\n\nNext step: ' + $('#dmpS').value, ev.currentTarget);
      });
    };
  },
  start(t, box, done, tok) {
    box.innerHTML = `<div class="card stack"><label class="stack" style="gap:6px"><span class="label" style="margin:0">What are you avoiding?</span><input type="text" id="s2t" placeholder="e.g. my essay"></label><label class="stack" style="gap:6px"><span class="label" style="margin:0">The tiniest first step (so small it feels silly)</span><input type="text" id="s2s" placeholder="e.g. open the doc and write the title"></label><button class="btn hot" id="s2g">Start 2 minutes</button></div>`;
    $('#s2g').onclick = () => {
      const step = $('#s2s').value.trim() || $('#s2t').value.trim() || 'the first step';
      timer(box, 120, `Just do: ${step}`, () => {
        box.innerHTML = `<div class="card stack" style="text-align:center"><p class="big">You started.</p><p>That was the hardest part. Progress releases dopamine, which is what makes the next bit easier. Keep the momentum?</p><div class="row" style="justify-content:center"><button class="btn hot" id="s2k">10 more minutes</button><button class="btn" id="s2d">I'm done</button></div></div>`;
        $('#s2k').onclick = () => timer(box, 600, `Keep going: ${step}`, done, tok);
        $('#s2d').onclick = done;
      }, tok);
    };
  },
  ifthen(t, box, done) {
    box.innerHTML = `<div class="card stack"><label class="stack" style="gap:6px"><span class="label" style="margin:0">When... (a specific moment or cue)</span><input type="text" id="it1" placeholder="e.g. I sit down at my desk after lunch"></label><label class="stack" style="gap:6px"><span class="label" style="margin:0">I will... (one concrete action)</span><input type="text" id="it2" placeholder="e.g. put my phone in the drawer and open the doc"></label><p class="big" style="text-align:left;font-size:20px" id="itS"></p><div class="row"><button class="btn hot" id="itD">Save my plan</button></div></div>`;
    const upd = () => { const a = $('#it1').value.trim(), b = $('#it2').value.trim(); $('#itS').textContent = a && b ? `When ${a}, I will ${b}.` : ''; };
    $('#it1').oninput = upd; $('#it2').oninput = upd;
    $('#itD').onclick = () => { const s = $('#itS').textContent; if (!s) { $('#it1').focus(); return; } S.plans.unshift({ s, ts: Date.now() }); S.plans = S.plans.slice(0, 12); done(); };
  },
  urge(t, box, done, tok) {
    const P = ['Where in your body do you feel the urge? Chest, throat, hands, stomach?', 'Breathe into that spot. You do not have to act, just watch.', 'Notice it shifting: stronger, weaker, moving?', 'Imagine riding it like a wave. It rises, peaks, and falls.', 'You are still here, still choosing. The urge is a visitor.', 'Almost there. Notice how much has changed since you started.'];
    box.innerHTML = `<svg class="wave" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path id="wv" fill="rgba(143,124,255,.25)" stroke="#8f7cff" stroke-width="2"/></svg><p class="big" id="up" style="font-size:20px">${P[0]}</p><p class="mute" style="text-align:center" id="ut">3:00</p><div class="row" style="justify-content:center"><button class="btn ghost sm" id="uD">Finish early</button></div>`;
    const t0 = Date.now(), dur = 180000; let stopped = false;
    $('#uD').onclick = () => { stopped = true; done(); };
    const step = () => {
      if (tok !== runToken || stopped || !$('#wv')) return;
      const el = Date.now() - t0, f = el / dur, peak = Math.sin(Math.PI * Math.min(1, f)) * 0.8 + 0.1;
      let d = 'M0 120'; for (let x = 0; x <= 400; x += 10) d += ` L${x} ${(120 - peak * 90 * (0.75 + 0.25 * Math.sin(x / 40 + el / 500))).toFixed(1)}`; d += ' L400 120 Z';
      $('#wv').setAttribute('d', d);
      $('#up').textContent = P[Math.min(P.length - 1, Math.floor(el / 30000))];
      const left = Math.max(0, Math.ceil((dur - el) / 1000)); $('#ut').textContent = Math.floor(left / 60) + ':' + pad(left % 60);
      if (el >= dur) { done(); return; }
      requestAnimationFrame(step);
    };
    step();
  },
  timer(t, box, done, tok) { timer(box, t.secs, t.id === 'cold' ? 'Splash cold water on your face, or hold something cold. Breathe slowly.' : 'Go. Leave your phone behind if you can.', done, tok); },
  script(t, box, done, tok) {
    let i = 0, auto = null; const each = Math.round(360000 / t.script.length);
    box.innerHTML = `<p class="big" id="scr" style="min-height:3.6em;display:grid;place-items:center">${esc(t.script[0])}</p><div class="bar ice"><i id="scrB" style="width:0%"></i></div><div class="row" style="justify-content:center"><button class="btn sm" id="scP">Next</button>${TTS ? `<button class="btn sm" id="scL">${I.speaker} Read it to me</button>` : ''}<button class="btn ghost sm" id="scD">Finish</button></div>`;
    const show = () => { if (tok !== runToken || !$('#scr')) return; $('#scr').textContent = t.script[i]; $('#scrB').style.width = (100 * (i + 1) / t.script.length) + '%'; };
    const next = () => { if (tok !== runToken) { clearInterval(auto); return; } if (++i >= t.script.length) { clearInterval(auto); done(); return; } show(); };
    show(); auto = setInterval(next, each);
    $('#scP').onclick = () => { clearInterval(auto); auto = setInterval(next, each); next(); };
    $('#scD').onclick = () => { clearInterval(auto); try { TTS && TTS.stop(); } catch {} done(); };
    const L = $('#scL'); if (L) L.onclick = () => { clearInterval(auto); TTS.onLine(({ line }) => { if (typeof line === 'number') { i = line; show(); } }); TTS.speak(t.script.map(text => ({ text, rate: 0.85 }))).catch(() => {}); };
  }
};
function timer(box, secs, label, done, tok) {
  let left = secs, paused = false; const c = 2 * Math.PI * 44;
  box.innerHTML = `<p class="big" style="font-size:20px">${esc(label)}</p><div class="ring">${ring(1, 200)}<b id="tv"></b></div><div class="row" style="justify-content:center"><button class="btn sm" id="tp">Pause</button><button class="btn ghost sm" id="tf">Finish early</button></div>`;
  const arc = box.querySelectorAll('.ring circle')[1];
  const draw = () => { $('#tv').textContent = Math.floor(left / 60) + ':' + pad(left % 60); arc.setAttribute('stroke-dashoffset', (c * (1 - left / secs)).toFixed(1)); };
  draw();
  const iv = setInterval(() => { if (tok !== runToken || !$('#tv')) { clearInterval(iv); return; } if (paused) return; left--; draw(); if (left <= 0) { clearInterval(iv); Native.haptic('medium'); done(); } }, 1000);
  $('#tp').onclick = ev => { paused = !paused; ev.currentTarget.textContent = paused ? 'Resume' : 'Pause'; };
  $('#tf').onclick = () => { clearInterval(iv); done(); };
}

/* ---------------- learn ---------------- */
function renderLearn() {
  $('#regionChips').innerHTML = ND.REGIONS.map(r => `<button class="chip" data-region="${r.id}" aria-pressed="${r.id === atlasSel}">${esc(cap(SH[r.id]))}</button>`).join('');
  renderRegionCard();
  $('#courseList').innerHTML = ND.COURSES.map(c => { const s = S.lessons[c.id], f = s === 'done' ? 1 : typeof s === 'number' ? s / (c.cards.length + 1) : 0;
    return `<button class="course" data-course="${c.id}"><span class="pr">${ring(f, 46, f === 1 ? '#5ff2cf' : '#8f7cff')}</span><span><b>${esc(c.title)}</b><br><span class="small mute">${c.mins} min · ${c.cards.length} cards + quiz${f === 1 ? ' · done' : ''}</span></span></button>`; }).join('');
  const seen = Object.keys(S.factsSeen).map(Number).filter(i => ND.FACTS[i]);
  $('#factList').innerHTML = seen.length ? seen.map(i => `<div class="card"><p style="font-weight:600">${esc(ND.FACTS[i][0])}</p><p class="small mute">${esc(ND.FACTS[i][1])}</p></div>`).join('') : '<p class="mute">Unlock one a day on Home. They pile up here.</p>';
}
function renderRegionCard() {
  const r = RG[atlasSel];
  $('#regionCard').innerHTML = `<div class="label">${Object.keys(S.atlas).length} of ${ND.REGIONS.length} regions explored</div><h2>${esc(r.name)}</h2><p style="font:600 18px var(--head);color:var(--mint);margin:6px 0 10px">${esc(r.nick)}</p><p>${esc(r.does)}</p><div class="label" style="margin-top:14px">In daily life</div><p>${esc(r.daily)}</p><div class="label" style="margin-top:14px">How to work with it</div><p>${esc(r.work)}</p>`;
}
function selectRegion(id) {
  atlasSel = id; const isNew = !S.atlas[id]; S.atlas[id] = 1; save(); if (isNew) checkAch();
  $$('#regionChips [data-region]').forEach(b => b.setAttribute('aria-pressed', b.dataset.region === id));
  renderRegionCard(); bset({ [id]: 1 });
}
$('#regionChips').addEventListener('click', e => { const b = e.target.closest('[data-region]'); if (b) { selectRegion(b.dataset.region); if (innerWidth < 900) $('#v-learn [data-stage]').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } });

function openCourse(id) {
  const c = CR[id]; if (!c) return;
  const total = c.cards.length + 1; let idx = typeof S.lessons[id] === 'number' ? Math.min(S.lessons[id], total - 1) : 0;
  const answers = {};
  sheet(`<div class="bar-top"><h2>${esc(c.title)}</h2>${xBtn()}</div><div class="stage sstage" data-stage></div>
    <div class="row"><button class="btn sm" id="cPrev">Back</button><span class="spacer"></span><span class="small mute" id="cPos"></span><span class="spacer"></span><button class="btn sm hot" id="cNext">Next</button></div>
    <div class="cards" id="cc">${c.cards.map(([t, b]) => `<div class="card stack"><h3 style="font-size:22px">${esc(t)}</h3><p>${esc(b)}</p></div>`).join('')}
    <div class="card stack quiz" id="qz"><h3 style="font-size:22px">Quick check</h3>${c.quiz.map(([q, opts], qi) => `<div class="stack" style="gap:8px"><p style="font-weight:600">${esc(q)}</p>${opts.map((o, oi) => `<button class="btn" data-q="${qi}" data-o="${oi}">${esc(o)}</button>`).join('')}<p class="small mute" id="qw${qi}"></p></div>`).join('')}<button class="btn hot" id="qDone" disabled>Finish lesson</button></div></div>`);
  mountBrain($('#pane [data-stage]'));
  const cc = $('#cc');
  const show = (i, smooth = true) => { idx = clamp(i, 0, total - 1); cc.scrollTo({ left: idx * cc.clientWidth, behavior: smooth && !reduce ? 'smooth' : 'auto' }); upd(); };
  const upd = () => {
    $('#cPos').textContent = `${idx + 1} / ${total}`;
    $('#cPrev').disabled = idx === 0; $('#cNext').disabled = idx === total - 1;
    bset(idx < c.cards.length ? c.cards[idx][2] : c.regions);
    if (S.lessons[id] !== 'done' && (typeof S.lessons[id] !== 'number' || idx > S.lessons[id])) { S.lessons[id] = idx; save(); }
  };
  let st = null;
  cc.addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(() => { const i = Math.round(cc.scrollLeft / cc.clientWidth); if (i !== idx) { idx = i; upd(); } }, 90); });
  $('#cPrev').onclick = () => show(idx - 1); $('#cNext').onclick = () => show(idx + 1);
  $('#pane').onkeydown = e => { if (e.key === 'ArrowRight') show(idx + 1); if (e.key === 'ArrowLeft') show(idx - 1); };
  $('#qz').addEventListener('click', e => {
    const b = e.target.closest('[data-q]'); if (!b) return; const qi = +b.dataset.q; if (qi in answers) return;
    const oi = +b.dataset.o, q = c.quiz[qi], ok = oi === q[2]; answers[qi] = ok;
    b.classList.add(ok ? 'ok' : 'no'); if (!ok) $(`#qz [data-q="${qi}"][data-o="${q[2]}"]`).classList.add('ok');
    $('#qw' + qi).textContent = (ok ? 'Correct. ' : 'Not quite. ') + q[3];
    Native.haptic(ok ? 'medium' : 'light');
    if (ok) { S.quizOK++; save(); }
    if (Object.keys(answers).length === c.quiz.length) $('#qDone').disabled = false;
  });
  $('#qDone').onclick = () => {
    const right = Object.values(answers).filter(Boolean).length, again = S.lessons[id] === 'done';
    S.lessons[id] = 'done'; closeSheet();
    addXP(again ? 5 : 25 + right * 5, again ? 'Lesson reviewed' : `Lesson complete (${right}/${c.quiz.length})`, 'l');
    if (view === 'learn') renderLearn();
  };
  setTimeout(() => show(idx, false), 30);
}

/* ---------------- you ---------------- */
function renderYou() {
  const L = level(), dec = talks(), s = streak();
  const pats = Object.entries(S.patternCount).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 6), pmax = pats.length ? pats[0][1] : 1;
  const heat = Object.entries(S.regionHeat).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 5), hmax = heat.length ? heat[0][1] : 1;
  const tod = { morning: 0, afternoon: 0, evening: 0, night: 0 };
  dec.filter(e => e.a.mood < 0 || e.a.patterns.some(p => p.id !== 'win' && p.id !== 'reflection')).forEach(e => tod[partOfDay(e.ts)]++);
  const tmax = Math.max(1, ...Object.values(tod)), peak = Object.entries(tod).sort((a, b) => b[1] - a[1])[0];
  const days = []; for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = dk(d); const dm = S.days[k] && S.days[k].mood; const em = dec.filter(e => dk(new Date(e.ts)) === k).map(e => e.a.mood); const m = dm != null ? dm : em.length ? em.reduce((a, b) => a + b, 0) / em.length : null; days.push([d, m]); }
  const ts = toolStats().filter(t => t.n), tsmax = Math.max(1, ...ts.map(t => Math.abs(t.avg)));
  const topTool = ts[0];
  $('#v-you').innerHTML = `
    <div class="prof"><span class="big-av">${esc((S.name || '').charAt(0).toUpperCase() || '✦')}</span><div style="flex:1"><h1 style="font-size:clamp(28px,6vw,38px)">${esc(S.name || 'You')}</h1><div class="small mute">Level ${L.i + 1} · ${esc(L.name)} · ${S.grow.k.length} branches</div><div class="bar" style="margin-top:8px;max-width:360px"><i style="width:${(100 * (S.xp - L.from) / (L.to - L.from)).toFixed(1)}%"></i></div><div class="small mute" style="margin-top:4px">${S.xp} XP${L.next ? ` · ${esc(L.next)} at ${L.to}` : ''}</div></div></div>
    <div class="stats">${[[dec.length, 'talks'], [s, `day streak · best ${S.best || 0}`], [S.toolLog.length, 'state shifts'], [doneCourses(), 'lessons done']].map(([n, l]) => `<div class="card stat"><b>${n}</b><span>${l}</span></div>`).join('')}</div>
    <div class="sec-h"><h2>Your <em>patterns</em></h2></div>
    <div class="atlas">
      <div class="stage astage" data-stage><span class="tag">Your brain map: where your talks light up</span></div>
      <div class="card stack">
        <div><h3>Most active for you</h3><p class="small mute" style="margin-top:4px">Summed across every talk. Your brain's personal weather pattern.</p></div>
        ${heat.length ? heat.map(([id, v]) => `<div class="hbar"><span>${esc(cap(SH[id]))}</span><span class="bar"><i style="width:${(100 * v / hmax).toFixed(0)}%"></i></span><em>${v.toFixed(1)}</em></div>`).join('') : '<p class="mute">Talk through a few thoughts and your map fills in here.</p>'}
        ${heat.length ? `<p class="small">Your ${esc(RG[heat[0][0]].nick.toLowerCase().replace(/^the /, ''))} (${esc(SH[heat[0][0]])}) is doing the most work. <button class="btn sm ghost" data-reg-info="${heat[0][0]}">What that means</button></p>` : ''}
      </div>
    </div>
    <div class="grid2" style="margin-top:16px">
      <div class="card"><h3>What comes up most</h3>${pats.length ? pats.map(([id, n]) => `<div class="hbar"><span>${esc(PT[id] ? PT[id].name : id)}</span><span class="bar"><i style="width:${(100 * n / pmax).toFixed(0)}%"></i></span><em>${n}</em></div>`).join('') : '<p class="mute" style="margin-top:8px">Nothing yet. Your first talk starts the map.</p>'}</div>
      <div class="card"><h3>When tough patterns show up</h3>${Object.entries(tod).map(([k, v]) => `<div class="hbar"><span>${cap(k)}</span><span class="bar ice"><i style="width:${(100 * v / tmax).toFixed(0)}%"></i></span><em>${v}</em></div>`).join('')}<p class="small mute">${peak[1] > 1 ? `Most of your hard moments land in the ${peak[0]}. Plan a reset tool for that time.` : 'A timing pattern appears after a few talks.'}</p></div>
      <div class="card"><h3>Mood, last 14 days</h3><div class="mood14" style="margin-top:12px">${days.map(([d, m]) => m == null ? `<i class="na" title="${esc(dk(d))}: no data"></i>` : `<i title="${esc(dk(d))}: ${m.toFixed(1)}" style="height:${(15 + (m + 2) * 21).toFixed(0)}%;background:${m >= 1 ? 'var(--amber)' : m <= -1 ? '#6a78c9' : 'var(--violet)'}"></i>`).join('')}</div><div class="row small mute" style="margin-top:6px"><span>2 weeks ago</span><span class="spacer"></span><span>today</span></div></div>
      <div class="card"><h3>Tools that work for you</h3>${ts.length ? ts.slice(0, 5).map(t => `<div class="hbar"><span>${esc(t.name)}</span><span class="bar"><i style="width:${Math.max(4, 100 * t.avg / tsmax).toFixed(0)}%;background:var(--mint)"></i></span><em>${t.avg > 0 ? '-' : ''}${Math.abs(t.avg).toFixed(1)}</em></div>`).join('') + `<p class="small mute">Average drop in intensity, out of 10. ${topTool && topTool.avg > 0 ? esc(topTool.name) + ' is your strongest so far.' : ''}</p>` : '<p class="mute" style="margin-top:8px">Rate before and after a tool and Neura learns what works for your brain.</p>'}</div>
    </div>
    <div class="card stack" style="margin-top:16px" id="deepCard"></div>
    <div class="card stack" style="margin-top:16px"><div class="row"><h3>Where your patterns come from</h3><span class="spacer"></span><button class="btn sm" id="rootNew">${I.self} Explore one</button></div>
      ${S.roots.length ? S.roots.map(r => `<div class="root"><b>"${esc(r.belief)}"</b><span class="small mute">${esc(PT[r.pattern] ? PT[r.pattern].name : r.pattern)} · ${esc(fmtDate(r.ts))}</span><p class="small">${esc(r.learned)}</p><p class="small"><b>Then:</b> ${esc(r.protected)}</p><p class="small"><b>Now:</b> ${esc(r.now)}</p><div class="row"><button class="btn sm ghost" data-rdel="${esc(r.id)}">Delete</button></div></div>`).join('') : '<p class="mute">Explore where a pattern started: the belief underneath it, how it once protected you, and why it does not have to run the show now.</p>'}
    </div>
    ${S.plans.length ? `<div class="card" style="margin-top:16px"><h3>Your if-then plans</h3><div class="stack" style="gap:8px;margin-top:10px">${S.plans.map(p => `<p class="trap">${esc(p.s)}</p>`).join('')}</div></div>` : ''}
    <div class="sec-h"><h2>Badges</h2><span class="small mute">${Object.keys(S.ach).length} of ${ACH.length}</span></div>
    <div class="badges">${ACH.map(([id, n, d]) => `<div class="badge ${S.ach[id] ? '' : 'off'}">${I.medal}<b>${esc(n)}</b><span class="mute">${esc(d)}</span></div>`).join('')}</div>
    <div class="sec-h"><h2>Settings</h2></div>
    <div class="card">
      <div class="set"><label for="setName"><b>Your name</b></label><input type="text" id="setName" value="${esc(S.name)}" autocomplete="given-name" style="max-width:200px"></div>
      <div class="set"><span><b>Coaching style</b><br><span class="small mute">How Neura pushes back</span></span><div class="chips"><button class="chip" data-style="gentle" aria-pressed="${S.style !== 'direct'}">Gentle</button><button class="chip" data-style="direct" aria-pressed="${S.style === 'direct'}">Straight talk</button></div></div>
      <div class="set" style="grid-template-columns:1fr"><span><b>What you're working on</b></span><div class="chips" id="setGoals">${ND.GOALS.map(g => `<button class="chip" data-goal="${esc(g)}" aria-pressed="${S.goals.includes(g)}">${esc(g)}</button>`).join('')}</div></div>
      <div id="remindSet"></div>
      <div id="aiSet"></div>
    </div>
    <div class="sec-h"><h2>Your data</h2></div>
    <div class="card stack" id="syncCard"></div>
    <div class="card" style="margin-top:14px">
      <div class="set"><span><b>Privacy policy</b></span><button class="btn sm ghost" data-doc="privacy">Read</button></div>
      <div class="set"><span><b>Terms of use</b></span><button class="btn sm ghost" data-doc="terms">Read</button></div>
      ${CFG.SUPPORT_EMAIL ? `<div class="set"><span><b>Help and feedback</b></span><a class="btn sm ghost" href="mailto:${esc(CFG.SUPPORT_EMAIL)}">Email us</a></div>` : ''}
      <div class="set"><span><b>Reset everything</b><br><span class="small mute">Start fresh${Store.Cloud.signedIn ? '. Clears your account too, and keeps you signed in' : ' on this device'}</span></span><button class="btn sm ghost" id="rst">Reset</button></div>
      ${Store.Cloud.signedIn ? `<div class="set"><span><b>Delete my account</b><br><span class="small mute">Removes your account and every bit of your data</span></span><button class="btn sm ghost" id="delAcct">Delete</button></div>` : ''}
    </div>
    <p class="small mute" style="margin-top:16px">Neura is a learning and self-reflection tool built on mainstream neuroscience and psychology. It is not therapy, diagnosis or medical advice. If you are struggling a lot or thinking about hurting yourself, contact a professional or a crisis line: 988 in the US and Canada, 116 123 in the UK and Ireland, 14416 in India, or findahelpline.com anywhere.</p>
    <p class="small mute" style="margin-top:8px">Neura 1.0</p>`;
  renderDeep(); renderRemind(); renderAISet(); renderSync();
}
function renderRemind() {
  const box = $('#remindSet'); if (!box) return;
  if (!Native.canRemind()) { box.innerHTML = `<div class="set"><span><b>Daily reminder</b><br><span class="small mute">Available in the iPhone and Android app</span></span></div>`; return; }
  box.innerHTML = `<div class="set"><span><b>Daily nudge</b><br><span class="small mute">A short, personal reminder each day you haven't shown up yet</span></span><button class="switch" role="switch" id="remSw" aria-checked="${!!S.remind.on}" aria-label="Daily nudge"></button></div>
    ${S.remind.on ? `<div class="set"><label for="remT"><b>Time</b></label><input type="time" id="remT" value="${esc(S.remind.time)}" style="max-width:140px"></div>` : ''}`;
}
async function toggleRemind() {
  if (!S.remind.on) {
    const ok = await Native.remindPermission();
    if (!ok) { toast('Notifications are off for Neura. Turn them on in Settings.'); return; }
    S.remind.on = true;
  } else S.remind.on = false;
  save(); renderRemind(); planReminders();
  if (S.remind.on) toast(`Nudge set for ${S.remind.time}.`);
}
function renderSync() {
  const box = $('#syncCard'); if (!box) return;
  const C = Store.Cloud, A = Store.Account, mode = A.required ? A.mode : 'off';
  let html;
  if (mode === 'cloud') {
    const st = { syncing: 'Syncing...', ok: C.lastSync ? 'Synced ' + ago(C.lastSync) + '.' : 'Synced.', offline: 'Offline. Will sync when you are back online.', error: 'Could not sync: ' + C.error }[C.status] || '';
    html = `<div><h3>Your account</h3><p class="small mute" style="margin-top:4px">Signed in with ${AUTH_NAME[C.provider] || 'email'}${C.email ? ` as <b>${esc(C.email)}</b>` : ''}. ${esc(st)}</p></div>
      <div class="row"><button class="btn sm" id="syncNow">Sync now</button><button class="btn sm ghost" id="signOut">Sign out</button></div>`;
  } else if (mode === 'claude') {
    html = `<div><h3>Your account</h3><p class="small mute" style="margin-top:4px">Signed in with your Claude account. Your data is saved privately to it and on this device.</p></div><div class="row"><button class="btn sm ghost" id="signOut">Sign out</button></div>`;
  } else if (mode === 'none') {
    html = `<div><h3>Your account</h3><p class="small mute" style="margin-top:4px">Accounts are coming soon. Until then, your data is saved on this device only, so export a backup now and then.</p></div>`;
  } else {
    html = `<div><h3>Backup</h3><p class="small mute" style="margin-top:4px">Your data is saved on this device. Export a backup file now and then so you never lose your growth.</p></div>`;
  }
  box.innerHTML = html + `<div class="row"><button class="btn sm ghost" id="expData">${I.share} Export backup</button><button class="btn sm ghost" id="impData">Import backup</button><input type="file" id="impFile" accept="application/json,.json" hidden></div>`;
}
Store.Cloud.on(() => { if (view === 'you') renderSync(); });
function exportData() {
  const text = JSON.stringify({ app: 'neura', v: 2, exported: new Date().toISOString(), state: S, entries: E });
  if (Native.isNative) { shareOrCopy(text, 'Neura backup'); return; }
  try {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = `neura-backup-${dk()}.json`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000); toast('Backup saved to your downloads.');
  } catch { copy(text); }
}
function importData(file) {
  const rd = new FileReader();
  rd.onload = () => {
    let d; try { d = JSON.parse(rd.result); } catch { toast('That file is not a Neura backup.'); return; }
    if (!d || !d.state || !Array.isArray(d.entries)) { toast('That file is not a Neura backup.'); return; }
    sheet(`<div class="bar-top"><h2>Restore this backup?</h2>${xBtn()}</div><p>It has ${d.entries.filter(e => e && e.a).length} talks and ${(d.state.grow && d.state.grow.k ? d.state.grow.k.length : 0)} branches. It replaces what is on this device now.</p><div class="row"><button class="btn hot" id="impY">Restore</button><button class="btn ghost" data-close>Cancel</button></div>`);
    $('#impY').onclick = () => {
      S = Object.assign(defState(), d.state, { onboarded: true }); E = d.entries.filter(e => e && e.id && e.ts);
      if (Store.Cloud.signedIn) S.owner = Store.Cloud.uid; else delete S.owner;
      migrate(); save(); Store.LS.set(Store.K.entries, E); E.forEach(e => { Store.Cloud.putEntry(e); Store.Claude.put(e.id, e); });
      closeSheet(); toast('<b>Restored.</b> Welcome back.'); refresh();
    };
  };
  rd.readAsText(file);
}
async function showDoc(which) {
  const url = which === 'terms' ? CFG.TERMS_URL : CFG.PRIVACY_URL;
  if (!url) return;
  if (/^https?:/i.test(url)) { window.open(url, '_blank', 'noopener'); return; }
  try {
    const res = await fetch(url); if (!res.ok) throw new Error('missing'); const html = await res.text();
    const doc = new DOMParser().parseFromString(html, 'text/html'); const main = doc.querySelector('main') || doc.body;
    main.querySelectorAll('script,style,link').forEach(x => x.remove());
    main.querySelectorAll('[data-cfg]').forEach(el => { const v = CFG[el.dataset.cfg]; if (v) { el.textContent = v; if (el.tagName === 'A') el.href = 'mailto:' + v; } });
    sheet(`<div class="bar-top"><span class="spacer"></span>${xBtn()}</div><div class="stack doc">${main.innerHTML}</div>`);
  } catch { window.open(url, '_blank', 'noopener'); }
}
function wipeAndRestart() {
  E = []; S = defState(); cur = null;
  if (Store.Account.mode === 'cloud' && Store.Cloud.signedIn) S.owner = Store.Cloud.uid;
  closeSheet();
  if (needGate()) { Native.cancelReminders(); go('home', false); gate(); } else onboard();
}
$('#v-you').addEventListener('click', async e => {
  const ri = e.target.closest('[data-reg-info]'); if (ri) { regionSheet(ri.dataset.regInfo); return; }
  if (e.target.closest('#rootNew')) { pickRootPattern(); return; }
  const rd = e.target.closest('[data-rdel]'); if (rd) { S.roots = S.roots.filter(r => r.id !== rd.dataset.rdel); save(); renderYou(); mountBrain($('#v-you [data-stage]')); brainFor('you'); return; }
  const st = e.target.closest('[data-style]'); if (st) { S.style = st.dataset.style; save(); $$('#v-you [data-style]').forEach(b => b.setAttribute('aria-pressed', b === st)); return; }
  const gl = e.target.closest('[data-goal]'); if (gl) { const g = gl.dataset.goal; S.goals = S.goals.includes(g) ? S.goals.filter(x => x !== g) : [...S.goals, g]; save(); gl.setAttribute('aria-pressed', S.goals.includes(g)); return; }
  if (e.target.closest('#remSw')) { toggleRemind(); return; }
  if (e.target.closest('#aiSw')) {
    if (S.ai === 'on') { S.ai = 'off'; save(); renderAISet(); setAINote(); toast('Claude is off. Neura\'s on-device engine reads your talks now.'); }
    else if ((await askConsent()) === 'on') toast('Claude is on. Your next talk gets the deep read.');
    return;
  }
  const doc = e.target.closest('[data-doc]'); if (doc) { showDoc(doc.dataset.doc); return; }
  if (e.target.closest('#expData')) { exportData(); return; }
  if (e.target.closest('#impData')) { const f = $('#impFile'); f.value = ''; f.onchange = () => f.files[0] && importData(f.files[0]); f.click(); return; }
  if (e.target.closest('#syncNow')) { Store.Cloud.sync(); return; }
  if (e.target.closest('#signOut')) { Store.Account.mode === 'none' ? doSignOut() : signOutSheet(); return; }
  if (e.target.closest('#rst')) {
    sheet(`<div class="bar-top"><h2>Reset everything?</h2>${xBtn()}</div><p>This deletes your talks, growth, streak, XP and settings on this device${Store.Cloud.signedIn ? ' and in your account' : Store.Claude.ready ? ' and in your Claude account' : ''}. It cannot be undone.</p><div class="row"><button class="btn hot" id="rstGo">Yes, delete it all</button><button class="btn" data-close>Cancel</button></div>`);
    $('#rstGo').onclick = async () => { $('#rstGo').disabled = true; await Promise.allSettled([Store.wipeAll(E), AI.forget()]); wipeAndRestart(); };
    return;
  }
  if (e.target.closest('#delAcct')) {
    sheet(`<div class="bar-top"><h2>Delete your account?</h2>${xBtn()}</div><p>This permanently deletes your account and everything in it, on every device: talks, growth, goals, streaks and settings. It cannot be undone.</p><div class="row"><button class="btn hot" id="delGo">Delete my account</button><button class="btn" data-close>Cancel</button></div>`);
    $('#delGo').onclick = async () => {
      $('#delGo').disabled = true; $('#delGo').textContent = 'Deleting...';
      try { await Store.Cloud.wipeRemote(); await Store.Cloud.deleteAccount(); }
      catch (err) { $('#delGo').disabled = false; $('#delGo').textContent = 'Delete my account'; toast('Could not reach the server. Check your connection and try again.'); return; }
      await Promise.allSettled([Store.wipeAll(E), AI.forget()]); wipeAndRestart(); toast('Your account and data are deleted.');
    };
  }
});
$('#v-you').addEventListener('change', e => {
  if (e.target.id === 'setName') { S.name = e.target.value.trim().slice(0, 40); save(); renderTop(); }
  if (e.target.id === 'remT' && e.target.value) { S.remind.time = e.target.value; save(); planReminders(); toast(`Nudge moved to ${S.remind.time}.`); }
});
function renderDeep() {
  const d = $('#deepCard'); if (!d) return;
  const r = S.deep && S.deep.r, n = talks().length;
  d.innerHTML = `<div class="row"><h3>Deep pattern read</h3><span class="spacer"></span><button class="btn sm hot" id="deepGo" ${n < 3 ? 'disabled' : ''}>${I.spark} ${r ? 'Refresh' : 'Read my patterns'}</button></div>
    ${r ? `<p class="hl" style="font:600 22px/1.2 var(--head)">${esc(r.title)}</p><p>${esc(r.summary)}</p>
      ${arr(r.loops).map(l => `<div class="trap"><b>${esc(l.name)}</b><p class="small" style="margin-top:4px"><b>Trigger:</b> ${esc(l.trigger)}</p><p class="small"><b>In the brain:</b> ${esc(l.brain)}</p><p class="small"><b>Breaker:</b> ${esc(l.breaker)}</p></div>`).join('')}
      ${arr(r.strengths).length ? `<p><b>Strengths you show:</b> ${esc(arr(r.strengths).join(', '))}</p>` : ''}
      ${r.blindspot ? `<p class="conn">${esc(r.blindspot)}</p>` : ''}
      ${r.experiment ? `<div><div class="label">Your 7-day experiment: ${esc(r.experiment.title)}</div><ol style="margin:0;padding-left:20px">${arr(r.experiment.days).map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>` : ''}
      <p class="small mute">Read on ${esc(fmtDate(S.deep.ts))}</p>`
    : `<p class="mute">Neura connects the dots across all your talks: your core loops, what sets them off, your strengths, and a 7-day experiment to rewire the biggest one.</p>${n < 3 ? `<p class="small mute">Unlocks after 3 talks. ${3 - n} to go.</p>` : ''}`}`;
  const g = $('#deepGo'); if (g) g.onclick = deepRead;
}
async function deepRead() {
  const g = $('#deepGo'); g.disabled = true; g.textContent = 'Connecting the dots...';
  bscan(true);
  let r = null;
  if (AI.on && talks().length >= 3) {
    try { r = AI.fixDeep(await AI.askJSON(AI.P.deep({ S, E }), { tier: 'complex', effort: 'medium' })); }
    catch (err) { aiErr(err); }
  }
  if (!r) { await wait(1800); r = Mind.deep({ S, E }); }
  bscan(false); bset(heatMap());
  if (!r) { toast('Not enough patterns yet. Keep talking it through.'); if (view === 'you') renderDeep(); return; }
  const first = !S.deep;
  S.deep = { ts: Date.now(), r }; save();
  if (first) addXP(20, 'Deep pattern read', 't');
  if (view === 'you') renderDeep();
}

/* ---------------- goals ---------------- */
const pday = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const addDays = (n, from = new Date()) => { const d = new Date(from); d.setDate(d.getDate() + n); return dk(d); };
const daysLeft = g => Math.round((pday(g.due) - pday(dk())) / 864e5);
const fmtDay = s => s ? pday(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';
const HZ = { week: ['This week', 7], month: ['This month', 30], year: ['This year', 365] };
const gProg = g => { const m = g.milestones; return m.length ? m.filter(x => x.done).length / m.length : 0; };
const activeGoals = () => S.goalList.filter(g => !g.done).sort((a, b) => pday(a.due) - pday(b.due));
const goal = id => S.goalList.find(g => g.id === id);
const CHEM_COL = { Dopamine: '#8f7cff', Noradrenaline: '#ffbf73', Serotonin: '#7cc4ff', Oxytocin: '#ff7eb0', Endorphins: '#5ff2cf', Cortisol: '#aaa5cf' };
const CHEM_REG = { Dopamine: { brainstem: 1, striatum: 1 }, Noradrenaline: { brainstem: 1, pfc: .6, thalamus: .5 }, Serotonin: { brainstem: .9, ofc: .5, pcc: .4 }, Oxytocin: { hypothalamus: 1, amygdala: .4 }, Endorphins: { hypothalamus: .9, brainstem: .6, insula: .5 }, Cortisol: { hypothalamus: 1, amygdala: .7, hippocampus: .4 } };
const CHEM_SRC = { Dopamine: 'Made in the midbrain (VTA), released into the striatum', Noradrenaline: 'Made in the brainstem (locus coeruleus)', Serotonin: 'Made in the brainstem (raphe nuclei)', Oxytocin: 'Made in the hypothalamus', Endorphins: 'Released from the pituitary, below the hypothalamus', Cortisol: 'Triggered by the hypothalamus, released by the adrenal glands' };
const goalBrain = () => bset({ pfc: .95, striatum: .9, brainstem: .55, ofc: .6 });
const IDENTITY = { fitness: 'I am becoming someone who moves, even on tired days.', learning: 'I am becoming someone who learns a little every day.', making: 'I am becoming someone who finishes and ships.', money: 'I am becoming someone who is calm and in charge of my money.', quitting: 'I am becoming someone who is in charge of my habits, not the other way round.', social: 'I am becoming someone who reaches out first.' };
function peakTime(pid) {
  const c = {}; E.filter(e => e.a && e.a.patterns.some(p => p.id === pid)).forEach(e => { const t = partOfDay(e.ts); c[t] = (c[t] || 0) + 1; });
  const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return top && top[1] >= 2 ? top[0] : null;
}
function spreadDates(n, due) {
  const a = pday(dk()), b = pday(due), span = Math.max(1, (b - a) / 864e5);
  return Array.from({ length: n }, (_, i) => addDays(Math.max(1, Math.round(span * (i + 1) / n))));
}
function localPlan(t, hz, due) {
  const gk = Mind.goalKind(t);
  const mine = Object.entries(S.patternCount).filter(([id, n]) => ND.GOAL_OBS[id] && n > 0).sort((a, b) => b[1] - a[1]).map(([id]) => id);
  const ids = [...new Set([...mine, 'procrastination', 'motivation', 'selfcriticism'])].filter(id => ND.GOAL_OBS[id]).slice(0, gk ? 2 : 3);
  const obstacles = ids.map(id => { const [name, when, brain, ifthen, backup] = ND.GOAL_OBS[id], pk = peakTime(id);
    return { name, pattern: S.patternCount[id] ? PT[id].name : '', when: pk ? `${when}. Your ${PT[id].name.toLowerCase()} shows up most in the ${pk}.` : when, brain, ifthen, backup, hits: 0 }; });
  if (gk) { const [name, when, brain, ifthen, backup] = gk[2]; obstacles.unshift({ name, pattern: '', when, brain, ifthen, backup, hits: 0 }); }
  const T = Mind.milestonesFor(t, hz);
  const dates = spreadDates(T.length, due);
  return { title: t, identity: (gk && IDENTITY[gk[0]]) || 'I am becoming someone who follows through, even on the days it is hard.',
    milestones: T.map((x, i) => ({ t: x, due: dates[i] })), obstacles,
    chemistry: ND.CHEM_PLAY.map(([chem, lever, how, why]) => ({ chem, lever, how, why })),
    first: gk ? gk[3] : 'Take 2 minutes right now: write down exactly when and where your first session will happen, and put it in your calendar.',
    rehearsal: `Close your eyes for 30 seconds. Picture the exact moment you sit down to work on "${t}": where you are, what time it is. Feel the first bit of resistance${obstacles[0] ? ` (${obstacles[0].name.toLowerCase()})` : ''}, and watch yourself use your if-then plan anyway. Notice how good the first five minutes of progress feel.`,
    rewards: gk ? gk[4] : ['A favourite drink or snack', 'An episode of something you love', 'A small thing you have wanted for a while'],
    ritual: 'Every Sunday, 5 minutes: tick off what you did, see which obstacle showed up, and adjust one if-then plan.' };
}
function planHTML(g, live) {
  const p = g.plan || g;
  const ms = g.milestones || p.milestones;
  return `<article class="an">
    <p class="hl">${esc(g.title || p.title)}</p>
    ${p.identity ? `<p class="conn">${esc(p.identity)}</p>` : ''}
    <div class="sec"><h3>Where you'll likely slip, and your plan</h3><div class="stack" style="gap:8px">${p.obstacles.map((o, i) => `<div class="root"><b>${esc(o.name)}</b><span class="small mute">${o.pattern ? 'From your ' + esc(o.pattern.toLowerCase()) + ' pattern · ' : ''}${esc(o.when)}</span><p class="small">${esc(o.brain)}</p><p class="ifthen">${esc(o.ifthen)}</p>${o.backup ? `<p class="small"><b>If it happens anyway:</b> ${esc(o.backup)}</p>` : ''}${live ? `<div class="row"><button class="btn sm ghost" data-slip="${i}">This happened</button>${o.hits ? `<span class="small mute">Showed up ${o.hits}x</span>` : ''}</div>` : ''}</div>`).join('')}</div></div>
    <div class="sec"><h3>Milestones</h3>${live ? `<div class="stack" style="gap:8px">${ms.map(m => `<label class="ms ${m.done ? 'done' : ''}"><input type="checkbox" data-ms="${esc(m.id)}" ${m.done ? 'checked' : ''}><span>${esc(m.t)}</span><small class="mute">${esc(fmtDay(m.due))}</small></label>`).join('')}</div>` : `<ol class="mlist">${ms.map(m => `<li>${esc(m.t)} <span class="mute small">· ${esc(fmtDay(m.due))}</span></li>`).join('')}</ol>`}</div>
    <div class="sec"><h3>Brain chemistry playbook</h3><p class="small mute" style="margin-bottom:10px">You can't dial hormones up and down, but behaviour reliably nudges them. These levers have real evidence. Tap one to see where it is made.</p><div class="stack" style="gap:8px">${p.chemistry.map(c => `<button class="chemc" data-chem="${esc(c.chem)}"><span class="cdot" style="background:${CHEM_COL[c.chem]};color:${CHEM_COL[c.chem]}"></span><span><b>${esc(c.chem)}: ${esc(c.lever)}</b><br><span class="small">${esc(c.how)}</span><br><span class="small mute">${esc(c.why)}</span></span></button>`).join('')}</div></div>
    <div class="sec"><h3>Your 2-minute start</h3><p>${esc(p.first)}</p></div>
    <div class="sec"><h3>Mental rehearsal</h3><p>${esc(p.rehearsal)}</p>${TTS ? `<button class="btn sm ghost" data-rehearse style="margin-top:8px">${I.speaker} Guide me through it</button>` : ''}</div>
    <div class="sec"><h3>Rewards you can roll for</h3><div class="chips">${p.rewards.map(r => `<span class="chip">${esc(r)}</span>`).join('')}</div><p class="small mute" style="margin-top:8px">Each milestone gives you a 1-in-2 chance to unlock one. The uncertainty is the point: it keeps your dopamine system curious.</p></div>
    <div class="sec"><h3>Weekly ritual</h3><p>${esc(p.ritual)}</p></div>
  </article>`;
}
const GTHINK = ['Reading your patterns', 'Running a pre-mortem: imagining this goal failed, and why', 'Writing if-then plans for your weak spots', 'Designing your brain chemistry playbook', 'Spacing out milestones'];
function goalWizard(prefill = '') {
  const n = talks().length;
  let hz = 'month';
  sheet(`<div class="bar-top"><h2>New goal</h2>${xBtn()}</div>
    <label class="stack" style="gap:6px"><span class="label" style="margin:0">What do you want to achieve?</span><textarea id="gT" rows="2" placeholder="e.g. Run a 5K without stopping">${esc(prefill)}</textarea></label>
    <div><div class="label">By when?</div><div class="chips" id="gH">${Object.entries(HZ).map(([k, [l]]) => `<button class="chip" data-h="${k}" aria-pressed="${k === hz}">${l}</button>`).join('')}</div><input type="date" id="gD" value="${addDays(30)}" min="${addDays(1)}" style="margin-top:10px" aria-label="Deadline"></div>
    <label class="stack" style="gap:6px"><span class="label" style="margin:0">Why does it matter to you?</span><textarea id="gW" rows="2" placeholder="The real reason. It keeps your value system on board when motivation dips."></textarea></label>
    <button class="btn hot" id="gGo">${I.spark} Build my plan</button>
    <p class="small mute">${n ? `Neura will use the patterns from your ${n} talk${n > 1 ? 's' : ''} to predict where you might slip.` : 'Neura will use what it knows so far. Talk through a few thoughts first and its predictions get much sharper.'}</p>`);
  $('#gH').onclick = e => { const b = e.target.closest('[data-h]'); if (!b) return; hz = b.dataset.h; $$('#gH [data-h]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#gD').value = addDays(HZ[hz][1]); };
  setTimeout(() => $('#gT') && $('#gT').focus(), 60);
  $('#gGo').onclick = async () => {
    const t = $('#gT').value.trim(), why = $('#gW').value.trim(), due = $('#gD').value || addDays(HZ[hz][1]);
    if (!t) { $('#gT').focus(); return; }
    const tok = ++runToken;
    sheet(`<div class="bar-top"><h2>Building your plan</h2>${xBtn()}</div><div class="stage sstage" data-stage><span class="tag">Pre-mortem running</span></div><div class="thinking"><div class="dots"><i></i><i></i><i></i></div><span id="gThink">${GTHINK[0]}</span></div>`);
    mountBrain($('#pane [data-stage]')); bscan(true);
    let k = 0; const iv = setInterval(() => { const x = $('#gThink'); if (!x) return clearInterval(iv); x.textContent = GTHINK[++k % GTHINK.length]; }, 1300);
    const t0 = Date.now(), local = localPlan(t, hz, due);
    let plan = null;
    if (AI.on) {
      try { plan = AI.fixPlan(await AI.askJSON(AI.P.plan({ t, hz, due, why, n: local.milestones.length }, { S, E }), { tier: 'default', effort: 'medium' }), local); }
      catch (err) { aiErr(err); }
    }
    if (!plan) { plan = local; await wait(Math.max(0, 2600 - (Date.now() - t0))); }
    clearInterval(iv); bscan(false);
    if (tok !== runToken) return;
    goalBrain();
    const draft = { title: plan.title, plan, milestones: plan.milestones };
    sheet(`<div class="bar-top"><h2>Your plan</h2>${xBtn()}</div><div class="stage sstage" data-stage><span class="tag">Your goal circuit</span></div>${planHTML(draft, false)}
      <div class="row" style="position:sticky;bottom:0;background:#111130;padding:10px 0"><button class="btn hot" id="gCommit">Commit to this plan</button><button class="btn ghost" id="gBack">Start over</button></div>`);
    mountBrain($('#pane [data-stage]')); goalBrain();
    $('#gBack').onclick = () => goalWizard(t);
    $('#gCommit').onclick = () => {
      const now = Date.now(), id = 'g' + now;
      const g = { id, title: plan.title, raw: t, why, horizon: hz, due, created: now, done: null, plan: Object.assign({}, plan),
        milestones: [{ id: 'm0', t: 'Made a plan with Neura', due: dk(), done: now }, ...plan.milestones.map((m, i) => ({ id: 'm' + (i + 1), t: m.t, due: m.due, done: null }))], checkins: [], slips: [] };
      delete g.plan.milestones;
      S.goalList.push(g);
      addXP(25, 'Goal set. You are already one step in', 'g');
      openGoal(id);
      if (view === 'goals') renderGoals();
    };
  };
}
function gradientMsg(p) {
  return p < 0.2 ? 'Getting started is the hardest part for the brain. Every step here counts.' : p < 0.45 ? 'Building momentum. The messy middle is coming, and you have a plan for it.' : p < 0.65 ? 'The messy middle: motivation naturally dips here. Small wins carry you through.' : p < 0.9 ? 'The finish line is pulling. Brains speed up as goals get closer.' : 'Final stretch. Your reward system can smell it.';
}
function openGoal(id, keepScroll) {
  const g = goal(id); if (!g) return;
  const top = keepScroll ? $('#pane').scrollTop : 0;
  const p = gProg(g), dl = daysLeft(g), dn = g.milestones.filter(m => m.done).length;
  sheet(`<div class="bar-top"><h2>${g.done ? 'Completed goal' : 'Goal'}</h2>${xBtn()}</div>
    <div class="stage sstage" data-stage><span class="tag">Your goal circuit</span></div>
    <div class="card row" style="flex-wrap:nowrap;gap:16px"><span style="flex:none">${ring(p, 84, p >= 1 ? '#5ff2cf' : '#8f7cff')}</span><span><b style="font:600 30px var(--head)">${Math.round(p * 100)}%</b><br><span class="small mute">${g.done ? 'Done on ' + esc(fmtDate(g.done)) : dl >= 0 ? `${dl} day${dl === 1 ? '' : 's'} left` : `${-dl} day${dl === -1 ? '' : 's'} past the deadline`} · ${dn}/${g.milestones.length} milestones</span><br><span class="small">${esc(g.done ? 'You did it.' : gradientMsg(p))}</span></span></div>
    ${g.done ? '' : `<div class="row"><button class="btn hot" id="gCheck">Check in</button><button class="btn" id="gCoach">${I.spark} Coach me</button><span class="spacer"></span><button class="btn sm ghost" id="gMore">More</button></div>`}
    <div id="gOut" class="stack"></div>
    ${planHTML(g, !g.done)}
    ${g.checkins.length ? `<div class="card"><h3>Check-ins</h3><div class="stack" style="gap:6px;margin-top:10px">${g.checkins.slice().reverse().slice(0, 8).map(c => `<p class="small"><b>${esc(CHK[c.s] || c.s)}</b> · <span class="mute">${esc(fmtDate(c.ts))}</span>${c.note ? ' · ' + esc(c.note) : ''}</p>`).join('')}</div></div>` : ''}
    ${g.done ? `<button class="btn ghost sm" id="gDel">Delete goal</button>` : ''}`);
  mountBrain($('#pane [data-stage]')); goalBrain();
  if (keepScroll) $('#pane').scrollTop = top;
  const pane = $('#pane'), out = $('#gOut');
  const show = html => { out.innerHTML = html; out.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); };
  pane.onchange = e => {
    const cb = e.target.closest('[data-ms]'); if (!cb) return;
    const m = g.milestones.find(x => x.id === cb.dataset.ms); if (!m) return;
    if (cb.checked) {
      m.done = Date.now(); save();
      bset({ striatum: 1, brainstem: 1, ofc: .7, pfc: .6 }, { spin: true });
      const all = g.milestones.every(x => x.done);
      addXP(20, 'Milestone hit', 'g');
      if (all) { completeGoal(g); return; }
      openGoal(g.id, true); rewardRoll(g);
    } else { m.done = null; save(); openGoal(g.id, true); }
  };
  pane.onclick = e => {
    const ch = e.target.closest('[data-chem]');
    if (ch) { const c = ch.dataset.chem; bset(CHEM_REG[c]); $('#pane [data-stage] .tag').textContent = CHEM_SRC[c] || c; $('#pane [data-stage]').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); return; }
    if (e.target.closest('[data-rehearse]') && TTS) { TTS.speak(g.plan.rehearsal, { rate: 0.9 }).catch(() => {}); return; }
    const sl = e.target.closest('[data-slip]'); if (sl) { slipFlow(g, +sl.dataset.slip, show); return; }
    if (e.target.closest('#gCheck')) { checkinFlow(g, show); return; }
    if (e.target.closest('#gCoach')) { coach(g, show); return; }
    if (e.target.closest('#gMore')) { show(`<div class="card stack"><div class="row"><button class="btn sm" id="gCopy">${I.share} Share plan</button><button class="btn sm" id="gDone">Mark goal complete</button><button class="btn sm ghost" id="gDel">Delete goal</button></div></div>`); return; }
    const gc = e.target.closest('#gCopy'); if (gc) { shareOrCopy(`${g.title}\nDue ${g.due}\n\nWhere I might slip:\n${g.plan.obstacles.map(o => `- ${o.name}: ${o.ifthen}`).join('\n')}\n\nMilestones:\n${g.milestones.map(m => `${m.done ? '[x]' : '[ ]'} ${m.t} (${m.due})`).join('\n')}\n\nFirst step: ${g.plan.first}`, 'My goal plan', gc); return; }
    if (e.target.closest('#gDone')) { g.milestones.forEach(m => m.done = m.done || Date.now()); completeGoal(g); return; }
    if (e.target.closest('#gDel')) { show(`<div class="card stack"><p>Delete "${esc(g.title)}" and its plan? This cannot be undone.</p><div class="row"><button class="btn hot" id="gDelY">Delete</button><button class="btn ghost" id="gDelN">Keep it</button></div></div>`); return; }
    if (e.target.closest('#gDelY')) { S.goalList = S.goalList.filter(x => x.id !== g.id); save(); closeSheet(); if (view === 'goals') renderGoals(); return; }
    if (e.target.closest('#gDelN')) { out.innerHTML = ''; }
  };
}
function rewardRoll(g) {
  const out = $('#gOut'); if (!out) return;
  const rw = g.plan.rewards || [];
  if (rw.length && Math.random() < 0.5) {
    const r = rw[Math.floor(Math.random() * rw.length)];
    out.innerHTML = `<div class="praise">${I.spark}<span><b>Reward unlocked: ${esc(r)}.</b> Enjoy it fully, without guilt. Savoring it links the effort to the payoff in your reward system.</span></div>`;
    Native.haptic('heavy');
  } else out.innerHTML = `<div class="card small">No reward this roll. That's how variable rewards work: the next milestone might be the one.</div>`;
  out.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
}
function completeGoal(g) {
  g.done = Date.now(); save();
  bset({ pfc: 1, ofc: 1, striatum: 1, brainstem: 1, hippocampus: .9, acc: .7, insula: .8, hypothalamus: .7 }, { spin: true });
  sheet(`<div class="bar-top"><span class="spacer"></span>${xBtn()}</div><div class="stage sstage" data-stage><span class="tag">Reward circuit: fully lit</span></div>
    <div class="lvlup"><div class="label">Goal complete</div><div class="n">You did it.</div><p style="max-width:44ch">"${esc(g.title)}"</p>
    <p style="max-width:44ch">Before you rush to the next thing: replay one moment from this journey for 20 seconds. Savoring lets the win wire in, and teaches your brain that effort pays.</p>
    <button class="btn hot" data-close>Savored. Close</button></div>`);
  mountBrain($('#pane [data-stage]'));
  addXP(100, 'Goal complete!', 'g');
  if (view === 'goals') renderGoals();
}
const CHK = { crushed: 'Crushed it', steady: 'Steady', slipped: 'Slipped', stuck: 'Stuck' };
function checkinFlow(g, show) {
  show(`<div class="card stack"><p style="font:600 19px var(--head)">How is it going?</p><div class="chips" id="gcS">${Object.entries(CHK).map(([k, l]) => `<button class="chip" data-s="${k}">${l}</button>`).join('')}</div><textarea id="gcN" rows="2" placeholder="Anything worth noting? (optional)"></textarea><button class="btn hot" id="gcGo" disabled>Save check-in</button></div>`);
  let s = null;
  $('#gcS').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; s = b.dataset.s; $$('#gcS [data-s]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#gcGo').disabled = false; };
  $('#gcGo').onclick = () => {
    g.checkins.push({ ts: Date.now(), s, note: $('#gcN').value.trim().slice(0, 300) });
    const worst = g.plan.obstacles.slice().sort((a, b) => (b.hits || 0) - (a.hits || 0))[0];
    const next = g.milestones.find(m => !m.done);
    const msg = { crushed: 'That is a dopamine moment, so let it land: take 20 seconds to notice what you did right. Then raise the bar a little for next week.',
      steady: 'Steady wins. Consistency is what wires habits in, and missing the odd day does not undo it (Lally et al., 2010). What would make next week 10% easier?',
      slipped: `A slip is data, not a verdict. The danger is not the slip, it is the "what the hell" spiral after it. Rule for this week: never miss twice.${worst ? ` Your plan for "${worst.name.toLowerCase()}": ${worst.ifthen}` : ''}`,
      stuck: `Stuck usually means the next step is too big or too vague. Shrink it.${next ? ` Next milestone: "${next.t}". What is the 2-minute version of that?` : ''}` }[s];
    show(`<div class="praise">${I.spark}<span>${esc(msg)}</span></div>${s === 'stuck' ? '<button class="btn" data-tool="start2">Two-minute start</button>' : s === 'slipped' ? '<button class="btn" data-tool="compassion">Self-compassion break</button>' : ''}`);
    addXP(10, 'Goal check-in', 'g');
  };
}
function slipFlow(g, i, show) {
  const o = g.plan.obstacles[i]; if (!o) return;
  const mon = new Date().getDay() !== 1;
  show(`<div class="card stack"><p style="font:600 19px var(--head)">"${esc(o.name)}" showed up. That's okay.</p>
    <p class="small">In habit research, missing a day had no lasting effect on progress (Lally et al., 2010). The real risk is the "what the hell" effect: turning one slip into quitting.${mon ? ' Fresh-start tip: next Monday is a natural restart point your brain responds to (Dai, Milkman & Riis, 2014).' : ''}</p>
    <label class="stack" style="gap:6px"><span class="label" style="margin:0">What triggered it?</span><textarea id="slT" rows="2"></textarea></label>
    <label class="stack" style="gap:6px"><span class="label" style="margin:0">Sharpen your if-then plan</span><textarea id="slP" rows="2">${esc(o.ifthen)}</textarea></label>
    <button class="btn hot" id="slGo">Save and keep going</button></div>`);
  $('#slGo').onclick = () => {
    o.hits = (o.hits || 0) + 1; o.ifthen = $('#slP').value.trim() || o.ifthen;
    g.slips.push({ ts: Date.now(), i, note: $('#slT').value.trim().slice(0, 300) });
    addXP(10, 'Comeback logged', 'g');
    openGoal(g.id, true);
  };
}
async function coach(g, show) {
  show('<div class="msg ai" id="gcLive"><span class="dots"><i></i><i></i><i></i></span></div>');
  let said = '';
  if (AI.on) { try { said = (await AI.ask(AI.P.coach(g, { S, E }), { tier: 'default', effort: 'low' })).trim(); } catch (err) { aiErr(err); } }
  if (!said) await wait(1100);
  const l = $('#gcLive'); if (!l) return;
  if (said) l.textContent = said;
  else try { l.textContent = Mind.coach(g, { S, E }); } catch (e) { console.error(e); l.textContent = 'Could not put a read together right now. Try a check-in instead.'; return; }
  if (!g.coached || Date.now() - g.coached > 864e5) { g.coached = Date.now(); addXP(5, 'Coached', 'g'); }
}
function goalCard(g) {
  const p = gProg(g), dl = daysLeft(g), next = g.milestones.find(m => !m.done), ob = g.plan.obstacles.slice().sort((a, b) => (b.hits || 0) - (a.hits || 0))[0];
  return `<button class="goal" data-gid="${esc(g.id)}"><span class="row" style="gap:12px;flex-wrap:nowrap"><span class="pr">${ring(p, 52, g.done ? '#5ff2cf' : '#8f7cff')}</span><span style="flex:1"><span class="small mute">${g.done ? 'Completed ' + esc(fmtDate(g.done)) : `${esc(HZ[g.horizon][0])} · ${dl >= 0 ? `${dl} day${dl === 1 ? '' : 's'} left` : 'past the deadline'}`}</span><br><b class="gt">${esc(g.title)}</b></span></span>
    ${!g.done && next ? `<span class="small"><b>Next:</b> ${esc(next.t)}</span>` : ''}${!g.done && ob ? `<span class="small mute">Watch for: ${esc(ob.name)}</span>` : ''}</button>`;
}
function renderGoals() {
  const act = activeGoals(), done = S.goalList.filter(g => g.done);
  $('#v-goals').innerHTML = `
    <div class="stage gstage" data-stage><span class="tag">Your goal circuit</span></div><div class="ghead"><h1>Goals that <em>stick</em></h1><p class="mute">Your prefrontal cortex holds the plan and your striatum fuels the drive. Neura uses your own patterns to predict where you'll slip, before you do.</p></div>
    <div class="row" style="margin:18px 0 12px"><h2>${act.length ? 'In progress' : 'Set your first goal'}</h2><span class="spacer"></span><button class="btn hot" id="gNew">New goal</button></div>
    ${act.length ? `<div class="grid2">${act.map(goalCard).join('')}</div>` : `<div class="card stack"><p>Write a goal for this week, month or year. Neura builds a plan around <b>your</b> patterns: where you're likely to slip, an if-then plan for each, milestones with surprise rewards, and a brain chemistry playbook to keep it rewarding.</p><div class="chips">${ND.GOAL_EX.map(x => `<button class="chip" data-gex="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`}
    ${done.length ? `<h2 style="margin:26px 0 12px">Completed</h2><div class="grid2">${done.map(goalCard).join('')}</div>` : ''}
    <div class="card" style="margin-top:22px"><h3>Why this works</h3><p class="small" style="margin-top:6px">Picturing only success can drain your drive. Picturing the obstacle and planning for it works better (Oettingen). Milestones use the goal-gradient effect, surprise rewards use how dopamine responds to uncertainty, and if-then plans hand decisions to autopilot. <button class="btn sm ghost" data-course="goals">Take the 6-minute lesson</button></p></div>`;
}
$('#v-goals').addEventListener('click', e => {
  if (e.target.closest('#gNew')) { goalWizard(); return; }
  const x = e.target.closest('[data-gex]'); if (x) goalWizard(x.dataset.gex);
});

/* ---------------- origin story explorer ---------------- */
const LQ = ['When is the earliest you remember feeling something like this? It does not need to be a specific event. A feeling, a place or a period of life counts.',
  'Back then, what usually happened around you when you made a mistake, got upset, or needed something?',
  'Does this pattern remind you of anyone from growing up: someone who thought, acted or reacted this way?',
  'What did you need back then that you did not get enough of?',
  'If this pattern was trying to protect you, what might it have been protecting you from?',
  'What is different about your life now, compared to then?'];
const LREF = ['Thank you for sharing that.', 'That makes a lot of sense.', 'I hear you.', 'That sounds like a lot to carry.', 'That is a real insight.', 'That took honesty.'];
function pickRootPattern() {
  const ids = Object.keys(ND.ROOTS).filter(id => PT[id]).sort((x, y) => (S.patternCount[y] || 0) - (S.patternCount[x] || 0));
  sheet(`<div class="bar-top"><h2>Which pattern?</h2>${xBtn()}</div><p class="mute">Pick the one you want to understand. Your most frequent ones are first.</p><div class="chips">${ids.map(id => `<button class="chip" data-rp="${id}">${esc(PT[id].name)}${S.patternCount[id] ? ` · ${S.patternCount[id]}` : ''}</button>`).join('')}</div>`);
  $('#pane').querySelectorAll('[data-rp]').forEach(b => b.onclick = () => openRoots(null, null, b.dataset.rp));
}
function openRoots(eid, ri, pid) {
  const en = eid ? entry(eid) : null;
  const pat = pid || (en && en.a && en.a.patterns[0].id) || 'reflection';
  const lib = ND.ROOTS[pat];
  const root = en && en.a && en.a.roots && ri != null ? en.a.roots.possible[ri] : null;
  const belief = (en && en.a && en.a.roots && en.a.roots.belief) || (lib && lib.belief) || '';
  const pname = PT[pat] ? PT[pat].name.toLowerCase() : 'this pattern';
  const st = { conv: [], answers: [], q: 0, busy: false, flagged: false, done: false };
  const tok = ++runToken;
  const draw = () => {
    const rc = $('#rc'); if (!rc || !$('#rWrap')) return;
    rc.innerHTML = st.conv.map(m => m.html || `<div class="msg ${m.who === 'me' ? 'me' : 'ai'}">${esc(m.text)}</div>`).join('');
    $('#rWrap').disabled = st.answers.filter(x => x.a).length < 2 || st.busy;
    $('#rSend').disabled = $('#rSkip').disabled = st.busy;
    const last = rc.lastElementChild; last && last.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
  };
  async function next(lastAns) {
    st.busy = true; st.conv.push({ who: 'n', html: '<div class="msg ai"><span class="dots"><i></i><i></i><i></i></span></div>' }); draw();
    let said = '';
    if (AI.on && st.q < LQ.length) {
      try { said = (await AI.ask(AI.P.rootsNext({ pattern: pname, belief, answers: st.answers, bank: LQ, first: st.q === 0 && root ? root.theme : '' }, { S, E }), { tier: 'default', effort: 'low' })).trim(); }
      catch (err) { aiErr(err); }
    } else await wait(700);
    if (tok !== runToken) return;
    st.conv.pop();
    if (st.q >= LQ.length) { st.busy = false; draw(); wrap(); return; }
    if (said) { st.q++; st.conv.push({ who: 'n', text: said }); st.lastQ = said; st.busy = false; draw(); return; }
    const q = st.q === 0 && root ? root.ask : LQ[st.q];
    let pre = '';
    if (lastAns) { const r = Mind.read(lastAns); pre = LREF[st.q % LREF.length] + ' ' + (r.emos.length ? `There is ${r.emos[0].label} in that, and it makes sense. ` : r.who.length ? `Your ${r.who[0]} seems to be part of this story. ` : ''); }
    else if (lastAns === null) pre = 'No problem, let\'s skip that one. ';
    const reply = pre + q;
    st.q++;
    st.conv.push({ who: 'n', text: reply }); st.lastQ = reply; st.busy = false; draw();
  }
  function answer(text) {
    if (st.busy || st.done) return;
    st.conv.push({ who: 'me', text: text || '(skipped)' });
    st.answers.push({ q: st.lastQ, a: text || '' });
    $('#rTxt').value = '';
    if (text && ND.CRISIS.test(text)) st.conv.push({ html: CRISIS_HTML });
    else if (text && ND.ABUSE.test(text) && !st.flagged) { st.flagged = true; st.conv.push({ html: SUPPORT_HTML }); }
    next(text || null);
  }
  async function wrap() {
    if (st.done || st.busy) return; st.busy = true; draw();
    $('#rIn').innerHTML = '<div class="thinking"><div class="dots"><i></i><i></i><i></i></div><span>Putting your story together</span></div>';
    bset({ hippocampus: 1, ofc: .9, pfc: .9, amygdala: .4 });
    const t0 = Date.now(), fb = localStory();
    let s = null;
    if (AI.on) {
      try { s = AI.fixRoots(await AI.askJSON(AI.P.rootsWrap({ pattern: pname, belief, answers: st.answers }, { S, E }), { tier: 'default', effort: 'medium' }), fb); }
      catch (err) { aiErr(err); }
    }
    if (!s) { s = fb; await wait(Math.max(0, 1400 - (Date.now() - t0))); }
    if (tok !== runToken) return;
    st.done = true;
    S.roots.unshift(Object.assign({ id: 'r' + Date.now(), ts: Date.now(), pattern: pat }, s)); S.roots = S.roots.slice(0, 20);
    showStory(s);
  }
  function localStory() {
    const said = st.answers.map(x => x.a).filter(Boolean).slice(0, 2).map(x => x.replace(/[.!?\s]+$/, '')).map(x => `"${x.length > 120 ? x.slice(0, 117) + '...' : x}"`);
    const nowAns = st.answers.find(x => /different about your life now/.test(x.q || '') && x.a);
    const s = { belief: belief || 'I have to protect myself.',
      learned: said.length ? `You connected it to ${said.join(' and ')}.` : 'You did not pin down a specific origin, and that is okay. Patterns often grow from many small moments rather than one big one.',
      protected: (lib && lib.protect) || 'This pattern probably helped you cope with something back then.',
      now: nowAns ? `In your words: "${nowAns.a.replace(/[.!?\s]+$/, '').slice(0, 140)}". You have more choices, more power and more support than you did then.` : 'You are not that younger version of you anymore. You have more choices, more power and more ways to get support now.',
      younger: 'You were doing the best you could with what you had. You do not have to carry this alone anymore.',
      practice: 'When the pattern shows up this week, pause and ask: is this about now, or about then?' };
    return s;
  }
  function showStory(s) {
    $('#rIn').innerHTML = `<article class="an"><div class="label" style="margin:0">Your origin story, so far</div><p class="hl">"${esc(s.belief)}"</p>
      <div class="sec"><h3>Where it may have been learned</h3><p>${esc(s.learned)}</p></div>
      <div class="sec"><h3>How it protected you</h3><p>${esc(s.protected)}</p></div>
      <div class="sec"><h3>What's different now</h3><p>${esc(s.now)}</p></div>
      <div class="praise">${I.spark}<span>To your younger self: ${esc(s.younger)}</span></div>
      <div class="sec"><h3>This week</h3><p>${esc(s.practice)}</p></div>
      <p class="small mute">A hypothesis, not a verdict. Neura will use it to connect future patterns, and you can delete it any time in You.</p>
      <button class="btn hot" data-close>Save and close</button></article>`;
    addXP(25, 'Origin story explored', 'r');
  }
  function start() {
    st.conv.push({ who: 'n', text: `Let's explore where your ${pname} might have come from.${belief ? ` It often runs on a belief like "${belief}"` : ''}${root ? ` You said "${root.theme.toLowerCase()}" might fit.` : ''}` });
    sheet(`<div class="bar-top"><h2>Origin story</h2>${xBtn()}</div>
      <div class="stage sstage" data-stage><span class="tag">Hippocampus and amygdala: memory meets feeling</span></div>
      <div class="stack" id="rc" style="gap:10px"></div>
      <div id="rIn" class="stack" style="gap:10px"><textarea id="rTxt" rows="3" aria-label="Your answer" placeholder="Take your time. Skip anything."></textarea>
      <div class="row"><button class="btn hot" id="rSend">Share</button><button class="btn ghost sm" id="rSkip">Skip this one</button><span class="spacer"></span><button class="btn sm" id="rWrap" disabled>Wrap up</button></div></div>`);
    mountBrain($('#pane [data-stage]')); bset({ hippocampus: 1, amygdala: .8, ofc: .5 });
    $('#rSend').onclick = () => { const v = $('#rTxt').value.trim(); if (!v) { $('#rTxt').focus(); return; } answer(v); };
    $('#rSkip').onclick = () => answer(null);
    $('#rWrap').onclick = wrap;
    next(undefined);
  }
  if (S.rootsOK) { start(); return; }
  sheet(`<div class="bar-top"><h2>Before we look back</h2>${xBtn()}</div>
    <p>Looking at where a pattern started can stir up strong feelings. A few promises:</p>
    <div class="stack" style="gap:8px"><p class="trap"><b>You are in control.</b> Skip any question or stop at any time.</p><p class="trap"><b>No guessing your past.</b> Neura only asks; it never tells you what happened. Ordinary things count, and not every pattern comes from childhood.</p><p class="trap"><b>Not a replacement for therapy.</b> If you have been through something traumatic, a trauma-informed therapist is the best guide.</p></div>
    <div class="row"><button class="btn hot" id="rOK">I'm ready</button><button class="btn ghost" data-close>Not now</button></div>`);
  $('#rOK').onclick = () => { S.rootsOK = true; save(); start(); };
}

/* ---------------- daily nudges (scheduled on the phone, no server) ---------------- */
function reminderText(i) {
  const name = S.name ? S.name + ', ' : '', b = S.grow.k.length, ag = activeGoals()[0];
  const topP = Object.entries(S.patternCount).filter(([id, n]) => n > 0 && id !== 'win' && id !== 'reflection' && PT[id]).sort((a, c) => c[1] - a[1])[0];
  const L = [
    `${name}how is your inner weather today? One tap to check in.`,
    b ? `Your brain has ${b} new connections. Light up one more today?` : 'Your brain is waiting to light up. One small thing today?',
    'Today\'s brain fact is ready to unlock.',
    ag ? `"${ag.title.slice(0, 60)}": what is the 2-minute version for today?` : 'One small rep today keeps the new wiring alive.',
    topP ? `Noticed any ${PT[topP[0]].name.toLowerCase()} today? Naming it is half the work.` : 'Anything on your mind? Say it messy, Neura will make sense of it.',
    '90 seconds: one round of the physiological sigh resets your stress response.',
    'Three sparks, one full bloom. Want to light them today?'
  ];
  return L[(dayNo() + i) % L.length];
}
async function planReminders() {
  if (!Native.canRemind()) return;
  if (!S.remind || !S.remind.on) { Native.cancelReminders(); return; }
  const [hh, mm] = String(S.remind.time || '20:30').split(':').map(Number);
  const items = [], now = new Date();
  for (let i = 0; i < 16 && items.length < 14; i++) {
    const d = new Date(); d.setDate(d.getDate() + i); d.setHours(hh || 0, mm || 0, 0, 0);
    if (d <= now) continue;
    if (i === 0 && active(dk())) continue;
    items.push({ at: d, title: 'Neura', body: reminderText(i) });
  }
  Native.scheduleReminders(items);
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  planReminders();
  if (Store.Cloud.signedIn) Store.Cloud.sync();
  if (view === 'home') { renderToday(); homeText(); }
});

/* ---------------- sign in ---------------- */
let gateOpen = false, authWait = false, signingOut = false, lastEmail = '', claudeFirst = '';
const AUTH_IC = {
  apple: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.37 1.43c0 1.14-.49 2.27-1.18 3.08-.74.9-1.99 1.57-2.99 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.57-2.27 1.21-2.98.8-.94 2.14-1.64 3.25-1.68.03.13.05.28.05.43zm4.56 15.71c-.03.07-.46 1.58-1.52 3.12-.95 1.34-1.94 2.71-3.43 2.71-1.52 0-1.9-.88-3.63-.88-1.7 0-2.3.91-3.67.91-1.38 0-2.33-1.26-3.43-2.8C3.96 18.38 2.92 15.57 2.92 12.92c0-4.28 2.8-6.55 5.55-6.55 1.45 0 2.68.95 3.6.95.87 0 2.22-1.01 3.9-1.01.61 0 2.89.06 4.37 2.19-.13.09-2.38 1.37-2.38 4.19 0 3.26 2.85 4.42 2.96 4.45z"/></svg>',
  google: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>',
  email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7.5l8 5.5 8-5.5"/></svg>'
};
const AUTH_NAME = { apple: 'Apple', google: 'Google', email: 'email' };
const firstName = n => String(n || '').trim().split(/\s+/)[0].slice(0, 40);
const needGate = () => !Store.Account.ready(S);
const LOGO = () => { const l = $('#logo svg'); return l ? l.outerHTML : ''; };

function gateShell(inner, brain = 'calm') {
  gateOpen = true; document.body.classList.add('gated');
  const o = $('#onb'); o.hidden = false;
  if (!o.classList.contains('gate') || !$('#gpanel')) { o.classList.add('gate'); o.innerHTML = `<div class="ostage" id="ostage"></div><div class="panel" id="gpanel"></div>`; }
  $('#gpanel').innerHTML = inner;
  mountBrain($('#ostage'));
  if (brain === 'scan') bscan(true);
  else { bscan(false); bset({ pfc: .75, hippocampus: .9, amygdala: .45, striatum: .6, insula: .5, acc: .4, temporal: .3 }, { spin: brain === 'spin' }); }
}
const gateLoader = (title, sub) => gateShell(`<div class="gload"><span class="spin" aria-hidden="true"></span><h2>${esc(title)}</h2><p class="mute">${esc(sub)}</p></div>`, 'scan');
function gate(msg = '') {
  const A = Store.Account, mode = A.mode;
  const order = A.providers.slice();
  if (Native.platform === 'android') order.sort((a, b) => (b === 'google') - (a === 'google'));
  const btn = p => `<button class="abtn ${p}" data-auth="${p}">${AUTH_IC[p]}<span>Continue with ${AUTH_NAME[p]}</span></button>`;
  const names = order.map(p => AUTH_NAME[p]).join(', ').replace(/, ([^,]*)$/, ' or $1');
  if (mode === 'none') {
    gateShell(`
    <div class="glogo">${LOGO()}<span>Neura</span></div>
    <h1>Your brain,<br><em>understood.</em></h1>
    <p class="mute">See the patterns behind what you think and feel, and change them. Free.</p>
    ${msg ? `<p class="small gmsg" role="alert">${esc(msg)}</p>` : ''}
    <button class="btn hot wide" data-auth="device">Get started ${I.arrow}</button>
    <p class="small mute center">Accounts are coming soon. Until then, your talks, growth and goals are saved on this device only.</p>
    <p class="small mute center">By continuing you agree to the <button class="lnk" data-doc="terms">Terms</button> and <button class="lnk" data-doc="privacy">Privacy Policy</button>.</p>`, 'spin');
    return;
  }
  gateShell(`
    <div class="glogo">${LOGO()}<span>Neura</span></div>
    <h1>Your brain,<br><em>understood.</em></h1>
    <p class="mute">Sign in to keep your talks, growth and goals safe, and pick up on any device. Free.</p>
    ${msg ? `<p class="small gmsg" role="alert">${esc(msg)}</p>` : ''}
    <div class="abtns">
      ${mode === 'claude' ? `<button class="abtn claude" data-auth="claude">${I.spark}<span id="gClaude">${claudeFirst ? `Continue as ${esc(claudeFirst)}` : 'Continue with your Claude account'}</span></button>` : ''}
      ${order.map(btn).join('')}
    </div>
    ${mode === 'claude' ? `<p class="small mute center">In the app, people sign in with ${esc(names)}. This preview uses your Claude account, so your data stays private to you.</p>` : ''}
    <p class="small mute center">By continuing you agree to the <button class="lnk" data-doc="terms">Terms</button> and <button class="lnk" data-doc="privacy">Privacy Policy</button>.</p>`, 'spin');
  if (mode === 'claude' && !claudeFirst) claudeName();
}
async function claudeName() {
  try {
    const u = await window.claude.use('user'); if (!u) return;
    const id = await u.id(); const ps = id ? await u.profiles([id]) : null;
    const n = firstName(ps && ps[id] && ps[id].name); if (!n) return;
    claudeFirst = n; const el = $('#gClaude'); if (el) el.textContent = `Continue as ${n}`;
  } catch {}
}
function emailStep(prefill = lastEmail) {
  gateShell(`<button class="lnk gback" data-auth="back">${I.chev}Back</button>
    <h2>Continue with email</h2><p class="mute">We will email you a sign-in code. No password to remember.</p>
    <input type="email" id="gEmail" placeholder="you@example.com" autocomplete="email" inputmode="email" aria-label="Your email" value="${esc(prefill)}">
    <button class="btn hot wide" id="gSend">Send code ${I.arrow}</button>`);
  const em = $('#gEmail'); setTimeout(() => em.focus(), 80);
  em.onkeydown = e => { if (e.key === 'Enter') $('#gSend').click(); };
  $('#gSend').onclick = async () => {
    const v = em.value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { em.focus(); toast('Enter a valid email.'); return; }
    const b = $('#gSend'); b.disabled = true; b.textContent = 'Sending...';
    try { await Store.Cloud.sendCode(v); lastEmail = v; codeStep(v); }
    catch (err) { b.disabled = false; b.innerHTML = `Send code ${I.arrow}`; toast(/rate|seconds|security/i.test(err.message) ? 'Please wait a minute before asking for another code.' : 'Could not send the code: ' + esc(err.message)); }
  };
}
function codeStep(email) {
  gateShell(`<button class="lnk gback" data-auth="email-back">${I.chev}Back</button>
    <h2>Check your email</h2><p class="mute">Enter the code we sent to <b>${esc(email)}</b>. It can take a minute, so check spam too.</p>
    <input type="text" id="gCode" class="codein" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="------" aria-label="Sign-in code">
    <button class="btn hot wide" id="gVerify">Sign in</button>
    <button class="btn sm ghost" id="gResend" style="justify-self:center">Send a new code</button>`);
  const c = $('#gCode'); setTimeout(() => c.focus(), 80);
  c.onkeydown = e => { if (e.key === 'Enter') $('#gVerify').click(); };
  $('#gVerify').onclick = async () => {
    const code = c.value.replace(/\D/g, ''); if (code.length < 6) { c.focus(); toast('Enter the code from the email.'); return; }
    const b = $('#gVerify'); b.disabled = true; b.textContent = 'Checking...';
    try { await Store.Cloud.verify(email, code); }
    catch (e) { b.disabled = false; b.textContent = 'Sign in'; toast(/expired|invalid/i.test(e.message) ? 'That code did not work. Check it, or send a new one.' : 'Could not sign in: ' + esc(e.message)); return; }
    afterSignIn();
  };
  $('#gResend').onclick = async () => {
    try { await Store.Cloud.sendCode(email); toast('New code sent.'); }
    catch (err) { toast(/rate|seconds|security/i.test(err.message) ? 'Please wait a minute before asking for another code.' : 'Could not send the code: ' + esc(err.message)); }
  };
}
async function startGate() {
  const C = Store.Cloud;
  if (Store.Account.mode === 'cloud') {
    const ret = !Native.isNative && C.parseReturn(location.href);
    if (ret) {
      history.replaceState(null, '', location.pathname + location.hash);
      if (ret.error) { gate(authMsg(ret.error)); return; }
      gateLoader('Signing you in...', 'One moment.');
      try { await C.exchange(ret.code); } catch (e) { gate('Sign-in did not finish. ' + e.message); return; }
      return afterSignIn();
    }
    if (C.signedIn) return afterSignIn(); // signed in, but this account is not loaded on this device yet
  }
  gate();
}
const authMsg = m => /cancel|denied/i.test(m || '') ? 'Sign-in was cancelled. Pick a way to continue.' : 'Sign-in did not finish: ' + m;
async function nativeReturn(url) {
  if (!url) { if (authWait) setTimeout(() => { if (authWait) { authWait = false; gate(); } }, 900); return; }
  authWait = false;
  const r = Store.Cloud.parseReturn(url); if (!r) return;
  if (r.error) { gate(authMsg(r.error)); return; }
  gateLoader('Signing you in...', 'One moment.');
  try { await Store.Cloud.exchange(r.code); } catch (e) { gate('Sign-in did not finish. ' + e.message); return; }
  afterSignIn();
}
async function afterSignIn() {
  authWait = false;
  gateLoader('Loading your brain...', 'Getting your talks and growth from your account.');
  try { await Store.Cloud.claim(); }
  catch (e) {
    gateShell(`<h2>Could not load your account</h2><p class="mute">${navigator.onLine === false ? 'You seem to be offline.' : 'The server did not answer.'} Your account and data are safe. Check your connection and try again.</p>
      <button class="btn hot wide" data-auth="retry">Try again</button><button class="btn ghost wide" data-auth="out">Use a different account</button>`);
    return;
  }
  enterApp();
}
function enterApp() {
  gateOpen = false; document.body.classList.remove('gated');
  const o = $('#onb'); o.classList.remove('gate'); o.hidden = true; o.innerHTML = ''; bscan(false);
  Native.haptic('medium'); setAINote();
  if (!S.onboarded) {
    if (!S.name) S.name = firstName(Store.Account.mode === 'cloud' ? Store.Cloud.name : claudeFirst);
    onboard();
  } else { go('home'); toast(`<b>Welcome back${S.name ? ', ' + esc(S.name) : ''}.</b> Everything is right where you left it.`); }
}
async function doSignOut() {
  signingOut = true;
  try { if (Store.Account.mode === 'cloud') await Store.Cloud.signOut(); } catch {}
  Store.Account.clearPass(); Store.wipeLocal(); Native.cancelReminders();
  S = defState(); E = []; cur = null;
  closeSheet(); go('home', false); gate();
  signingOut = false;
}
function signOutSheet() {
  sheet(`<div class="bar-top"><h2>Sign out?</h2>${xBtn()}</div><p id="outTxt">Your talks, growth and goals stay safe in your account. They are removed from this device until you sign in again.</p><div class="row"><button class="btn hot" id="outGo">Sign out</button><button class="btn" data-close>Cancel</button></div>`);
  $('#outGo').onclick = async () => {
    const b = $('#outGo'); b.disabled = true; b.textContent = 'Saving...';
    if (Store.Account.mode === 'cloud' && !b.dataset.force) {
      await Store.Cloud.flush(true);
      if (Store.Cloud.pending) { b.disabled = false; b.dataset.force = '1'; b.textContent = 'Sign out anyway'; $('#outTxt').textContent = 'Some changes have not reached your account yet because there is no connection. If you sign out now they are lost. Connect and try again, or sign out anyway.'; return; }
    }
    await doSignOut();
  };
}
$('#onb').addEventListener('click', async e => {
  if (!gateOpen) return;
  const d = e.target.closest('[data-doc]'); if (d) { showDoc(d.dataset.doc); return; }
  const b = e.target.closest('[data-auth]'); if (!b || b.disabled) return;
  const p = b.dataset.auth, A = Store.Account;
  if (p === 'claude' || p === 'device') { A.pass(p); enterApp(); return; }
  if (p === 'retry') { afterSignIn(); return; }
  if (p === 'out') { doSignOut(); return; }
  if (p === 'back') { gate(); return; }
  if (p === 'email-back') { emailStep(); return; }
  if (A.mode !== 'cloud') { toast(A.mode === 'claude' ? `${AUTH_NAME[p] === 'email' ? 'Email' : AUTH_NAME[p]} sign-in works in the iPhone, Android and web app. Here, continue with your Claude account.` : 'Sign-in is not connected yet. See LAUNCH.md, Part 3.'); return; }
  if (p === 'email') { emailStep(); return; }
  b.disabled = true; b.classList.add('busy');
  try {
    const back = Native.isNative ? `${CFG.APP_SCHEME || 'app.neura.mind'}://auth` : location.origin + location.pathname;
    const url = await Store.Cloud.oauthUrl(p, back);
    authWait = true;
    await Native.openAuth(url); // the web page leaves for Apple or Google and comes back with ?code=
  } catch (err) { authWait = false; b.disabled = false; b.classList.remove('busy'); toast('Could not open sign-in: ' + esc(err.message)); }
});
Store.Cloud.on(c => { if (c.status === 'signedout' && Store.Account.required && Store.Account.mode === 'cloud' && !gateOpen && !signingOut) gate('You were signed out. Sign in again to keep your data in sync.'); });

/* ---------------- onboarding ---------------- */
const ONB_REG = [null, { pfc: .9, temporal: .6 }, { striatum: 1, pfc: .6, acc: .4 }, { hippocampus: 1, pfc: .7, insula: .5, amygdala: .4 }, { hypothalamus: 1, striatum: .6 }];
function onboard() {
  const o = $('#onb'); o.hidden = false; let step = 0; const pick = new Set(S.goals);
  const native = Native.canRemind();
  const steps = [
    () => `<h1>This is your brain.<br>Watch it <em>light up</em> as you grow.</h1><p class="mute">Every time you talk, practise a tool or learn something, Neura shows which regions did the work. Use a circuit and it really does get stronger. Drag it, spin it, tap any part.</p><button class="btn hot wide" id="oN">Start mine ${I.arrow}</button>`,
    () => `<h2>What should I call you?</h2><input type="text" id="oName" placeholder="Your first name" autocomplete="given-name" value="${esc(S.name)}"><button class="btn hot wide" id="oN">Next ${I.arrow}</button>`,
    () => `<h2>What do you want to work on?</h2><p class="mute">Pick any. Neura tunes its suggestions to these.</p><div class="chips">${ND.GOALS.map(g => `<button class="chip" data-g="${esc(g)}" aria-pressed="${pick.has(g)}">${esc(g)}</button>`).join('')}</div><button class="btn hot wide" id="oN">Next ${I.arrow}</button>`,
    () => `<h2>How it works</h2><div class="stack" style="gap:10px"><p><b>Talk:</b> tell Neura anything. It names the pattern, shows the brain regions involved, and hands you a reframe.</p><p><b>Tools:</b> science-backed ways to change your state in minutes. It learns which ones work for you.</p><p><b>Goals:</b> plans built around where <em>you</em> are likely to slip.</p><p><b>Learn:</b> bite-size neuroscience you will actually remember.</p></div><p class="small mute">What you write is private to you: never sold, never used for ads. Neura is a coach and a mirror, not a therapist, and if you are ever in crisis it will point you to real people who can help.</p><button class="btn hot wide" id="oN">${native ? 'Next' : 'Let\'s go'} ${I.arrow}</button>`,
    () => `<h2>Want a daily nudge?</h2><p class="mute">One short, personal reminder a day, only on days you have not shown up yet. Habits form faster with a consistent cue.</p><input type="time" id="oTime" value="${esc(S.remind.time)}" aria-label="Reminder time" style="max-width:160px"><button class="btn hot wide" id="oN">Yes, nudge me ${I.arrow}</button><button class="btn ghost wide" id="oSkip">Not now</button>`
  ];
  if (!native) steps.pop();
  const finish = () => {
    S.onboarded = true; o.hidden = true; o.innerHTML = ''; bscan(false);
    go('home');
    setTimeout(() => addXP(20, 'Welcome. Your first branch', 's'), 700);
  };
  const show = () => {
    o.innerHTML = `<div class="ostage" id="ostage"></div><div class="panel"><div class="dotsnav">${steps.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>${steps[step]()}</div>`;
    mountBrain($('#ostage')); if (step === 0) bscan(true); else bset(ONB_REG[Math.min(step, ONB_REG.length - 1)], { spin: step === 1 });
    o.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const g = b.dataset.g; pick.has(g) ? pick.delete(g) : pick.add(g); b.setAttribute('aria-pressed', pick.has(g)); });
    const nm = $('#oName'); if (nm) { setTimeout(() => nm.focus(), 80); nm.onkeydown = e => { if (e.key === 'Enter') $('#oN').click(); }; }
    const sk = $('#oSkip'); if (sk) sk.onclick = finish;
    $('#oN').onclick = async () => {
      if (nm) S.name = nm.value.trim().slice(0, 40);
      if (step === 2) S.goals = [...pick];
      const tm = $('#oTime');
      if (tm) { S.remind.time = tm.value || '20:30'; const ok = await Native.remindPermission(); S.remind.on = ok; if (!ok) toast('No problem. You can turn nudges on later in You.'); }
      if (++step < steps.length) show(); else finish();
    };
  };
  show();
}

/* ---------------- migration and boot ---------------- */
function migrate() {
  const before = JSON.stringify([S.seed, S.grow, S.remind]);
  if (!S.seed) S.seed = 1 + Math.floor(Math.random() * 1e6);
  if (!S.grow || typeof S.grow.k !== 'string') S.grow = { k: '', log: [] };
  if (!Array.isArray(S.grow.log)) S.grow.log = [];
  if (!S.remind) S.remind = { on: false, time: '20:30' };
  if (!S.grow.k && S.onboarded) buildGrowth();
  return before !== JSON.stringify([S.seed, S.grow, S.remind]);
}
function buildGrowth() {
  const ev = [];
  E.filter(e => e.a).forEach(e => ev.push([e.ts, 't']));
  S.toolLog.forEach(t => ev.push([t.ts, 'o']));
  Object.values(S.lessons).filter(v => v === 'done').forEach((_, i) => ev.push([S.created + i, 'l']));
  S.goalList.forEach(g => { ev.push([g.created, 'g']); g.milestones.forEach(m => { if (m.done && m.id !== 'm0') ev.push([m.done, 'g']); }); });
  Object.entries(S.days).forEach(([k, d]) => { if (d.mood != null) ev.push([pday(k).getTime() + 1, 'm']); });
  S.roots.forEach(r => ev.push([r.ts, 'r']));
  S.grow.k = 's' + ev.sort((a, b) => a[0] - b[0]).map(x => x[1]).join('');
}
Store.bind({
  get: () => ({ S, E }),
  defState,
  // another account's data was on this device: clear it before loading the one signing in
  reset() { S = defState(); E = []; cur = null; Store.wipeLocal(); },
  own(uid) { S.owner = uid; save(); },
  apply(s, e) {
    S = s; E = e; migrate();
    Store.LS.set(Store.K.state, S); Store.LS.set(Store.K.entries, E);
    if (S.onboarded && !$('#onb').hidden && !gateOpen) { $('#onb').hidden = true; $('#onb').innerHTML = ''; }
    if (cur && !entry(cur)) cur = null;
    refresh();
  }
});

Native.boot();
if (migrate() && S.onboarded) Store.LS.set(Store.K.state, S);
applyFreeze();
renderTop();
go(location.hash.slice(1) || 'home', false);
Native.onAuthReturn(nativeReturn);
if (needGate()) startGate();
else if (!S.onboarded) onboard();
else if (bootGap >= 3) setTimeout(() => toast(`Welcome back${S.name ? ', ' + esc(S.name) : ''}. Your brain missed you.`), 900);
(function caps() {
  if (!Dict && window.claude && window.claude.use) {
    window.claude.use('dictation').then(d => {
      if (!d) return;
      let subs = false;
      Dict = {
        async start(onP, onF, onS) { if (!subs) { d.onPartial(({ text }) => Dict._p && Dict._p(text)); d.onFinal(({ text }) => Dict._f && Dict._f(text)); d.onState(({ state }) => Dict._s && Dict._s(state === 'listening' ? 'listening' : 'idle')); subs = true; } Dict._p = onP; Dict._f = onF; Dict._s = onS; await d.start(); },
        stop() { d.stop().catch(() => {}); }
      };
      setupMic();
    }).catch(() => {});
  } else setupMic();
  setAINote();
  if (window.claude && window.claude.use) window.claude.use('sample').then(s => { if (!s) return; AI.setSample(s); setAINote(); if (view === 'you') renderAISet(); }).catch(() => {});
  Store.start();
  planReminders();
})();
}
