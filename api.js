/* Vraies données : appelle le serveur local ou, en ligne, le relais indiqué dans config.js, puis traduit les réponses dans le format affiché par script.js.
   LoL : API officielle de Riot. Valorant : API communautaire HenrikDev. */
const API = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const enc = encodeURIComponent, sum = (a, f) => a.reduce((n, x) => n + (f(x) || 0), 0);
  const r1 = n => Math.round(n * 10) / 10, pc = (a, b) => b ? Math.round(a / b * 100) : 0;
  const fr = n => String(n).replace('.', ',');
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const gold = v => (v > 0 ? '+' : v < 0 ? '−' : '') + fr(Math.abs(r1(v))) + ' k';
  const plural = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
  const lin = (p, t) => { let i = 0; while (i < p.length - 2 && p[i + 1][0] <= t) i++; const a = p[i], b = p[i + 1] || a, w = b[0] - a[0]; return a[1] + (b[1] - a[1]) * (w > 0 ? Math.min(1, Math.max(0, (t - a[0]) / w)) : 1); };

  /* Nom d'un personnage dans le replay : vert pour ton équipe, rouge pour l'adversaire */
  const camp = (name, ally) => `<em class="${ally ? 'ally' : 'foe'}">${esc(name)}</em>`;

  class Souci extends Error {}
  const src = { lol: 'Riot', val: 'HenrikDev' }, jeu = { lol: 'League of Legends', val: 'Valorant' };
  const local = ['localhost', '127.0.0.1'].includes(location.hostname), base = local ? '' : RELAIS.trim().replace(/\/+$/, '').replace(/^(?!https?:\/\/)(?=.)/, 'https://');
  async function call(game, path, host, tries = 0) {
    let r;
    try { r = await fetch(`${base}/api/${game}?${host ? `h=${host}&` : ''}p=${enc(path)}`); } catch { throw new Souci(local ? 'Le serveur local ne répond plus. Relance « Lancer le site.bat ».' : 'La recherche ne répond pas pour le moment. Réessaie dans quelques minutes.'); }
    if (r.ok) return r.json();
    const wait = +r.headers.get('Retry-After') || 60;
    /* petite pause demandée par l'API : on attend et on reprend sans déranger */
    if (r.status === 429 && wait <= 15 && tries < 4) { await new Promise(ok => setTimeout(ok, wait * 1000 + 300)); return call(game, path, host, tries + 1); }
    const body = await r.json().catch(() => ({}));
    if (!local && (r.status === 401 || r.status === 403)) throw Object.assign(new Souci(`La recherche ${jeu[game]} est indisponible pour le moment.`), { status: r.status });
    if (body.erreur === 'cle') throw new Souci(`Il manque la clé ${src[game]} dans le fichier cles.txt.`);
    throw Object.assign(new Souci({
      401: `La clé ${src[game]} est refusée. Vérifie-la dans cles.txt.`,
      403: game === 'lol' ? 'La clé Riot est expirée ou refusée. Ouvre « Changer la cle Riot.bat » dans le dossier du site, puis relance la recherche.' : 'La clé HenrikDev est refusée. Vérifie-la dans cles.txt.',
      404: 'Compte introuvable. Vérifie le pseudo et ce qui suit le #.',
      429: `Trop de recherches d’un coup. Réessaie dans ${plural(wait, 'seconde')}.`
    }[r.status] || `Le service ${src[game]} ne répond pas pour le moment. Réessaie dans quelques minutes.`), { status: r.status });
  }

  function pool(games) {
    const m = new Map(); games.forEach(g => { const p = m.get(g.name) || [g.name, 0, 0, g.art]; p[1]++; if (g.win) p[2]++; m.set(g.name, p); });
    return [...m.values()].sort((a, b) => b[1] - a[1] || b[2] - a[2]).slice(0, 5);
  }

  /* Stats du comparatif, dans l'ordre du tableau `duel` de chaque profil */
  const METRICS = {
    val: [['Victoires', ' %'], ['K/D', ''], ['Tirs à la tête', ' %'], ['Score de combat', ''], ['Dégâts par manche', ''], ['Éliminations par partie', ''], ['Record d’éliminations', ''], ['Victoires d’affilée', '']],
    lol: [['Victoires', ' %'], ['KDA', ''], ['Sbires par minute', ''], ['Dégâts par minute', ''], ['Vision par minute', ''], ['Participation', ' %'], ['Record d’éliminations', ''], ['Victoires d’affilée', '']]
  };
  /* Sert uniquement à dire quel rang officiel est le plus haut */
  const rankScore = r => !r || r.tier < 0 ? -1 : r.tier * 1e5 + r.div * 1e4 + r.pts;
  /* Records : la meilleure partie pour chaque stat. `games` va de la plus récente à la plus ancienne */
  const best = (games, f) => games.reduce((a, g) => f(g) > f(a) ? g : a);
  const record = (games, label, f, show, ctx) => { const g = best(games, f); return [label, show(f(g)), ctx(g), g.name, g.art]; };
  function streak(games) {
    let n = 0, top = 0, at = games[0]; [...games].reverse().forEach(g => { n = g.win ? n + 1 : 0; if (n > top) { top = n; at = g; } });
    return { top, row: ['Victoires d’affilée', String(top), top ? `Sur ${games.length} partie${games.length > 1 ? 's' : ''}` : 'Aucune victoire sur ces parties', at.name, at.art] };
  }
  const jour = d => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  /* ---------- League of Legends ---------- */
  const DD = 'https://ddragon.leagueoflegends.com/cdn';
  function champArt(p) {
    const id = champId[p.championId]; if (!id) return null;
    return { kind: 'splash', icon: `${DD}/${ddv}/img/champion/${id}.png`, full: `${DD}/img/champion/centered/${id === 'Fiddlesticks' ? 'FiddleSticks' : id}_0.jpg` };
  }
  /* Riot ne donne que le rang actuel : le site retient sur ce PC le plus haut rang qu'il a vu */
  function lolPeak(puuid, queue, rank) {
    const key = `riftspike-pic:${queue}:${puuid}`, today = new Date().toISOString(); let s = null;
    try { s = JSON.parse(localStorage.getItem(key)); } catch {}
    if (rank.tier >= 0 && (!s || rankScore(rank) > rankScore(s.rank))) { s = { rank, at: today, since: s?.since || today }; try { localStorage.setItem(key, JSON.stringify(s)); } catch {} }
    if (!s) return null;
    return { ...s.rank, when: s.since.slice(0, 10) === today.slice(0, 10) ? 'Riot ne communique pas les anciens rangs. Le site retient ton plus haut rang à partir d’aujourd’hui.' : `Vu le ${jour(s.at)}. Riot ne communique pas les anciens rangs : le site suit ce compte depuis le ${jour(s.since)}.` };
  }
  const cluster = p => /^(euw1|eun1|tr1|ru|me1)$/.test(p) ? 'europe' : /^(na1|br1|la1|la2)$/.test(p) ? 'americas' : /^(kr|jp1)$/.test(p) ? 'asia' : 'sea';
  const TIERS = ['IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'EMERALD', 'DIAMOND', 'MASTER', 'GRANDMASTER', 'CHALLENGER'];
  const POSTE = { TOP: 'Haut', JUNGLE: 'Jungle', MIDDLE: 'Milieu', BOTTOM: 'Bas', UTILITY: 'Support' };
  let champs, champId = {}, ddv = '';
  async function champNames() {
    if (champs) return champs;
    try {
      const [v] = await (await fetch('https://ddragon.leagueoflegends.com/api/versions.json')).json();
      const d = (await (await fetch(`https://ddragon.leagueoflegends.com/cdn/${v}/data/fr_FR/champion.json`)).json()).data;
      champs = Object.fromEntries(Object.values(d).map(c => [+c.key, c.name])); champId = Object.fromEntries(Object.values(d).map(c => [+c.key, c.id])); ddv = v;
    } catch { return {}; }
    return champs;
  }

  async function lol(name, tag, say, light) {
    say('Recherche du compte…');
    const acc = await call('lol', `/riot/account/v1/accounts/by-riot-id/${enc(name)}/${enc(tag)}`, 'europe');
    const { region } = await call('lol', `/riot/account/v1/region/by-game/lol/by-puuid/${acc.puuid}`, 'europe').catch(e => { if (e.status === 404) throw new Souci('Ce compte n’a pas de profil League of Legends.'); throw e; });
    const plat = region.toLowerCase(), clu = cluster(plat);
    const entries = await call('lol', `/lol/league/v4/entries/by-puuid/${acc.puuid}`, plat);
    const solo = entries.find(e => e.queueType === 'RANKED_SOLO_5x5'), flex = entries.find(e => e.queueType === 'RANKED_FLEX_SR');
    let qid = 420; const ids = (q, start = 0) => { qid = q; return call('lol', `/lol/match/v5/matches/by-puuid/${acc.puuid}/ids?queue=${q}&start=${start}&count=20`, clu); };
    let queue = ['partie classée en solo', 'parties classées en solo'], entry = solo, list = await ids(420);
    if (!list.length) { list = await ids(440); if (list.length) { queue = ['partie classée flexible', 'parties classées flexibles']; entry = flex; } else { queue = ['partie normale', 'parties normales']; entry = solo || flex; list = await ids(400); } }
    const names = await champNames(), raw = [];
    for (const [i, id] of list.entries()) { say(`Lecture des parties : ${i + 1} sur ${list.length}`); raw.push(await call('lol', `/lol/match/v5/matches/${id}`, clu)); }
    const read = m => {
      const P = m.info.participants, me = P.find(p => p.puuid === acc.puuid), team = P.filter(p => p.teamId === me?.teamId);
      if (!me || me.gameEndedInEarlySurrender || m.info.gameDuration < 300) return null;
      return { m, me, art: champArt(me), name: names[me.championId] || me.championName, win: me.win, min: m.info.gameDuration / 60, kp: pc(me.kills + me.assists, sum(team, p => p.kills)), foe: P.find(p => p.teamId !== me.teamId && p.teamPosition && p.teamPosition === me.teamPosition) };
    }, games = raw.map(read).filter(Boolean);
    if (!games.length) throw new Souci('Aucune partie récente trouvée pour ce compte sur League of Legends.');
    say('Lecture du replay…');
    const last = games[0], tl = light ? null : await call('lol', `/lol/match/v5/matches/${last.m.metadata.matchId}/timeline`, clu);

    const cs = p => p.totalMinionsKilled + p.neutralMinionsKilled, mins = sum(games, g => g.min), kda = l => (sum(l, p => p.kills) + sum(l, p => p.assists)) / Math.max(1, sum(l, p => p.deaths));
    const view = g => ({ at: new Date(g.m.info.gameStartTimestamp), art: g.art, win: g.win, name: g.name, where: POSTE[g.me.teamPosition] || '', score: mmss(g.m.info.gameDuration), kda: `${g.me.kills} / ${g.me.deaths} / ${g.me.assists}`, more: `${fr(r1(cs(g.me) / g.min))} sbires par minute, ${g.kp} % de participation, ${fr(r1(g.me.totalDamageDealtToChampions / 1000))} k dégâts.` });
    /* Riot ne trie pas les parties par champion : on remonte l'historique, 40 parties de plus au maximum, jusqu'à en avoir cinq */
    const all = games.map(view), queued = []; let start = list.length, done = list.length < 20, busy = null;
    async function dig(name, say) {
      while (busy) await busy.catch(() => {});
      const enough = () => all.filter(g => g.name === name).length >= 5;
      busy = (async () => {
        while (!enough() && (queued.length || (!done && start < 60))) {
          if (!queued.length) { const next = await ids(qid, start); start += next.length; done = next.length < 20; queued.push(...next); continue; }
          say(`Recherche dans tes parties plus anciennes : ${start - queued.length + 1} sur 60 au maximum`);
          const g = read(await call('lol', `/lol/match/v5/matches/${queued[0]}`, clu)); queued.shift(); if (g) all.push(view(g));
        }
      })();
      try { await busy; } finally { busy = null; }
      return start - queued.length;
    }
    const mine = games.map(g => g.me), duel = games.filter(g => g.foe), dm = sum(duel, g => g.min) || 1;
    const vs = (label, f, k = r1, u = '') => [label, k(sum(duel, g => f(g.me)) / dm), k(sum(duel, g => f(g.foe)) / dm), u];
    const old = [...games].reverse(); let v = 0; const values = [0, ...old.map(g => v += g.win ? 1 : -1)], wins = games.filter(g => g.win).length;
    const t = entry ? TIERS.indexOf(entry.tier) : -1, div = { IV: 0, III: 1, II: 2, I: 3 }[entry?.rank] || 0;
    const rank = { tier: t, div: t > 6 ? 0 : div, pts: entry?.leaguePoints || 0 }, peak = lolPeak(acc.puuid, entry?.queueType || 'RANKED_SOLO_5x5', rank);
    const run = streak(games), end = g => `${g.win ? 'Victoire' : 'Défaite'} en ${mmss(g.m.info.gameDuration)}`, one = g => r1((g.me.kills + g.me.assists) / Math.max(1, g.me.deaths));
    const records = [
      record(games, 'Éliminations', g => g.me.kills, String, end), record(games, 'KDA', one, fr, g => `${g.me.kills} / ${g.me.deaths} / ${g.me.assists}, ${g.win ? 'victoire' : 'défaite'}`),
      record(games, 'Sbires par minute', g => r1(cs(g.me) / g.min), fr, end), record(games, 'Dégâts aux champions', g => g.me.totalDamageDealtToChampions, n => `${fr(r1(n / 1000))} k`, end),
      record(games, 'Score de vision', g => g.me.visionScore, String, end), run.row
    ];
    const face = [pc(wins, games.length), r1(kda(mine)), r1(sum(mine, cs) / mins), Math.round(sum(mine, p => p.totalDamageDealtToChampions) / mins), r1(sum(mine, p => p.visionScore) / mins), Math.round(sum(games, g => g.kp) / games.length), Math.max(...mine.map(p => p.kills)), run.top];
    return {
      live: true, id: `${acc.gameName}#${acc.tagLine}`, note: `${games.length} ${games.length > 1 ? queue[1] : queue[0]}`,
      rank: { ...rank, wins: entry?.wins, losses: entry?.losses },
      json: { jeu: 'League of Legends', role: POSTE[last.me.teamPosition] || 'Inconnu', champion: last.name, duree: mmss(last.m.info.gameDuration), victoire: last.win, kda: [last.me.kills, last.me.deaths, last.me.assists], cs_par_min: r1(cs(last.me) / last.min) },
      curve: { unit: 'bilan', title: `${plural(wins, 'victoire')}, ${plural(games.length - wins, 'défaite')}`, sub: 'Bilan partie après partie. Riot ne communique pas l’historique des LP.', values, grid: [[0, 'Équilibre']], end: `Bilan ${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}`, tips: ['<b>Point de départ</b>', ...old.map(g => `<b>${g.win ? 'Victoire' : 'Défaite'} avec ${esc(g.name)}</b>${g.me.kills} / ${g.me.deaths} / ${g.me.assists}`)] },
      games: all.slice(0, 5), all, dig, read: games.length, total: { n: games.length, w: wins },
      pool: pool(games),
      stats: [['KDA', fr(r1(kda(mine)))], ['Sbires par minute', fr(r1(sum(mine, cs) / mins))], ['Participation', `${Math.round(sum(games, g => g.kp) / games.length)} %`]],
      cmp: duel.length ? [vs('Sbires par minute', cs), ['KDA', r1(kda(duel.map(g => g.me))), r1(kda(duel.map(g => g.foe))), ''], vs('Vision par minute', p => p.visionScore), vs('Dégâts par minute', p => p.totalDamageDealtToChampions, Math.round)] : [],
      cmpTitle: 'Toi face à ton vis-à-vis', cmpLabel: 'Adversaire direct',
      heat: games.map(g => ({ at: new Date(g.m.info.gameStartTimestamp), win: g.win })), peak, records, duel: face,
      replay: light ? null : lolReplay(last, tl, names)
    };
  }

  function lolReplay(g, tl, names) {
    const len = g.m.info.gameDuration, P = g.m.info.participants, my = g.me.teamId, F = tl.info.frames;
    /* Côté rouge : symétrie pour que ton équipe parte toujours d'en bas à gauche */
    const xy = p => { const [x, y] = my === 200 ? [15000 - p.y, 15000 - p.x] : [p.x, p.y]; return [14 + x / 15000 * 372, 386 - y / 15000 * 372]; };
    const T = ms => Math.min(1, ms / 1000 / len), by = id => P.find(p => p.participantId === id), nm = id => { const p = by(id); return p ? camp(names[p.championId] || p.championName, p.teamId === my) : 'un sbire ou une tour'; };
    const allies = [g.me, ...P.filter(p => p.teamId === my && p !== g.me)], foes = P.filter(p => p.teamId !== my);
    const ev = F.flatMap(f => f.events), kills = ev.filter(e => e.type === 'CHAMPION_KILL' && e.position);
    const path = p => {
      const w = F.filter(f => f.participantFrames?.[p.participantId]?.position).map(f => [T(f.timestamp), ...xy(f.participantFrames[p.participantId].position)]);
      kills.filter(k => k.victimId === p.participantId).forEach(k => w.push([T(k.timestamp), ...xy(k.position)]));
      w.sort((a, b) => a[0] - b[0]); if (!w.length) return [[0, 200, 200]]; w[0][0] = 0; return w;
    };
    const deaths = kills.map(k => { const v = by(k.victimId), a = v.teamId === my, l = a ? allies : foes; return { side: a ? 'a' : 'f', i: l.indexOf(v), t: T(k.timestamp), xy: xy(k.position) }; });
    const pts = F.map(f => [T(f.timestamp), sum(P, p => (f.participantFrames?.[p.participantId]?.totalGold || 0) * (p.teamId === my ? 1 : -1)) / 1000]);
    const gap = ms => { const v = r1(lin(pts, T(ms))); return v === 0 ? 'Les deux équipes sont à égalité en or.' : `Écart d’or : ${gold(v)} pour ${v > 0 ? 'ton équipe' : 'les adversaires'}.`.replace(/[+−]/, ''); };
    const me = g.me.participantId, E = [], add = (e, w, h, d) => { const [x, y] = e.position ? xy(e.position) : [200, 200]; E.push({ s: e.timestamp / 1000, w, x, y, h, d }); };
    if (kills[0]) { const k = kills[0]; add(k, 5, by(k.victimId).teamId === my ? 'Premier sang adverse' : 'Premier sang pour ton équipe', `${nm(k.killerId)} élimine ${nm(k.victimId)}.`); }
    let run = [];
    const flush = () => { if (run.length) add(run.at(-1), run.length > 1 ? 3 + run.length : 2, ['Élimination', 'Double élimination', 'Triplé', 'Quadruplé', 'Pentakill'][Math.min(4, run.length - 1)], `Contre ${run.map(k => nm(k.victimId)).join(', ')}.`); run = []; };
    kills.slice(1).forEach(k => {
      if (k.killerId === me) { if (run.length && k.timestamp - run.at(-1).timestamp > 10000) flush(); run.push(k); }
      if (k.victimId === me) add(k, 3, 'Tu tombes', `Éliminé par ${nm(k.killerId)}.`);
    }); flush();
    const beast = { DRAGON: ['Dragon', 4], BARON_NASHOR: ['Baron', 8], RIFTHERALD: ['Héraut', 4], ATAKHAN: ['Atakhan', 7] };
    ev.filter(e => e.type === 'ELITE_MONSTER_KILL' && beast[e.monsterType]).forEach(e => { const us = (e.killerTeamId || by(e.killerId)?.teamId) === my, [n, w] = beast[e.monsterType], anc = e.monsterSubType === 'ELDER_DRAGON'; add(e, anc ? 8 : w, `${anc ? 'Dragon ancestral' : n} ${us ? 'pour ton équipe' : 'adverse'}`, gap(e.timestamp)); });
    ev.filter(e => e.type === 'BUILDING_KILL').forEach((e, i) => { const inh = e.buildingType === 'INHIBITOR_BUILDING', lost = e.teamId === my; if (inh || !i) add(e, inh ? 6 : 5, `${inh ? 'Inhibiteur' : 'Première tour'} ${lost ? (inh ? 'perdu' : 'perdue') : (inh ? 'détruit' : 'détruite')}`, gap(e.timestamp)); });
    const keep = E.filter(e => e.s < len - 3).sort((a, b) => b.w - a.w || a.s - b.s).slice(0, 13).sort((a, b) => a.s - b.s);
    const base = g.win ? [352, 48] : [48, 352];
    const events = [{ s: 0, x: 200, y: 200, h: 'Début de la partie', d: `Tu joues ${camp(g.name, true)}.` }, ...keep, { s: len, x: base[0], y: base[1], h: g.win ? 'Victoire' : 'Défaite', d: `Partie terminée à ${mmss(len)}.` }];
    const hi = Math.max(1, ...pts.map(p => Math.abs(p[1]))), top = Math.ceil(hi), n = (s, t) => deaths.filter(d => d.side === s && d.t <= t + .0005).length;
    return {
      title: `${g.win ? 'Victoire' : 'Défaite'} avec ${g.name} en ${mmss(len)}.`, meta: `Ta dernière partie · ${POSTE[g.me.teamPosition] || 'Faille'}`, len, respawn: 30 / len, home: [[45, 355], [355, 45]],
      allies: allies.map(path), foes: foes.map(path), deaths, events, pts, dom: [-top, top], ticks: [[top, `+${top} k`], [0, '0'], [-top, `−${top} k`]],
      lab: ['Écart d’or', 'Éliminations'], big: t => gold(lin(pts, t)), small: t => `${n('f', t)} – ${n('a', t)}`
    };
  }

  /* ---------- Valorant ---------- */
  const agentArt = id => /^[\w-]+$/.test(id || '') ? { kind: 'cut', icon: `https://media.valorant-api.com/agents/${id}/displayicon.png`, full: `https://media.valorant-api.com/agents/${id}/fullportrait.png` } : null;
  /* Avant l'arrivée du rang Ascendant, les numéros d'Immortel et de Radiant étaient décalés : on se fie au nom */
  function tierId(t) {
    const m = /^([A-Za-z]+)(?:\s+(\d))?/.exec(t?.name || ''), i = m ? ['iron', 'bronze', 'silver', 'gold', 'platinum', 'diamond', 'ascendant', 'immortal'].indexOf(m[1].toLowerCase()) : -1;
    return /^radiant/i.test(t?.name || '') ? 27 : i < 0 ? t?.id || 0 : i * 3 + 2 + (+m[2] || 1);
  }
  function acte(s) { const m = /^e(\d+)a(\d+)$/i.exec(s || ''); return m ? `à l’épisode ${m[1]}, acte ${m[2]}` : s ? `pendant l’acte ${s}` : 'lors d’un acte précédent'; }
  let maps;
  async function mapInfo(id) {
    try { maps ||= (await (await fetch('https://valorant-api.com/v1/maps')).json()).data; } catch { return null; }
    const m = maps.find(m => m.uuid === String(id).toLowerCase()); return m?.xMultiplier ? m : null;
  }
  async function val(name, tag, say, light) {
    const who = `${enc(name)}/${enc(tag)}`;
    say('Recherche du compte…');
    const acc = (await call('val', `/valorant/v2/account/${who}`)).data, reg = String(acc.region).toLowerCase();
    const soft = e => { if (e.status === 404) return null; throw e; };
    const mmr = (await call('val', `/valorant/v3/mmr/${reg}/pc/${who}`).catch(soft))?.data;
    say('Lecture de l’historique…');
    const hist = (await call('val', `/valorant/v2/mmr-history/${reg}/pc/${who}`).catch(soft))?.data?.history || [];
    say('Lecture des dix dernières parties classées…');
    const raw = (await call('val', `/valorant/v4/matches/${reg}/pc/${who}?mode=competitive&size=10`).catch(soft))?.data || [];
    /* historique plus long mais moins détaillé : sert aux agents et au calendrier */
    const stored = light ? [] : (await call('val', `/valorant/v1/stored-matches/${reg}/${who}?mode=competitive&size=100`).catch(() => null))?.data || [];
    const rr = new Map(hist.map(h => [h.match_id, h.last_change]));
    const games = raw.map(m => {
      const me = m.players.find(p => p.puuid === acc.puuid), a = m.teams.find(t => t.team_id === me?.team_id), b = m.teams.find(t => t.team_id !== me?.team_id);
      if (!me || !a || m.metadata.is_completed === false) return null;
      const w = a.rounds.won, l = a.rounds.lost;
      return { m, me, art: agentArt(me.agent.id), name: me.agent.name, map: m.metadata.map.name, win: a.won ? true : b?.won ? false : null, score: `${w}–${l}`, rounds: w + l || 1, delta: rr.get(m.metadata.match_id) };
    }).filter(Boolean).sort((x, y) => new Date(y.m.metadata.started_at) - new Date(x.m.metadata.started_at));
    if (!games.length) throw new Souci('Aucune partie classée récente trouvée pour ce compte sur Valorant.');
    say('Lecture du replay…');
    const last = games[0], info = light ? null : await mapInfo(last.m.metadata.map.id);

    const hs = l => pc(sum(l, p => p.stats.headshots), sum(l, p => p.stats.headshots + p.stats.bodyshots + p.stats.legshots)), kd = l => Math.round(sum(l, p => p.stats.kills) / Math.max(1, sum(l, p => p.stats.deaths)) * 100) / 100;
    const mine = games.map(g => g.me), others = games.flatMap(g => g.m.players.filter(p => p !== g.me).map(p => ({ ...p, n: g.rounds }))), R = sum(games, g => g.rounds), OR = sum(others, p => p.n) || 1;
    const per = (f) => [Math.round(sum(mine, f) / R), Math.round(sum(others, f) / OR)];
    const tid = mmr?.current?.tier?.id || 0, pts = mmr?.current?.rr || 0;
    /* Au-delà d'Immortel, les RR s'additionnent sans repartir de zéro */
    const abs = h => Math.min(24, h.tier.id) * 100 + h.rr, old = hist.filter(h => h.tier?.id > 2).sort((a, b) => new Date(a.date) - new Date(b.date)).slice(-20), sg = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
    const start = old.length ? abs(old[0]) - old[0].last_change : 0, total = sum(old, h => h.last_change), up = old.filter(h => h.last_change > 0).length;
    const label = i => i < 24 ? `${['Fer', 'Bronze', 'Argent', 'Or', 'Platine', 'Diamant', 'Ascendant'][(i - 3) / 3 | 0]} ${(i - 3) % 3 + 1}` : ['Immortel 1', 'Immortel 2', 'Immortel 3', 'Radiant'][i - 24];
    let v = 0; const oldG = [...games].reverse();
    const curve = old.length > 1
      ? { unit: 'RR', title: `${sg(total)} RR en ${old.length} parties`, sub: `En hausse : ${up}, en baisse ou stables : ${old.length - up}`, values: [start, ...old.map(abs)], grid: Array.from({ length: 22 }, (_, i) => [(i + 3) * 100, label(i + 3)]), end: `${pts} RR`, tips: ['<b>Point de départ</b>', ...old.map(h => `<b>${label(h.tier.id)}, ${h.rr} RR</b>${sg(h.last_change)} RR sur ${esc(h.map?.name)}`)] }
      : { unit: 'bilan', title: 'Bilan de tes parties', sub: 'Pas encore d’historique de RR pour ce compte.', values: [0, ...oldG.map(g => v += g.win ? 1 : g.win === false ? -1 : 0)], grid: [[0, 'Équilibre']], end: `Bilan ${sg(v)}`, tips: ['<b>Point de départ</b>', ...oldG.map(g => `<b>${esc(g.map)}</b>${g.score}`)] };
    const [a1, a2] = per(p => p.stats.score), [d1, d2] = per(p => p.stats.damage?.dealt);
    const asRank = (id, pts) => id > 2 ? { tier: id === 27 ? 8 : (id - 3) / 3 | 0, div: id === 27 ? 0 : (id - 3) % 3, pts, id } : { tier: -1, div: 0, pts: 0 };
    const rank = asRank(tid, pts), top = mmr?.peak && asRank(tierId(mmr.peak.tier), mmr.peak.rr);
    const peak = top && top.tier >= 0 && rankScore(top) >= rankScore(rank) ? { ...top, when: `Atteint ${acte(mmr.peak.season?.short)}.` } : rank.tier >= 0 ? { ...rank, when: 'C’est ton rang actuel.' } : null;
    const run = streak(games), where = g => `${g.map}, ${g.score}`, avg = f => g => Math.round(f(g.me) / g.rounds), wins = games.filter(g => g.win).length;
    const records = [
      record(games, 'Éliminations', g => g.me.stats.kills, String, where), record(games, 'Score de combat', avg(p => p.stats.score), String, where),
      record(games, 'Tirs à la tête', g => hs([g.me]), n => `${n} %`, where), record(games, 'Dégâts par manche', avg(p => p.stats.damage?.dealt || 0), String, where),
      record(games, 'K/D sur une partie', g => kd([g.me]), fr, where), run.row
    ];
    const sheet = (n, score, hs, dmg) => `Score de combat ${Math.round(score / n)}, ${hs} % de tirs à la tête, ${Math.round(dmg / n)} dégâts par manche.`;
    const view = g => ({ at: new Date(g.m.metadata.started_at), art: g.art, win: g.win, name: g.name, where: g.map, score: g.score, delta: g.delta, kda: `${g.me.stats.kills} / ${g.me.stats.deaths} / ${g.me.stats.assists}`, more: sheet(g.rounds, g.me.stats.score, hs([g.me]), g.me.stats.damage?.dealt || 0) });
    const known = new Set(games.map(g => g.m.metadata.match_id));
    const past = stored.filter(m => !known.has(m.meta.id) && m.stats.character?.name).map(({ meta, stats: s, teams }) => {
      const side = String(s.team).toLowerCase(), w = teams[side] || 0, l = teams[side === 'red' ? 'blue' : 'red'] || 0;
      return { at: new Date(meta.started_at), art: agentArt(s.character.id), win: w > l ? true : w < l ? false : null, name: s.character.name, where: meta.map.name, score: `${w}–${l}`, delta: rr.get(meta.id), kda: `${s.kills} / ${s.deaths} / ${s.assists}`, more: sheet(w + l || 1, s.score, pc(s.shots.head, s.shots.head + s.shots.body + s.shots.leg), s.damage.made) };
    });
    const all = [...games.map(view), ...past].sort((a, b) => b.at - a.at);
    const face = [pc(wins, games.length), kd(mine), hs(mine), a1, d1, r1(sum(mine, p => p.stats.kills) / games.length), Math.max(...mine.map(p => p.stats.kills)), run.top];
    return {
      live: true, id: `${acc.name}#${acc.tag}`, note: `${plural(games.length, 'partie')} classée${games.length > 1 ? 's' : ''}`,
      rank,
      json: { jeu: 'Valorant', carte: last.map, agent: last.name, score: last.score.replace('–', '-'), victoire: last.win, kda: [last.me.stats.kills, last.me.stats.deaths, last.me.stats.assists], tirs_tete: hs([last.me]) / 100, ...(last.delta === undefined ? {} : { rr: last.delta }) },
      curve,
      games: all.slice(0, 5), all, read: all.length, total: { n: games.length, w: wins },
      pool: pool(all), stats: [['K/D', fr(kd(mine))], ['Tirs à la tête', `${hs(mine)} %`], ['Score de combat', String(a1)]],
      cmp: [['Tirs à la tête', hs(mine), hs(others), ' %'], ['Score de combat', a1, a2, ''], ['Dégâts par manche', d1, d2, ''], ['K/D', kd(mine), kd(others), '']],
      cmpTitle: 'Toi face aux autres joueurs', cmpLabel: 'Moyenne de tes parties',
      heat: all, peak, records, duel: face,
      replay: light ? null : valReplay(last, info)
    };
  }

  function valReplay(g, info) {
    const { m, me } = g, id = me.puuid, kills = m.kills || [];
    /* On rejoue la manche où tu as fait le plus d'éliminations */
    const n = m.rounds.map(r => [r, kills.filter(k => k.round === r.id && k.killer?.puuid === id).length]), best = n.reduce((a, b) => b[1] >= a[1] ? b : a), round = best[0];
    const K = kills.filter(k => k.round === round.id).sort((a, b) => a.time_in_round_in_ms - b.time_in_round_in_ms);
    const allies = [me, ...m.players.filter(p => p.team_id === me.team_id && p !== me)], foes = m.players.filter(p => p.team_id !== me.team_id), all = [...allies, ...foes];
    const steps = [...K.map(k => ({ ms: k.time_in_round_in_ms, k, loc: k.location, pl: k.player_locations })), ...['plant', 'defuse'].filter(x => round[x]).map(x => ({ ms: round[x].round_time_in_ms, x, loc: round[x].location, pl: round[x].player_locations }))].sort((a, b) => a.ms - b.ms);
    const every = steps.flatMap(s => [s.loc, ...(s.pl || []).map(p => p.location)]).filter(Boolean);
    let xy;
    if (info) xy = l => [(l.y * info.xMultiplier + info.xScalarToAdd) * 400, (l.x * info.yMultiplier + info.yScalarToAdd) * 400];
    else { const X = every.map(l => l.y), Y = every.map(l => l.x), x0 = Math.min(...X), y0 = Math.min(...Y), w = Math.max(Math.max(...X) - x0, Math.max(...Y) - y0) || 1; xy = l => [50 + (l.y - x0) / w * 300, 350 - (l.x - y0) / w * 300]; }
    const end = (steps.at(-1)?.ms || 30000) + 2500, len = end / 1000, T = ms => ms / end, ag = p => { const x = m.players.find(q => q.puuid === p?.puuid); return x ? camp(x.agent.name, x.team_id === me.team_id) : esc(p?.name || 'Un joueur'); };
    const path = p => {
      const w = steps.flatMap(s => { const l = s.k?.victim.puuid === p.puuid ? s.loc : s.x && round[s.x].player?.puuid === p.puuid ? s.loc : s.pl?.find(q => q.player?.puuid === p.puuid)?.location; return l ? [[T(s.ms), ...xy(l)]] : []; });
      if (!w.length) return null; return [[0, w[0][1], w[0][2]], ...w];
    };
    const deaths = [], seen = new Set(), E = []; let A = allies.length, B = foes.length; const pts = [[0, A - B]];
    steps.forEach(s => {
      const [x, y] = s.loc ? xy(s.loc) : [200, 200], t = T(s.ms);
      if (s.x) { E.push({ s: s.ms / 1000, x, y, h: s.x === 'plant' ? `Spike posé${round.plant.site ? ` sur ${esc(round.plant.site)}` : ''}` : 'Spike désamorcé', d: `${ag(round[s.x].player)}, ${A} contre ${B}.` }); return; }
      const v = s.k.victim.puuid, ally = allies.some(p => p.puuid === v), list = ally ? allies : foes;
      if (!seen.has(v)) { seen.add(v); ally ? A-- : B--; deaths.push({ side: ally ? 'a' : 'f', i: list.findIndex(p => p.puuid === v), t, xy: [x, y] }); pts.push([t, pts.at(-1)[1]], [t, A - B]); }
      E.push({ s: s.ms / 1000, x, y, h: s.k.killer?.puuid === id ? `Tu élimines ${ag(s.k.victim)}` : v === id ? 'Tu tombes' : `${ag(s.k.killer)} élimine ${ag(s.k.victim)}`, d: `${s.k.weapon?.name ? esc(s.k.weapon.name) + ', ' : ''}${A} contre ${B}.` });
    });
    pts.push([1, A - B]);
    const won = round.winning_team === me.team_id, z = E.at(-1) || { x: 200, y: 200 }, num = m.rounds.indexOf(round) + 1, alive = (s, t) => (s === 'a' ? allies : foes).length - deaths.filter(d => d.side === s && d.t <= t + .0005).length;
    return {
      title: best[1] ? `Ta meilleure manche\u00a0: ${plural(best[1], 'élimination')}.` : 'La dernière manche de ta partie.', meta: `${g.map} · manche ${num} · ${g.score}`, len, respawn: 0,
      terrain: info ? `<image href="${esc(info.displayIcon)}" width="400" height="400" opacity=".5"/>` : '',
      allies: allies.map(path), foes: foes.map(path), deaths, pts, dom: [-5, 5], ticks: [[5, '+5'], [0, '0'], [-5, '−5']],
      events: [{ s: 0, x: E[0]?.x ?? 200, y: E[0]?.y ?? 200, h: 'Début de la manche', d: `Tu joues ${camp(g.name, true)}.` }, ...E, { s: len, x: z.x, y: z.y, h: won ? 'Manche gagnée' : 'Manche perdue', d: `Score final de la partie : ${g.score}.` }],
      lab: ['Joueurs en vie', 'Tes éliminations'], big: t => `${alive('a', t)} contre ${alive('f', t)}`, small: t => String(K.filter(k => k.killer?.puuid === id && T(k.time_in_round_in_ms) <= t + .0005).length)
    };
  }

  return {
    Souci, esc,
    local,
    async state() { if (!local && !base) return null; try { const r = await fetch(base + '/api/etat'); const j = await r.json(); return j.riftspike ? j : null; } catch { return null; } },
    METRICS, rankScore, load: (game, id, say, { light } = {}) => { const i = id.lastIndexOf('#'); return (game === 'lol' ? lol : val)(id.slice(0, i).trim(), id.slice(i + 1).trim(), say, light); }
  };
})();
