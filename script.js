/* Outils partagés avec comparatif.js */
const RS = {};
{
const $ = id => document.getElementById(id), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const fr = n => String(n).replace('.', ',');
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + fr(Math.abs(n));
let G = 'val', D, view = 'home';
const esc = API.esc;

/* ---------- Emblèmes officiels (PNG) ---------- */
const LOL = ['iron', 'bronze', 'silver', 'gold', 'platinum', 'emerald', 'diamond', 'master', 'grandmaster', 'challenger'];
const badge = f => `<img src="img/rangs/${f}.png" alt="" draggable="false">`;
const tierImg = (g, i) => g === 'lol' ? `lol/${LOL[i]}` : `val/${i === 8 ? 27 : i * 3 + 5}`;

const rankImg = (g, r) => g === 'val' ? `val/${r.id}` : tierImg(g, r.tier);
function rankName(g, r) {
  const C = DATA[g]; if (r.tier < 0) return 'Non classé'; const t = C.tiers[r.tier];
  return g === 'val' ? t + (r.tier === 8 ? '' : ` ${r.div + 1}`) : t + (r.tier >= C.fixed - 1 ? '' : ` ${4 - r.div}`);
}

/* ---------- Personnages ---------- */
/* `cut` : agent détouré. `splash` : illustration de champion, montrée comme une carte */
function localArt(g, name) {
  const p = `img/persos/${g}/${name.toLowerCase()}`;
  return g === 'val' ? { kind: 'cut', icon: `${p}-icone.png`, full: `${p}.png` } : { kind: 'splash', icon: `${p}-icone.png`, full: `${p}.jpg` };
}
const fig = a => `<img class="${a.kind}" src="${esc(a.full)}" alt="" draggable="false" onerror="this.remove()">`;
const ico = a => a ? `<img class="ico" src="${esc(a.icon)}" alt="" onerror="this.remove()">` : '';
const CAST = { val: ['Omen', 'Sova', 'Jett', 'Killjoy', 'Reyna'], lol: ['Orianna', 'Yasuo', 'Ahri', 'Syndra', 'Viktor'] };

/* ---------- Une seule forme de données, pour l'exemple comme pour un vrai compte ---------- */
const LIVE = { id: '', val: null, lol: null };
function demo(g) {
  const d = DATA[g], total = d.deltas.reduce((a, b) => a + b, 0), last = d.deltas.slice(-5).reverse(); let v = d.now - total;
  const values = [v, ...d.deltas.map(x => v += x)], at = n => `${d.bands[Math.floor(n / 100)]}, ${n % 100} ${d.unit}`;
  let s = d.seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, n = d.pool.reduce((a, p) => a + p[1], 0), won = d.pool.reduce((a, p) => a + p[2], 0), now = new Date(), heat = [];
  for (let i = 0; i < 80; i++) rnd();
  /* jours joués de l'exemple : surtout le week-end, avec des jours de repos */
  const mood = Array.from({ length: 33 }, (_, k) => { const w = new Date(now.getFullYear(), now.getMonth(), now.getDate() - k).getDay(); return w % 6 ? (rnd() < .5 ? 0 : .3) : .6 + rnd() * .4; });
  while (heat.length < n) { const k = rnd() * 33 | 0; if (rnd() < mood[k]) heat.push({ at: new Date(now.getFullYear(), now.getMonth(), now.getDate() - k), win: heat.length < won }); }
  /* cinq parties d'exemple par personnage */
  const spot = g === 'val' ? ['Ascent', 'Bind', 'Haven', 'Split', 'Lotus', 'Sunset'] : ['Milieu'], int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), all = d.pool.flatMap(([name, c, w]) => {
    const own = d.matches.map((m, i) => ({ m, i })).filter(x => x.m[0] === name).map(({ m, i }) => ({ art: localArt(g, name), win: last[i] > 0, name, where: m[1], score: m[2], kda: m[3], delta: last[i], more: m[4] })), n = own.length;
    while (own.length < 5) {
      const win = rnd() < w / c, lost = int(4, 11);
      own.push({ art: localArt(g, name), win, name, where: spot[int(0, spot.length - 1)], delta: win ? int(16, 23) : -int(13, 20), ...(g === 'val'
        ? { score: win ? `13–${lost}` : `${lost}–13`, kda: `${int(win ? 16 : 9, win ? 27 : 18)} / ${int(10, 18)} / ${int(3, 9)}`, more: `Score de combat ${int(170, 290)}, ${int(18, 34)} % de tirs à la tête, ${int(110, 190)} dégâts par manche.` }
        : { score: `${int(22, 38)}:${String(int(0, 59)).padStart(2, '0')}`, kda: `${int(win ? 5 : 1, win ? 13 : 6)} / ${int(1, win ? 5 : 9)} / ${int(4, 14)}`, more: `${fr(int(62, 91) / 10)} sbires par minute, ${int(44, 72)} % de participation, ${fr(int(140, 380) / 10)} k dégâts.` }) });
    }
    return own.map((x, i) => ({ ...x, at: new Date(now.getFullYear(), now.getMonth(), now.getDate() - i * 3 - (i >= n ? 1 : 0)) }));
  });
  return {
    all, read: n, id: 'Pseudo#EUW', note: 'Survole ou touche les graphiques pour lire le détail.', json: d.json, pool: d.pool.map(p => [...p, localArt(g, p[0])]), peak: d.peak, records: d.records.map(r => [...r, localArt(g, r[3])]), duel: d.duel, stats: d.stats, cmp: d.cmp, heat,
    rank: { tier: d.rank.tier, div: Math.floor(d.now / 100), pts: d.rank.pts, id: g === 'val' ? 19 : 0 },
    curve: { unit: d.unit, title: `${signed(total)} ${d.unit} en 20 parties`, sub: `${d.deltas.filter(x => x > 0).length} victoires, ${d.deltas.filter(x => x < 0).length} défaites`, values, grid: d.bands.map((b, i) => [i * 100, b]), end: `${d.rank.pts} ${d.unit}`, tips: values.map((x, i) => `<b>${at(x)}</b>${i ? `${d.deltas[i - 1] > 0 ? 'Victoire' : 'Défaite'} : ${signed(d.deltas[i - 1])} ${d.unit}` : 'Point de départ'}`) },
    games: d.matches.map((m, i) => ({ art: localArt(g, m[0]), win: last[i] > 0, name: m[0], where: m[1], score: m[2], kda: m[3], delta: last[i], more: m[4] })),
    cmpTitle: 'Toi face à ton rang', cmpLabel: `Moyenne ${d.tiers[d.rank.tier]}`, replay: demoReplay(d.replay, g)
  };
}
function demoReplay(r, g) {
  const E = r.events, pts = []; E.forEach(e => e.t = e.s / r.len); E.forEach((e, i) => { if (i) pts.push([e.t - .012, E[i - 1].p]); pts.push([e.t, e.p]); });
  const deaths = E.flatMap(e => [...(e.a || []).map(i => ['a', i]), ...(e.f || []).map(i => ['f', i])].map(([side, i]) => ({ side, i, t: e.t, xy: at((side === 'a' ? r.allies : r.foes)[i], e.t) })));
  const gold = E.map(e => [e.t, e.v]), alive = (s, t) => 5 - deaths.filter(d => d.side === s && t >= d.t - .002).length;
  return { ...r, deaths, pts, dom: [0, 100], ticks: [[100, '100 %'], [50, '50 %'], [0, '0 %']], lab: ['Chances de victoire', r.sub], big: t => Math.round(lin(pts, t)) + ' %', small: g === 'lol' ? t => signed(+lin(gold, t).toFixed(1)) + ' k' : t => `${alive('a', t)} contre ${alive('f', t)}` };
}

