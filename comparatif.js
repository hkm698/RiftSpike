/* Page Comparatif : deux comptes Riot face à face. S'appuie sur les outils partagés par script.js (RS). */
{
const { $, $$, clamp, mix, fr, signed, esc, badge, rankName, rankScore, demo, fig, decode, showTip, hideTip, calm, mouse } = RS;
const A = $('cA'), B = $('cB'), box = $('duel'), go = box.querySelector('.btn'), chart = $('vChart');
let pair = null, pairs = { val: null, lol: null }, ids = null, turn = 0, seen = '';

/* Profil adverse d'exemple, dans la même forme que demo() */
function rival(g) {
  const d = DATA[g], r = d.rival; let v = 0;
  return { id: 'Rival#EUW', rank: r.rank, peak: null, pool: r.pool.map(p => [...p, RS.localArt(g, p[0])]), duel: r.duel, curve: { unit: d.unit, values: [0, ...r.deltas.map(x => v += x)] } };
}

function say(t, bad) { $('vMsg').textContent = t; $('vMsg').classList.toggle('bad', !!bad); }
function busy(on) { box.classList.toggle('busy', on); go.disabled = on; const s = go.firstElementChild; s.dataset.t = s.textContent = on ? 'Lecture…' : 'Comparer'; }

function draw() {
  const g = RS.game(), M = API.METRICS[g];
  pair = pairs[g] || [demo(g), rival(g)];
  const [a, b] = pair, short = p => p.id.split('#')[0], sa = rankScore(a.rank), sb = rankScore(b.rank);
  ['a', 'b'].forEach((k, i) => {
    const p = pair[i], art = p.pool[0]?.[3];
    $('vF' + k).innerHTML = art ? fig(art) : ''; $('vE' + k).innerHTML = p.rank.tier >= 0 ? badge(RS.rankImg(g, p.rank)) : '';
    decode($('vN' + k), p.id); $('vR' + k).textContent = rankName(g, p.rank) + (p.rank.tier >= 0 ? `, ${p.rank.pts}\u00a0${DATA[g].unit}` : '');
    $('vH' + k).classList.toggle('ahead', i ? sb > sa : sa > sb);
    $('vP' + k).innerHTML = `<h3><i class="${k}"></i>${esc(short(p))}</h3><ul>${p.pool.slice(0, 3).map(([n, c, w, art]) => `<li>${art ? `<img src="${esc(art.icon)}" alt="">` : ''}<b>${esc(n)}</b><span>${w} sur ${c}</span><em>${Math.round(w / c * 100)} %</em></li>`).join('')}</ul>`;
  });
  let wa = 0, wb = 0;
  $('vRows').innerHTML = M.map(([l, u], i) => {
    const x = a.duel[i], y = b.duel[i], top = Math.max(x, y) || 1, w = x > y ? 'a' : y > x ? 'b' : ''; if (w === 'a') wa++; if (w === 'b') wb++;
    const gap = !w ? 0 : u ? Math.abs(x - y) : Math.round((top / (Math.min(x, y) || top) - 1) * 100);
    return `<li class="${w}" style="--i:${i}" data-tip="<b>${l}</b>${w ? `${esc(esc(short(w === 'a' ? a : b)))} devant${gap ? ` de ${gap}${u ? ` point${gap > 1 ? 's' : ''}` : ' %'}` : ''}` : 'Égalité'}"><span>${l}</span><b>${fr(x)}${u}</b><div class="bar l"><i style="width:${x / top * 100}%"></i></div><div class="bar r"><i style="width:${y / top * 100}%"></i></div><b>${fr(y)}${u}</b></li>`;
  }).join('');
  $('vTitle').textContent = wa === wb ? `Égalité : ${wa} stats chacun.` : `${short(wa > wb ? a : b)} mène sur ${Math.max(wa, wb)} stats sur ${M.length}.`;
  const same = a.curve.unit === b.curve.unit; $('vCurveBox').hidden = !same;
  $('vCurveT').textContent = a.curve.unit === 'bilan' ? 'Victoires moins défaites, partie après partie' : `${DATA[g].unit} gagnés, partie après partie`;
  drawChart(); reveal();
}
/* rejoue l'entrée des combattants à chaque nouveau duel */
function reveal() { const v = $('arena'); if (calm) return; v.classList.remove('go'); v.offsetWidth; v.classList.add('go'); }

let X, Y, lines;
function drawChart() {
  const W = chart.clientWidth, H = chart.clientHeight; if (!W || !pair) return;
  lines = pair.map(p => { const v = p.curve.values.slice(-21); return v.map(n => n - v[0]); });
  const n = Math.max(...lines.map(l => l.length)) - 1 || 1, all = lines.flat(), lo = Math.min(0, ...all), hi = Math.max(1, ...all), pad = (hi - lo) * .12, R = W - 110;
  X = i => 4 + i / n * (R - 4); Y = v => 8 + (1 - (v - lo + pad) / (hi - lo + pad * 2)) * (H - 36);
  const path = l => l.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(''), ends = lines.map(l => Y(l.at(-1)));
  if (Math.abs(ends[0] - ends[1]) < 20) { const m = (ends[0] + ends[1]) / 2, up = ends[0] <= ends[1] ? 0 : 1; ends[up] = m - 10; ends[1 - up] = m + 10; }
  chart.setAttribute('viewBox', `0 0 ${W} ${H}`);
  chart.innerHTML = `<line class="gl" x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}"/><text x="4" y="${H - 4}">Départ</text><text x="${R}" y="${H - 4}" text-anchor="end">Dernière partie</text>
    ${lines.map((l, k) => `<path class="line ${k ? 'lb' : 'la'}" pathLength="1" d="${path(l)}"/><circle cx="${X(l.length - 1)}" cy="${Y(l.at(-1))}" r="5" class="${k ? 't-f' : 't-a'}" stroke="#0d172b" stroke-width="2"/><text x="${R + 12}" y="${ends[k] + 5}" style="fill:#fff">${esc(pair[k].id.split('#')[0].replace(/^(.{10}).{2,}$/u, '$1…'))}</text>`).join('')}
    <g id="vCross" visibility="hidden"><line y1="0" y2="${H - 26}" stroke="#8798c1"/><circle r="5" fill="#fff"/><circle r="5" fill="#fff"/></g>`;
  chart.setAttribute('aria-label', `Évolution : ${pair.map((p, k) => `${p.id} ${signed(lines[k].at(-1))}`).join(', ')}.`);
}
chart.addEventListener('pointermove', e => {
  const r = chart.getBoundingClientRect(), n = Math.max(...lines.map(l => l.length)) - 1 || 1, i = clamp(Math.round((e.clientX - r.left - 4) / (X(n) - 4) * n), 0, n), c = $('vCross');
  c.setAttribute('visibility', 'visible'); c.children[0].setAttribute('x1', X(i)); c.children[0].setAttribute('x2', X(i));
  lines.forEach((l, k) => { const v = l[Math.min(i, l.length - 1)]; c.children[k + 1].setAttribute('cx', X(Math.min(i, l.length - 1))); c.children[k + 1].setAttribute('cy', Y(v)); });
  showTip(`<b>${i ? `Partie ${i}` : 'Départ'}</b>${pair.map((p, k) => `${esc(p.id.split('#')[0])} : ${signed(lines[k][Math.min(i, lines[k].length - 1)]) || 0}`).join('<br>')}`, r.left + X(i), r.top + 40);
});
chart.addEventListener('pointerleave', () => { $('vCross')?.setAttribute('visibility', 'hidden'); hideTip(); });
$('vRows').addEventListener('pointermove', e => { const l = e.target.closest('li'); l ? showTip(l.dataset.tip, e.clientX, e.clientY) : hideTip(); });
$('vRows').addEventListener('pointerleave', hideTip);

async function run() {
  const g = RS.game(), mine = ++turn, out = []; busy(true);
  try {
    for (const [i, id] of ids.entries()) out.push(await API.load(g, id, t => { if (mine === turn) say(`Compte ${i + 1} sur 2. ${t}`); }, { light: true }));
    if (mine !== turn) return;
    pairs[g] = out; draw(); say(`${out[0].id} contre ${out[1].id}, sur ${out[0].note} et ${out[1].note}.`);
  } catch (e) {
    if (mine !== turn) return; if (!(e instanceof API.Souci)) console.error(e);
    say(`${out.length ? 'Deuxième' : 'Premier'} compte : ${e instanceof API.Souci ? e.message : 'réponse inattendue, réessaie dans un moment.'}`, true);
  } finally { if (mine === turn) busy(false); }
}
const OK = /^[^#]{3,16}#[\p{L}\p{N}]{3,5}$/u, clean = i => i.value.trim().replace(/\s*#\s*/, '#');
box.addEventListener('submit', async e => {
  e.preventDefault(); const a = clean(A), b = clean(B), wrong = !OK.test(a) ? A : !OK.test(b) ? B : null;
  A.removeAttribute('aria-invalid'); B.removeAttribute('aria-invalid');
  if (wrong || a.toLowerCase() === b.toLowerCase()) {
    say(wrong ? 'Écris les deux Riot ID en entier, par exemple Pseudo#EUW.' : 'Entre deux comptes différents.', true); (wrong || B).setAttribute('aria-invalid', 'true'); (wrong || B).focus();
    box.classList.remove('shake'); box.offsetWidth; box.classList.add('shake'); return;
  }
  const s = await RS.server(); if (!s) { say('La recherche de compte n’est pas disponible pour le moment.', true); return; }
  if (!API.local && !s[RS.game()]) { say('La recherche n’est pas encore ouverte pour ce jeu.', true); return; }
  ids = [a, b]; pairs = { val: null, lol: null }; run();
});

RS.vs = {
  open() { if (!A.value && RS.live().id) A.value = RS.live().id; this.game(); },
  async game() {
    const g = RS.game(); turn++; busy(false); draw();
    if (ids && !pairs[g]) return run();
    if (pairs[g]) return say(`${pairs[g][0].id} contre ${pairs[g][1].id}, sur ${pairs[g][0].note} et ${pairs[g][1].note}.`);
    const k = turn, s = await RS.server(); if (k !== turn) return;
    say(!s || (!API.local && !s[g]) ? 'Comparaison d’exemple. La recherche de compte n’est pas encore ouverte.' : s[g] ? 'Comparaison d’exemple. Entre deux Riot ID pour comparer de vrais comptes.' : 'Comparaison d’exemple. Pour de vrais comptes, ajoute ta clé dans le fichier cles.txt.');
  },
  resize: drawChart,
  frame(y) { ['a', 'b'].forEach((k, i) => { const f = $('vF' + k); f.style.setProperty('--px', mouse.nx * (i ? -26 : 26) + 'px'); f.style.setProperty('--py', y * .16 + mouse.ny * 14 + 'px'); }); },
  state: () => ({ cA: A.value, cB: B.value }), restore(s) { if (s.cA) A.value = s.cA; if (s.cB) B.value = s.cB; }
};
RS.boot();
}