/* ---------- Infobulle ---------- */
const tip = $('tip');
function showTip(html, x, y) {
  tip.innerHTML = html; tip.classList.add('on');
  const w = tip.offsetWidth, h = tip.offsetHeight;
  tip.style.transform = `translate(${clamp(x - w / 2, 8, innerWidth - w - 8)}px,${y - h - 14 < 8 ? y + 18 : y - h - 14}px)`;
}
const hideTip = () => tip.classList.remove('on');

/* ---------- Texte qui se décode ---------- */
function decode(el, text) {
  if (calm) { el.textContent = text; return; }
  const run = el._run = {}, t0 = performance.now(), ch = 'ABCDEFGHKLMNRSTUVXYZ0123456789/#';
  (function step(t) {
    if (el._run !== run) return;
    const k = (t - t0) / 620 * text.length;
    el.textContent = [...text].map((c, i) => i < k || c === ' ' ? c : ch[Math.random() * ch.length | 0]).join('');
    if (k < text.length) requestAnimationFrame(step);
  })(t0);
}

/* ---------- Courbe de rang ---------- */
let curveX, curveY, curveSel = -1;
const curve = $('curve');
function drawCurve() {
  const W = curve.clientWidth, H = curve.clientHeight, C = D.curve, V = C.values, N = V.length - 1; if (!W) return;
  const min = Math.min(...V), max = Math.max(...V), pad = (max - min || 2), lo = min - pad * .12, hi = max + pad * .2, R = W - 34;
  curveX = i => 4 + (N ? i / N : 1) * (R - 4); curveY = n => 8 + (1 - (n - lo) / (hi - lo)) * (H - 34);
  let grid = '';
  C.grid.forEach(([v, b]) => { const y = curveY(v); if (y > 24 && y < H - 30) grid += `<line class="gl" x1="0" x2="${W}" y1="${y}" y2="${y}"/><text x="0" y="${y - 8}">${b}</text>`; });
  const path = V.map((n, i) => `${i ? 'L' : 'M'}${curveX(i).toFixed(1)} ${curveY(n).toFixed(1)}`).join('');
  curve.setAttribute('viewBox', `0 0 ${W} ${H}`);
  curve.innerHTML = `${grid}<text x="4" y="${H - 4}">Il y a ${N} partie${N > 1 ? 's' : ''}</text><text x="${R}" y="${H - 4}" text-anchor="end">Dernière partie</text>
    <path class="line" pathLength="1" d="${path}"/>
    <g id="cross" visibility="hidden"><line y1="0" y2="${H - 24}" stroke="#8798c1"/><circle r="6" fill="#fff" stroke="#0d172b" stroke-width="2"/></g>
    <circle cx="${curveX(N)}" cy="${curveY(V[N])}" r="5" fill="#85a6e9" stroke="#0d172b" stroke-width="2"/><text x="${R + 34}" y="${curveY(V[N]) - 14}" text-anchor="end" style="fill:#fff;font-weight:500">${C.end}</text>`;
  curve.setAttribute('aria-label', `${C.title}. ${C.sub}. ${C.end}.`);
}
function pickCurve(i) {
  const V = D.curve.values; curveSel = i = clamp(i, 0, V.length - 1); const c = $('cross'), x = curveX(i), y = curveY(V[i]), r = curve.getBoundingClientRect();
  c.setAttribute('visibility', 'visible'); c.children[0].setAttribute('x1', x); c.children[0].setAttribute('x2', x);
  c.children[1].setAttribute('cx', x); c.children[1].setAttribute('cy', y);
  showTip(D.curve.tips[i], r.left + x, r.top + y);
}
const offCurve = () => { $('cross')?.setAttribute('visibility', 'hidden'); hideTip(); };
curve.addEventListener('pointermove', e => { const N = D.curve.values.length - 1; pickCurve(Math.round((e.clientX - curve.getBoundingClientRect().left - 4) / (curveX(N) - 4) * N)); });
curve.addEventListener('pointerleave', offCurve); curve.addEventListener('blur', offCurve);
curve.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); pickCurve((curveSel < 0 ? D.curve.values.length - 1 : curveSel) + k); } });

/* ---------- Calendrier des jours de jeu ---------- */
const JOUR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'], heatEl = $('heat'), WEEKS = 5;
const dayKey = d => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`, dayAdd = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const longDay = d => d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }), shortDay = d => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
function drawHeat() {
  const H = D.heat, plays = (n, w = 'partie') => `${n} ${w}${n > 1 ? 's' : ''}`, by = new Map(); if (!H.length) return;
  H.forEach(p => { const k = dayKey(p.at), c = by.get(k) || { n: 0, w: 0, l: 0 }; c.n++; if (p.win) c.w++; else if (p.win === false) c.l++; by.set(k, c); });
  const times = H.map(p => +p.at), old = dayAdd(new Date(Math.min(...times)), 0), last = dayAdd(new Date(Math.max(...times)), 0), now = dayAdd(new Date(), 0);
  /* cinq semaines jusqu'à aujourd'hui, ou jusqu'à la dernière partie si le compte est inactif depuis longtemps */
  let end = now - last > (WEEKS - 1) * 7 * 864e5 ? last : now; end = dayAdd(end, 6 - (end.getDay() + 6) % 7);
  const cells = Array.from({ length: WEEKS * 7 }, (_, i) => dayAdd(end, i - WEEKS * 7 + 1)), seen = cells.map(d => by.get(dayKey(d))), max = Math.max(1, ...seen.map(c => c?.n || 0));
  const top = seen.findIndex(c => c?.n === max), total = seen.reduce((a, c) => a + (c?.n || 0), 0), active = seen.filter(Boolean).length;
  heatEl.innerHTML = JOUR.map(j => `<span>${j}<span class="long">.</span></span>`).join('') + cells.map((d, i) => {
    const c = seen[i], v = (c?.n || 0) / max, off = d > now || d < old, res = c ? [c.w && plays(c.w, 'victoire'), c.l && plays(c.l, 'défaite')].filter(Boolean).join(', ') : '';
    const text = c ? plays(c.n) + (res ? `<br>${res}` : '') : d > now ? 'À venir' : d < old ? 'Avant les parties lues' : 'Aucune partie classée', month = !i || d.getDate() === 1 ? `<small>${d.toLocaleDateString('fr-FR', { month: 'short' })}</small>` : '';
    return `<b data-i="${i}" class="${c ? '' : off ? 'off' : 'none'}${i === top ? ' top' : ''}${v > .62 ? ' lum' : ''}${+d === +now ? ' now' : ''}" style="--v:${v};--i:${i}" data-tip="<b>${longDay(d).replace(/^./, x => x.toUpperCase())}</b>${text}">${d.getDate()}${month}</b>`;
  }).join('') + '<i class="hc" aria-hidden="true"></i>';
  $('heatSub').textContent = `${plays(total)} sur ${plays(active, 'jour')}. Journée la plus chargée\u00a0: ${longDay(cells[top])}.`;
  heatEl.setAttribute('aria-label', `Calendrier du ${shortDay(cells[0])} au ${shortDay(cells.at(-1))}. ${$('heatSub').textContent}`);
}
/* un cadre glisse de jour en jour sous la souris, les cases voisines s'écartent */
function overDay(e) {
  $$('b[data-i]', heatEl).forEach(b => {
    const r = b.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
    b.style.setProperty('--k', calm ? 1 : (1 - .1 * Math.exp(-((d - r.width) ** 2) / 1600) + .07 * Math.exp(-(d ** 2) / 900)).toFixed(3));
  });
  const b = e.target.closest('b[data-i]'), c = heatEl.querySelector('.hc'); if (!b || !c) return;
  const r = b.getBoundingClientRect(); showTip(b.dataset.tip, r.left + r.width / 2, r.top);
  c.style.cssText = `width:${b.offsetWidth}px;height:${b.offsetHeight}px;transform:translate(${b.offsetLeft}px,${b.offsetTop}px);opacity:1${c.style.opacity === '1' ? '' : ';transition:opacity .2s'}`;
}
heatEl.addEventListener('pointermove', overDay); heatEl.addEventListener('pointerdown', overDay);
heatEl.addEventListener('pointerleave', () => { hideTip(); $$('b', heatEl).forEach(b => b.style.removeProperty('--k')); const c = heatEl.querySelector('.hc'); if (c) c.style.opacity = 0; });

/* ---------- Replay ---------- */
let R, track0 = [], probPts = [];
const map = $('map'), board = $('board'), wp = $('wp'), scrub = $('scrub');
const terrain = {
  val: `<g fill="none" stroke-linejoin="round" stroke-linecap="round">${[['#24375a', 50], ['#0d172b', 47]].map(([c, w]) => `<g stroke="${c}" stroke-width="${w}"><path d="M200 366L82 334L80 110L140 50L200 40L260 50L320 110L318 334Z"/><path d="M200 366V40M200 205L86 140M200 205L314 140"/><path d="M66 90h34v40h-34zM300 90h34v40h-34z"/></g>`).join('')}</g>
    <g fill="#172540"><rect x="112" y="214" width="26" height="26" rx="3"/><rect x="262" y="214" width="26" height="26" rx="3"/></g>
    <g fill="none" stroke="#85a6e9" stroke-dasharray="5 5"><rect x="52" y="82" width="60" height="56" rx="4"/><rect x="288" y="82" width="60" height="56" rx="4"/></g>
    <g text-anchor="middle"><text x="26" y="86">A</text><text x="374" y="86">B</text><text x="200" y="396">Attaque</text><text x="200" y="12">Défense</text></g>`,
  lol: `<rect x="14" y="14" width="372" height="372" rx="26" fill="#0d172b"/><path d="M34 34C110 90 150 150 200 200S310 290 366 366" fill="none" stroke="#12244f" stroke-width="36" stroke-linecap="round"/>
    <g fill="#151e32">${[[105, 210, 24], [125, 285, 22], [175, 300, 18], [80, 250, 14], [295, 190, 24], [275, 115, 22], [225, 100, 18], [320, 150, 14]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}"/>`).join('')}</g>
    <g fill="none" stroke="#24375a" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><path d="M44 356V60Q44 42 62 42H356"/><path d="M44 356H338Q356 356 356 338V42"/><path d="M44 356L356 44"/></g>
    <g fill="#0b0c0e" stroke="#85a6e9"><circle cx="132" cy="134" r="17"/><circle cx="268" cy="268" r="17"/></g>
    <g class="t-a">${[[44, 250], [44, 170], [120, 280], [165, 235], [150, 356], [235, 356]].map(p => `<rect x="${p[0] - 5}" y="${p[1] - 5}" width="10" height="10" rx="2"/>`).join('')}<path d="M44 338l18 18-18 18-18-18z"/></g>
    <g class="t-f">${[[356, 150], [356, 230], [280, 120], [235, 165], [250, 42], [165, 42]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="6"/>`).join('')}<path d="M356 26l18 18-18 18-18-18z"/></g>
    <g text-anchor="middle"><text x="96" y="116">Baron</text><text x="304" y="296">Dragon</text></g>`
};
/* insère mort et réapparition dans la trajectoire */
function route(w, deaths, home) {
  let out = w.map(p => [...p]); if (!R.respawn) return out;
  deaths.filter(t => t < 1).forEach(t => { const p = at(out, t), b = t + R.respawn; out = [...out.filter(q => q[0] < t), [t, ...p], [b - .001, ...p], [b, ...home], ...out.filter(q => q[0] > b)]; });
  return out;
}
function at(w, t) {
  let i = 0; while (i < w.length - 1 && w[i + 1][0] <= t) i++;
  const a = w[i], b = w[i + 1]; if (!b) return [a[1], a[2]];
  const k = ease((t - a[0]) / (b[0] - a[0])); return [mix(a[1], b[1], k), mix(a[2], b[2], k)];
}
function lin(pts, t) { let i = 0; while (i < pts.length - 2 && pts[i + 1][0] <= t) i++; const [a, b] = [pts[i], pts[i + 1]]; return mix(a[1], b[1], clamp((t - a[0]) / (b[0] - a[0]))); }
let team = [], prevCur = -1;
function buildReplay() {
  R = D.replay; prevCur = -1;
  R.events.forEach(e => e.t = e.s / R.len);
  const make = (side, list, home) => list.map((w, i) => { const d = R.deaths.filter(x => x.side === side && x.i === i).map(x => x.t); return { side, i, d, off: !w, w: w ? route(w, d, home) : [[0, 200, 200]] }; });
  team = [...make('a', R.allies, R.home?.[0]), ...make('f', R.foes, R.home?.[1])];
  track0 = Array.from({ length: 301 }, (_, i) => at(team[0].w, i / 300));
  map.setAttribute('aria-label', `Schéma de la partie : ${R.title}`);
  map.innerHTML = `<g id="cam">${R.terrain ?? terrain[G]}<path id="trail" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>
    <g id="marks">${R.deaths.map(({ side, t, xy: p }) => `<path data-t="${t}" d="M${p[0] - 5} ${p[1] - 5}l10 10m0 -10l-10 10" style="stroke:var(--${side === 'a' ? 'ally' : 'foe'})" stroke-width="2.500" stroke-linecap="round" visibility="hidden"/>`).join('')}</g>
    <circle id="ring" fill="none" stroke="#fff"/>
    ${team.slice().reverse().map(m => `<g id="p${m.side}${m.i}">${m.side === 'a' ? `<circle r="${m.i ? 7 : 9}" class="t-a" stroke="${m.i ? '#0b0c0e' : '#fff'}" stroke-width="${m.i ? 2 : 3}"/>` : '<path d="M0 -9L9 0L0 9L-9 0Z" class="t-f" stroke="#0b0c0e" stroke-width="2"/>'}</g>`).join('')}
    <text id="you" text-anchor="middle" style="fill:#fff;font-weight:600;paint-order:stroke;stroke:#0b0c0e;stroke-width:4px">Toi</text></g>`;
  $('rTitle').textContent = R.title; $('rMeta').textContent = R.meta; $('bigL').textContent = R.lab[0]; $('subL').textContent = R.lab[1];
  $('events').innerHTML = R.events.map((e, i) => `<li style="--n:${i}"><time>${mmss(e.s)}</time><b>${e.h}</b><p>${e.d}</p></li>`).join('');
  drawWp();
}
function drawWp() {
  const W = wp.clientWidth, H = wp.clientHeight; if (!W || !R) return;
  const L = 44, [lo, hi] = R.dom, x = t => L + t * (W - L - 6), y = p => 6 + (1 - (p - lo) / (hi - lo)) * (H - 12);
  wp.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const d = R.pts.map(([t, p], i) => `${i ? 'L' : 'M'}${x(t).toFixed(1)} ${y(p).toFixed(1)}`).join('');
  wp.innerHTML = `${R.ticks.map(([p, l]) => `<line class="gl" x1="${L}" x2="${W}" y1="${y(p)}" y2="${y(p)}"/><text x="0" y="${y(p) + 4}">${l}</text>`).join('')}
    <path d="${d}" fill="none" stroke="#24375a" stroke-width="2"/><clipPath id="wc"><rect id="wr" x="0" y="-10" height="${H + 20}" width="0"/></clipPath><path class="line" d="${d}" clip-path="url(#wc)"/><circle id="wd" r="5" fill="#fff" stroke="#0e111b" stroke-width="2"/>`;
  wp._x = x; wp._y = y;
}
function setReplay(t) {
  let cur = 0; R.events.forEach((e, i) => { if (t >= e.t - .002) cur = i; });
  const p = lin(R.pts, t);
  team.forEach(m => {
    const q = at(m.w, t), dead = m.off || m.d.some(d => t >= d - .0005 && (!R.respawn || d >= 1 || t < d + R.respawn)), el = $('p' + m.side + m.i);
    el.setAttribute('transform', `translate(${q[0].toFixed(1)} ${q[1].toFixed(1)})`); el.setAttribute('visibility', dead ? 'hidden' : 'visible');
    if (m === team[0]) { $('you').setAttribute('x', q[0]); $('you').setAttribute('y', q[1] - 16); $('you').setAttribute('visibility', dead ? 'hidden' : 'visible'); }
  });
  $$('#marks path').forEach(m => { const a = t - m.dataset.t; m.setAttribute('visibility', a >= -.002 && (!R.respawn || a < R.respawn * 1.7) ? 'visible' : 'hidden'); });
  const from = R.respawn ? Math.max(0, t - .1) : 0, seg = track0.slice(Math.round(from * 300), Math.round(t * 300) + 1);
  /* coupe la trace à la réapparition */
  let last; $('trail').setAttribute('d', seg.map((q, i) => { const jump = last && Math.hypot(q[0] - last[0], q[1] - last[1]) > 40; last = q; return `${!i || jump ? 'M' : 'L'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }).join(''));
  /* caméra : suit l'action, recule au début et à la fin */
  const E = R.events, n = E[cur + 1], k = n ? ease(clamp((t - E[cur].t) / (n.t - E[cur].t || 1))) : 1;
  const fx = mix(E[cur].x, (n || E[cur]).x, k), fy = mix(E[cur].y, (n || E[cur]).y, k);
  const z = calm ? 1 : 1 + .55 * ease(clamp(t / .15)) * ease(clamp((1.04 - t) / .12)), v = 200 / z;
  const cx = clamp(fx, v, 400 - v), cy = clamp(fy, v, 400 - v);
  $('cam').setAttribute('transform', `translate(200 200) scale(${z.toFixed(3)}) translate(${(-cx).toFixed(1)} ${(-cy).toFixed(1)})`);
  const age = clamp((t - E[cur].t) / .045), ring = $('ring');
  ring.setAttribute('cx', E[cur].x); ring.setAttribute('cy', E[cur].y); ring.setAttribute('r', 6 + age * 46); ring.setAttribute('opacity', cur ? 1 - age : 0); ring.setAttribute('stroke-width', 4 * (1 - age) + .2);
  $('prob').textContent = R.big(t); $('subV').textContent = R.small(t); $('clock').textContent = mmss(t * R.len + .01);
  if (wp._x) { $('wr').setAttribute('width', wp._x(t)); $('wd').setAttribute('cx', wp._x(t)); $('wd').setAttribute('cy', wp._y(p)); }
  scrub.style.setProperty('--p', t * 100 + '%'); scrub.setAttribute('aria-valuetext', `${mmss(t * R.len)}, ${E[cur].h.replace(/<[^>]+>/g, '')}`);
  if (cur !== prevCur) { prevCur = cur; $('events').style.setProperty('--cur', cur); [...$('events').children].forEach((l, i) => l.classList.toggle('on', i === cur)); }
}

/* ---------- Dernières parties, toutes ou avec un seul personnage ---------- */
let sel = null;
const wl = w => `<b class="wl ${w ? '' : w === false ? 'd' : 'n'}">${w ? 'V' : w === false ? 'D' : 'N'}</b>`, has = g => g.delta !== undefined;
function drawMatches(note) {
  const list = sel ? D.all.filter(g => g.name === sel).slice(0, 5) : D.games, n = list.length;
  $('mT').textContent = !sel ? 'Dernières parties' : n > 1 ? `Tes ${n} dernières parties avec ${sel}` : `Ta dernière partie avec ${sel}`; $('mAll').hidden = !sel;
  $('mSub').textContent = note || 'Passe sur une partie pour en voir le détail';
  $('matches').innerHTML = list.map((g, i) => `<li class="${i ? '' : 'on'}" style="--i:${i}"><button type="button" aria-expanded="${!i}">${wl(g.win)}<b style="font-weight:500">${ico(g.art)}${sel ? g.at.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : esc(g.name)}</b><span class="where">${esc(g.where)} · ${g.score}</span><span class="kda">${g.kda}</span><em>${has(g) ? signed(g.delta) : ''}</em><div class="more"><i>${g.more}</i></div></button></li>`).join('');
  $$('#pool button').forEach(b => { const on = b.dataset.name === sel; b.setAttribute('aria-pressed', on); b.parentNode.classList.toggle('sel', on); });
}
async function pickPerso(name) {
  const p = D; sel = sel === name ? null : name; drawMatches();
  const m = $('matches'); m.classList.remove('swap'); m.offsetWidth; m.classList.add('swap');
  if (!sel) return;
  if (innerWidth <= 960) $('mCard').scrollIntoView({ block: 'start' });
  const count = () => p.all.filter(g => g.name === name).length, same = () => D === p && sel === name; if (count() >= 5) return;
  let read = p.read;
  try { if (p.dig) read = await p.dig(name, t => { if (same()) $('mSub').textContent = t; }); }
  catch (e) { if (same()) drawMatches(e instanceof API.Souci ? e.message : 'La recherche dans les parties plus anciennes a échoué.'); return; }
  if (same()) drawMatches(count() < 5 ? `C’est tout ce qu’il y a sur tes ${read} dernières parties` : '');
}
$('pool').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pickPerso(b.dataset.name); });
$('mAll').addEventListener('click', () => { const b = $$('#pool button').find(b => b.dataset.name === sel); pickPerso(sel); b?.focus({ preventScroll: true }); });

/* ---------- Rendu d'un jeu ---------- */
function render() {
  const C = DATA[G]; D = LIVE[G] || demo(G); root.dataset.game = G;
  $$('.switch button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === G));
  const r = D.rank, U = C.unit, T = C.tiers, n = T.length, top = r.tier >= C.fixed - 1, ranked = r.tier >= 0;
  const name = rankName(G, r);
  const val = v => typeof v === 'string' ? `<span class="s">"${esc(v)}"</span>` : `<span class="n">${Array.isArray(v) ? `[${v.join(', ')}]` : v}</span>`, keys = Object.entries(D.json);
  $('hFig').innerHTML = fig(D.pool[0]?.[3] || localArt(G, C.pool[0][0]));
  $('cast').innerHTML = CAST[G].map((c, i) => `<div style="--c:${i - 2};--a:${Math.abs(i - 2)}">${fig(localArt(G, c))}</div>`).join('');
  $('file').textContent = C.file;
  $('json').innerHTML = ['{', ...keys.map(([k, v], i) => `  <span class="k">"${k}"</span>: ${val(v)}${i < keys.length - 1 ? ',' : ''}`), '}'].map((l, i) => `<div><s>${i + 1}</s><span style="--i:${i}">${l}</span></div>`).join('');
  $('hEmblem').innerHTML = $('pEmblem').innerHTML = ranked ? badge(rankImg(G, r)) : '';
  decode($('hRank'), name); decode($('pRank'), name);
  $('hPts').textContent = $('pPts').textContent = !ranked ? 'Pas de rang cette saison' : top ? `${r.pts} ${U}` : `${r.pts} ${U} sur 100`;
  $('hGauge').style.width = '0'; $('hGauge').offsetWidth; $('hGauge').style.width = (!ranked ? 0 : top ? 100 : r.pts) + '%';
  $('hFeed').innerHTML = D.games.slice(0, 3).map(g => `<li>${wl(g.win)}<div>${esc(g.name)} <span>${g.score}</span></div><div>${has(g) ? `${signed(g.delta)} ${U}` : g.kda}</div></li>`).join('');
  $('mq').innerHTML = Array(3).fill(C.words.map(w => `<span>${w}</span>`).join('')).join('');
  $('cTitle').textContent = D.curve.title; $('cSub').textContent = D.curve.sub;
  const games = D.total?.n ?? D.pool.reduce((a, p) => a + p[1], 0), wins = D.total?.w ?? D.pool.reduce((a, p) => a + p[2], 0), W = r.wins ?? wins, A = r.wins !== undefined ? r.wins + r.losses : games;
  $('pStats').innerHTML = [[r.wins !== undefined ? 'Victoires cette saison' : 'Victoires', `${Math.round(W / (A || 1) * 100)} %`], ...D.stats].map(s => `<div><dt>${s[0]}</dt><dd>${s[1]}</dd></div>`).join('');
  $('poolT').textContent = C.poolTitle; $('poolSub').textContent = `Sur tes ${D.read} dernières parties. Clique pour voir les cinq dernières avec chacun.`;
  $('pool').innerHTML = D.pool.map(([p, g, w, art], i) => `<li><button type="button" data-name="${esc(p)}" aria-pressed="false" aria-controls="matches"><div><b>${ico(art)}${esc(p)}</b><span>${w} sur ${g}</span><b>${Math.round(w / g * 100)} %</b></div><span class="meter"><i style="--i:${i};width:${w / g * 100}%"></i></span></button></li>`).join('');
  sel = null; drawMatches();
  $('cmpT').textContent = D.cmpTitle; $('cmpSub').textContent = D.cmp.length ? 'Plus la barre dépasse la ligne, plus tu es en avance' : 'Pas assez de parties pour comparer'; $('cmp').hidden = !D.cmp.length;
  $('cmp').dataset.l = D.cmpLabel;
  $('cmp').innerHTML = D.cmp.map(([l, me, avg, u], i) => `<li data-tip="<b>${l}</b>Toi ${fr(me)}${u}, moyenne ${fr(avg)}${u}"><div><span>${l}</span><b>${fr(me)}${u}</b></div><span class="meter"><i style="--i:${i};width:${Math.min(100, me / (avg || 1) / 1.4 * 100)}%"></i></span></li>`).join('');
  const div = C.divisions * 100, here = r.div * 100 + r.pts, left = i => (i - r.tier) * div - here;
  $('track').innerHTML = T.map((t, i) => {
    const note = !ranked ? 'À atteindre' : i < r.tier ? 'Atteint' : i === r.tier ? `Tu es ici : ${name}, ${r.pts}\u00a0${U}` : i < C.fixed ? `Encore ${left(i)} ${U}` : C.topNote;
    return `<li class="step ${i < r.tier ? 'done' : i === r.tier ? 'me' : ''}" style="--g:${i / (n - 1)}"><div class="e">${badge(tierImg(G, i))}</div><h3>${t}</h3><p>${note}</p></li>`;
  }).join('');
  $('lTitle').textContent = !ranked ? 'Ton premier rang t’attend.' : r.tier === n - 1 ? 'Tu es tout en haut de l’échelle.' : top ? `Prochain rang : ${T[r.tier + 1]}.` : `${left(r.tier + 1)} ${U} te séparent du rang ${T[r.tier + 1]}.`;
  $('lSub').textContent = `Chaque division vaut 100 ${U}. Après ${T[C.fixed - 1]}, seul le classement de ta région compte.`;
  $('kind').textContent = D.live ? 'Profil réel' : 'Profil d’exemple'; $('who').textContent = D.id; $('note').textContent = D.live ? `Calculé sur ${D.note}.` : D.note;
  drawPeak(); drawCurve(); drawHeat(); buildReplay(); measure(); setReplay(shown); setLadder();
}

/* ---------- Meilleur rang et records ---------- */
function drawPeak() {
  const C = DATA[G], p = D.peak, r = D.rank, has = p && p.tier >= 0, n = C.divisions * 100, top = C.fixed - 1;
  const abs = x => x.tier * n + (x.tier < top ? x.div * 100 : 0) + x.pts, art = D.pool[0]?.[3] || localArt(G, C.pool[0][0]);
  $('kFig').innerHTML = fig(art); $('podium').dataset.kind = art.kind;
  $('kEmblem').innerHTML = has ? badge(rankImg(G, p)) : '';
  $('kRank').textContent = has ? `${rankName(G, p)}, ${p.pts}\u00a0${C.unit}` : 'Pas encore de rang.';
  $('kWhen').textContent = has ? p.when : 'Joue tes parties de placement pour lancer le suivi.';
  $('kGap').textContent = !has ? '' : r.tier < 0 ? 'Tu n’es pas classé en ce moment.' : API.rankScore(r) >= API.rankScore(p) ? 'Tu es à ton plus haut niveau en ce moment.' : p.tier > top || abs(p) <= abs(r) ? `Aujourd’hui : ${rankName(G, r)}, ${r.pts}\u00a0${C.unit}.` : `Encore ${abs(p) - abs(r)}\u00a0${C.unit} pour l’égaler.`;
  $('kSub').textContent = D.live ? `Records sur ${D.note}` : 'Records du profil d’exemple';
  $('records').innerHTML = D.records.map(([l, v, ctx, name, a], i) => `<li style="--i:${i}">${a ? `<img src="${esc(a.icon)}" alt="" onerror="this.remove()">` : ''}<div><span>${l}</span><strong data-v="${esc(v)}">${esc(v)}</strong><p><b>${esc(name)}</b> · ${esc(ctx)}</p></div></li>`).join('');
  if (!$('records').classList.contains('wait')) countUp();
}
/* les chiffres montent de zéro à leur valeur */
function countUp() {
  if (calm) return;
  $$('strong', $('records')).forEach((el, i) => {
    const v = el.dataset.v, m = /^\d+(?:,(\d+))?/.exec(v); if (!m) return;
    const to = +m[0].replace(',', '.'), dec = m[1]?.length || 0, rest = v.slice(m[0].length), t0 = performance.now() + i * 90;
    (function step(t) { const k = clamp((t - t0) / 1000); el.textContent = k < 1 ? (to * (1 - (1 - k) ** 3)).toFixed(dec).replace('.', ',') + rest : v; if (k < 1 && el.isConnected) requestAnimationFrame(step); })(t0);
  });
}

/* ---------- Pages : accueil et comparatif ---------- */
function goPage(first) {
  const h = location.hash.slice(1), v = h === 'comparatif' ? 'vs' : 'home'; if (v === view && !first) return;
  const apply = () => {
    view = v; $('top').hidden = v === 'vs'; $('vs').hidden = v !== 'vs'; hideTip(); lastY = 0; vel = 0; nav.classList.remove('away');
    if (v === 'vs') { scrollTo({ top: 0, behavior: 'instant' }); RS.vs.open(); return; }
    if (first) { if (h) $(h)?.scrollIntoView({ behavior: 'instant' }); return; }
    sizeDots(); drawCurve(); drawWp(); measure(); setReplay(shown); setLadder();
    if (h && h !== 'top' && $(h)) $(h).scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: 0, behavior: 'instant' });
    if (LIVE.id && !LIVE[G]) follow();
  };
  if (first || calm || !document.startViewTransition) return apply();
  document.startViewTransition(apply).ready.then(() => root.animate({ clipPath: v === 'vs' ? ['inset(0 0 0 100%)', 'inset(0)'] : ['inset(0 100% 0 0)', 'inset(0)'] }, { duration: 700, easing: 'cubic-bezier(.65,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
}

/* Changement de jeu : un cercle s'ouvre depuis le bouton */
function switchTo(g, ev) {
  if (g === G) return;
  const apply = () => { G = g; render(); if (view === 'vs') RS.vs.game(); else follow(); try { localStorage.setItem('riftspike-jeu', g); } catch {} };
  if (!document.startViewTransition || calm) return apply();
  const b = ev.currentTarget.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
  const vt = document.startViewTransition(apply);
  vt.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px at ${x}px ${y}px)`] }, { duration: 850, easing: 'cubic-bezier(.65,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
}
$$('.switch button').forEach(b => b.addEventListener('click', e => switchTo(b.dataset.g, e)));

/* ---------- Survols ---------- */
const openMatch = li => { if (li) $$('li', $('matches')).forEach(l => { const on = l === li; l.classList.toggle('on', on); l.firstChild.setAttribute('aria-expanded', on); }); };
$('matches').addEventListener('pointerover', e => openMatch(e.target.closest('li')));
$('matches').addEventListener('focusin', e => openMatch(e.target.closest('li')));
$('matches').addEventListener('click', e => openMatch(e.target.closest('li')));
$('cmp').addEventListener('pointermove', e => { const l = e.target.closest('li'); l ? showTip(l.dataset.tip, e.clientX, e.clientY) : hideTip(); });
$('cmp').addEventListener('pointerleave', hideTip);
addEventListener('scroll', hideTip, { passive: true });

const pill = $('pill');
$$('.nav nav a').forEach(a => a.addEventListener('pointerenter', () => { pill.style.cssText = `opacity:1;width:${a.offsetWidth}px;transform:translateX(${a.offsetLeft}px)`; }));
document.querySelector('.nav nav').addEventListener('pointerleave', () => pill.style.opacity = 0);

const mouse = { x: -999, y: -999, nx: 0, ny: 0 };
if (matchMedia('(hover:hover)').matches && !calm) {
  $('bento').addEventListener('pointermove', e => {
    $$('.card', $('bento')).forEach(c => {
      const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, T = +c.dataset.tilt, over = x > 0 && y > 0 && x < r.width && y < r.height;
      c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
      c.style.setProperty('--ty', over ? (x / r.width - .5) * T + 'deg' : '0deg'); c.style.setProperty('--tx', over ? (.5 - y / r.height) * T + 'deg' : '0deg');
    });
  });
  $('bento').addEventListener('pointerleave', () => $$('.card', $('bento')).forEach(c => { c.style.setProperty('--tx', '0deg'); c.style.setProperty('--ty', '0deg'); }));
  $$('[data-mag]').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.setProperty('--bx', (e.clientX - r.left - r.width / 2) * .22 + 'px'); b.style.setProperty('--by', (e.clientY - r.top - r.height / 2) * .3 + 'px'); });
    b.addEventListener('pointerleave', () => { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); });
  });
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.nx = e.clientX / innerWidth - .5; mouse.ny = e.clientY / innerHeight - .5; }, { passive: true });
}

/* ---------- Recherche d'un vrai compte ---------- */
const input = $('riotid'), field = document.querySelector('.field'), go = field.querySelector('.btn'), JEU = { val: 'Valorant', lol: 'League of Legends' };
let srv = null, ticket = 0;
function say(text, bad) { $('msg').textContent = text; $('msg').classList.toggle('bad', !!bad); }
function busy(on) { field.classList.toggle('busy', on); go.disabled = on; const s = go.firstElementChild; s.dataset.t = s.textContent = on ? 'Recherche…' : 'Voir mes stats'; }
async function greet() {
  srv = await API.state(); if (ticket) return;
  say(!srv ? 'Le profil affiché est un exemple. La recherche de compte n’est pas encore ouverte.' : srv[G] ? 'Le profil affiché est un exemple. Entre ton Riot ID pour voir le tien.' : API.local ? `Pour chercher un compte ${JEU[G]}, ajoute ta clé dans le fichier cles.txt.` : `Le profil affiché est un exemple. La recherche ${JEU[G]} n’est pas encore ouverte.`);
}
async function search(id, g, jump) {
  const mine = ++ticket; busy(true);
  const live = t => { if (mine === ticket) { say(t); if (!jump) $('note').textContent = t; } };
  live('Recherche du compte…');
  try {
    const p = await API.load(g, id, live); if (mine !== ticket) return;
    if (LIVE.id !== id) { LIVE.val = LIVE.lol = null; LIVE.id = id; }
    LIVE[g] = p; if (g === G) { shown = 0; scrub.value = 0; render(); }
    say(`Profil ${JEU[g]} de ${p.id} chargé.`); if (jump) $('profil').scrollIntoView();
  } catch (e) {
    if (mine !== ticket) return; if (!(e instanceof API.Souci)) console.error(e);
    const t = e instanceof API.Souci ? e.message : 'Une réponse inattendue a bloqué la lecture de ce compte. Réessaie dans un moment.';
    say(t, true); if (!jump) $('note').textContent = t;
  } finally { if (mine === ticket) busy(false); }
}
/* au changement de jeu, charge aussi le compte déjà recherché */
function follow() {
  if (LIVE.id && !LIVE[G]) search(LIVE.id, G, false);
  else { ticket++; busy(false); if (LIVE[G]) say(`Profil ${JEU[G]} de ${LIVE[G].id} chargé.`); else { ticket = 0; greet(); } }
}
$('search').addEventListener('submit', async e => {
  e.preventDefault(); const v = input.value.trim().replace(/\s*#\s*/, '#');
  if (!/^[^#]{3,16}#[\p{L}\p{N}]{3,5}$/u.test(v)) {
    say('Écris ton Riot ID en entier, par exemple Pseudo#EUW.', true); input.setAttribute('aria-invalid', 'true');
    field.classList.remove('shake'); field.offsetWidth; field.classList.add('shake'); input.focus(); return;
  }
  input.removeAttribute('aria-invalid'); srv = await API.state();
  if (!srv) { say('La recherche de compte n’est pas disponible pour le moment.', true); return; }
  if (!API.local && !srv[G]) { say(`La recherche ${JEU[G]} n’est pas encore ouverte.`, true); return; }
  search(v, G, true);
});
$('again').addEventListener('click', () => { scrollTo({ top: 0 }); input.focus({ preventScroll: true }); });

/* ---------- Titres et cartes au scroll ---------- */
const heads = $$('[data-words]').map(h => { const t = h.textContent; h.setAttribute('aria-label', t); h.innerHTML = t.split(' ').map(w => `<span class="w" aria-hidden="true">${w}</span>`).join(' '); return { h, w: $$('.w', h) }; });
if (!calm) {
  const show = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => { show.unobserve(e.target); setTimeout(() => { e.target.classList.remove('wait'); if (e.target.id === 'records') countUp(); }, i * 110); }), { rootMargin: '0px 0px -10% 0px' });
  [...$$('.card'), $('records'), $('vRows')].forEach(c => { c.classList.add('wait'); show.observe(c); });
}
const links = $$('.nav nav a');

/* ---------- Champ de points de l'accueil ---------- */
const cv = $('dots'), cx2 = cv.getContext('2d'); let cw = 0, chh = 0;
function sizeDots() { const d = Math.min(devicePixelRatio || 1, 1.5); cw = cv.clientWidth; chh = cv.clientHeight; if (!cw) return; cv.width = cw * d; cv.height = chh * d; cx2.setTransform(d, 0, 0, d, 0, 0); }
function drawDots(t, sy) {
  cx2.clearRect(0, 0, cw, chh); cx2.fillStyle = '#85a6e9';
  const S = 34, my = mouse.y + sy;
  for (let y = S / 2; y < chh; y += S) for (let x = S / 2; x < cw; x += S) {
    const wave = Math.sin(x * .008 + t * .0007) * Math.cos(y * .011 - t * .0005), dx = x - mouse.x, dy = y - my, d = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - d / 190);
    const s = 1.1 + wave * .7 + f * 2.6; cx2.globalAlpha = .2 + Math.max(0, wave) * .4 + f * .6;
    cx2.fillRect(x + dx / d * f * 26 - s / 2, y + dy / d * f * 26 - s / 2 + wave * 6, s, s);
  }
  cx2.globalAlpha = 1;
}

/* ---------- Boucle de scroll ---------- */
const podium = $('podium'), rep = $('replay'), lad = $('rangs'), trackEl = $('track'), end = $('end'), stage = $('stageIn'), nav = $('nav'), mq = $('mq');
let vh = innerHeight, repTop = 0, repLen = 1, ladTop = 0, ladLen = 1, over = 0, shown = 0, ladP = 0, mqX = 0, lastY = scrollY, vel = 0, dragging = false, rx = 4, ry = -12;
function measure() {
  vh = innerHeight; over = Math.max(0, trackEl.scrollWidth - root.clientWidth);
  if (!calm) lad.style.height = `calc(100svh + ${over}px)`;
  if (view === 'vs') return;
  repTop = rep.offsetTop; repLen = rep.offsetHeight - vh; ladTop = lad.offsetTop; ladLen = Math.max(1, lad.offsetHeight - vh);
}
function setLadder() {
  if (!calm) trackEl.style.transform = `translate3d(${-ladP * over}px,0,0)`;
  if (calm) return; const mid = root.clientWidth / 2;
  [...trackEl.children].forEach(s => { const r = s.getBoundingClientRect(); s.style.setProperty('--f', clamp(1 - Math.abs(r.left + r.width / 2 - mid) / (mid * 1.1)).toFixed(3)); });
}
scrub.addEventListener('pointerdown', () => dragging = true); addEventListener('pointerup', () => dragging = false);
scrub.addEventListener('input', () => { const v = scrub.value / 1000; if (calm) { shown = v; setReplay(v); } else scrollTo({ top: repTop + repLen * (.04 + v * .92), behavior: 'instant' }); });
let lastT = 0;
/* lissage calé sur le temps réel : même rendu à 30, 60 ou 144 images par seconde */
function frame(t) {
  const dt = Math.min(1000, t - lastT) / 16.7, soft = k => 1 - (1 - k) ** dt; lastT = t;
  const y = scrollY, dy = y - lastY; lastY = y; vel = mix(vel, dy / dt, soft(.12));
  $('bar').style.transform = `scaleX(${clamp(y / (root.scrollHeight - vh))})`;
  nav.classList.toggle('solid', y > 40);
  if (dy > 4 && y > 500) nav.classList.add('away'); else if (dy < -2 || y < 500) nav.classList.remove('away');
  if (view === 'vs') { if (y < vh * 1.3) RS.vs.frame(y); links.forEach(a => a.classList.toggle('on', a.hash === '#comparatif')); requestAnimationFrame(frame); return; }
  if (y < vh * 1.3) {
    rx = mix(rx, 4 - mouse.ny * 12, soft(.07)); ry = mix(ry, -12 + mouse.nx * 18, soft(.07)); const h = clamp(y / vh);
    stage.style.setProperty('--rx', rx + h * 22 + 'deg'); stage.style.setProperty('--ry', ry + 'deg'); stage.style.setProperty('--h', h);
    drawDots(t, y);
  }
  mqX -= Math.min(3, dt) * (.7 + Math.abs(vel) * .35); const third = mq.scrollWidth / 3; if (third && -mqX > third) mqX += third;
  mq.style.transform = `translate3d(${mqX}px,0,0) skewX(${clamp(-vel * .35, -14, 14)}deg)`;
  if (y > repTop - vh * 1.1 && y < repTop + repLen + vh) {
    const enter = clamp((y - repTop + vh) / vh);
    map.style.setProperty('--tilt', 58 * (1 - ease(enter)) + 'deg'); map.style.setProperty('--ms', .82 + .18 * ease(enter));
    const goal = clamp(((y - repTop) / repLen - .04) / .92), next = Math.abs(goal - shown) < .0004 ? goal : mix(shown, goal, soft(.16));
    if (next !== shown) { shown = next; setReplay(shown); if (!dragging) scrub.value = Math.round(shown * 1000); }
  }
  if (y > ladTop - vh && y < ladTop + ladLen + vh) { const g = clamp((y - ladTop) / ladLen); if (Math.abs(g - ladP) > .0002) { ladP = mix(ladP, g, soft(.14)); setLadder(); } }
  heads.forEach(({ h, w }) => { const p = clamp((vh * .92 - h.getBoundingClientRect().top) / (vh * .42)); w.forEach((s, i) => s.classList.toggle('lit', p * w.length > i)); });
  end.style.setProperty('--u', ease(clamp((y + vh - end.offsetTop) / vh)));
  const pr = podium.getBoundingClientRect(); if (pr.top < vh && pr.bottom > 0) { podium.style.setProperty('--q', clamp((vh - pr.top) / (vh + pr.height)).toFixed(4)); podium.style.setProperty('--px', mouse.nx * 24 + 'px'); }
  links.forEach(a => { const r = $(a.hash.slice(1))?.getBoundingClientRect(); a.classList.toggle('on', !!r && r.top < vh * .5 && r.bottom > vh * .5); });
  requestAnimationFrame(frame);
}

/* ---------- Démarrage ---------- */
function start(s = {}) {
  try { const g = s.g || localStorage.getItem('riftspike-jeu'); if (DATA[g]) G = g; } catch {}
  if (s.id) input.value = s.id;
  if (s.vs) RS.vs.restore(s.vs);
  render(); sizeDots(); setLadder(); greet(); goPage(true); addEventListener('hashchange', () => goPage());
  const ro = new ResizeObserver(() => { if (view === 'vs') return RS.vs.resize(); sizeDots(); drawCurve(); drawWp(); measure(); setReplay(shown); setLadder(); }); ro.observe(document.body);
  addEventListener('resize', () => { hideTip(); tip.style.transform = ''; sizeDots(); measure(); });
  if (calm) { heads.forEach(({ w }) => w.forEach(s => s.classList.add('lit'))); drawDots(0, 0); nav.classList.add('solid'); }
  else requestAnimationFrame(frame);
}
Object.assign(RS, { $, $$, clamp, mix, fr, signed, esc, badge, rankName, rankImg, rankScore: API.rankScore, demo, localArt, fig, decode, showTip, hideTip, calm, mouse, game: () => G, live: () => LIVE, server: async () => srv = await API.state() });
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ g: G, id: input.value, vs: RS.vs.state() }));
RS.boot = () => hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
