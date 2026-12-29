/* Données d'exemple. C'est le seul fichier à remplacer pour brancher les vraies stats.
   Points de rang : 0 = première division du rang actuel, 100 points par division. */
const DATA = {
  val: {
    unit: 'RR',
    file: 'derniere_partie.json',
    json: { jeu: 'Valorant', carte: 'Ascent', agent: 'Jett', score: '13-10', victoire: true, kda: [24, 15, 5], tirs_tete: 0.27, rr: 22 },
    rank: { tier: 5, name: 'Diamant 2', pts: 64 },
    tiers: ['Fer', 'Bronze', 'Argent', 'Or', 'Platine', 'Diamant', 'Ascendant', 'Immortel', 'Radiant'],
    divisions: 3, fixed: 8,          // nombre de divisions par rang ; à partir de ce rang : classement régional
    topNote: 'Classement régional',
    bands: ['Diamant 1', 'Diamant 2', 'Diamant 3'], now: 164,
    deltas: [18, -16, 21, 17, -19, 22, -15, 19, 20, -17, -18, 23, 18, -14, 21, 19, -16, 20, -12, 22],
    poolTitle: 'Tes agents',
    pool: [['Jett', 24, 14], ['Omen', 15, 8], ['Sova', 9, 5], ['Killjoy', 6, 2], ['Reyna', 5, 3]],
    stats: [['K/D', '1,18'], ['Tirs à la tête', '27 %'], ['Score de combat', '241']],
    matches: [
      ['Jett', 'Ascent', '13–10', '24 / 15 / 5', 'Clutch en 1 contre 1 à la dernière manche.'],
      ['Omen', 'Bind', '11–13', '16 / 17 / 9', 'Quatre manches perdues après avoir posé le spike.'],
      ['Jett', 'Haven', '13–7', '22 / 11 / 4', 'Premier sang dans 6 manches sur 20.'],
      ['Sova', 'Lotus', '9–13', '14 / 16 / 8', 'Deux manches gagnées sur douze en attaque.'],
      ['Jett', 'Split', '13–11', '26 / 18 / 3', 'Série de cinq manches pour revenir de 8–11.']
    ],
    cmp: [['Tirs à la tête', 27, 22, ' %'], ['Score de combat', 241, 215, ''], ['Dégâts par manche', 156, 143, ''], ['Manches utiles (KAST)', 74, 71, ' %']],
    words: ['Score de combat', 'Tirs à la tête', 'Premier sang', 'KAST', 'Clutchs', 'Spikes posés', 'Dégâts par manche', 'Économie'],
    seed: 7,
    peak: { tier: 6, div: 0, pts: 22, id: 21, when: 'Atteint à l’épisode 9, acte 2.' },
    // [intitulé, valeur, contexte, personnage]
    records: [
      ['Éliminations', '31', 'Haven, 13–11', 'Jett'], ['Score de combat', '352', 'Haven, 13–11', 'Jett'], ['Tirs à la tête', '41 %', 'Bind, 13–8', 'Sova'],
      ['Dégâts par manche', '212', 'Haven, 13–11', 'Jett'], ['K/D sur une partie', '2,6', 'Split, 13–5', 'Omen'], ['Victoires d’affilée', '5', 'Dont trois sur Lotus', 'Killjoy']
    ],
    duel: [54, 1.18, 27, 241, 156, 19.8, 31, 5],
    rival: { rank: { tier: 6, div: 0, pts: 12, id: 21 }, pool: [['Reyna', 31, 17], ['Jett', 12, 5], ['Omen', 8, 4]], duel: [51, 1.09, 31, 252, 149, 18.9, 29, 6], deltas: [21, 18, -15, 20, 22, -17, -16, 19, 24, -14, 18, -19, 21, 17, -18, 20, -15, -16, 23, 19] },
    replay: {
      title: 'Une manche, seize secondes pour la gagner.',
      meta: 'Ascent · manche 23 · 12–10', len: 96, sub: 'Joueurs en vie', respawn: 0,
      allies: [
        [[0, 200, 362], [.18, 140, 342], [.35, 82, 250], [.54, 82, 165], [.63, 66, 118], [.83, 56, 100], [1, 110, 84]],
        [[0, 188, 372], [.2, 120, 334], [.4, 80, 290], [.55, 86, 180], [.635, 90, 112], [.83, 100, 130]],
        [[0, 212, 372], [.1, 200, 300], [.1875, 200, 232]],
        [[0, 218, 358], [.3, 110, 332], [.5, 76, 215], [.65, 62, 142], [.83, 72, 88]],
        [[0, 182, 358], [.25, 200, 292], [.5, 196, 222], [.7, 150, 165], [.917, 122, 138]]
      ],
      foes: [
        [[0, 200, 40], [.2, 110, 72], [.365, 82, 176]],
        [[0, 190, 34], [.2, 85, 90], [.54, 62, 94]],
        [[0, 206, 46], [.2, 100, 110], [.54, 106, 120]],
        [[0, 212, 40], [.1875, 200, 152], [.5, 230, 48], [.75, 170, 45], [.917, 142, 54]],
        [[0, 218, 34], [.2, 320, 110], [.55, 318, 122], [.8, 215, 42], [1, 134, 54]]
      ],
      events: [
        { s: 0, p: 48, x: 200, y: 200, h: 'Début de la manche', d: 'Ton équipe attaque, balle de match.' },
        { s: 18, p: 34, x: 200, y: 232, h: 'Duel perdu au milieu', d: 'Tu passes à 4 contre 5.', a: [2] },
        { s: 35, p: 50, x: 82, y: 176, h: 'Tu ouvres le site A', d: '<em class="foe">Sage</em> tombe en premier.', f: [0] },
        { s: 52, p: 74, x: 84, y: 110, h: 'Double élimination', d: 'Contre <em class="foe">Raze</em> et <em class="foe">Cypher</em>.', f: [1, 2] },
        { s: 61, p: 82, x: 90, y: 112, h: 'Spike posé', d: 'La défense doit revenir en 45 secondes.' },
        { s: 80, p: 55, x: 84, y: 108, h: 'La défense revient', d: '<em class="ally">Omen</em> et <em class="ally">Sova</em> tombent.', a: [1, 3] },
        { s: 88, p: 47, x: 132, y: 96, h: 'Échange', d: 'Il ne reste que toi, en 1 contre 1.', a: [4], f: [3] },
        { s: 96, p: 100, x: 122, y: 68, h: 'Clutch gagné', d: 'Manche et partie : 13–10.', f: [4] }
      ]
    }
  },
  lol: {
    unit: 'LP',
    file: 'derniere_partie.json',
    json: { jeu: 'League of Legends', role: 'Milieu', champion: 'Ahri', duree: '31:24', victoire: true, kda: [9, 3, 11], cs_par_min: 7.8, lp: 20 },
    rank: { tier: 5, name: 'Émeraude 2', pts: 47 },
    tiers: ['Fer', 'Bronze', 'Argent', 'Or', 'Platine', 'Émeraude', 'Diamant', 'Maître', 'Grand Maître', 'Challenger'],
    divisions: 4, fixed: 8,
    topNote: 'Classement régional',
    bands: ['Émeraude 4', 'Émeraude 3', 'Émeraude 2', 'Émeraude 1'], now: 247,
    deltas: [20, 21, -18, 22, -19, -20, 21, 23, -17, 20, 19, -18, 22, -21, 20, 21, -19, 22, -18, 20],
    poolTitle: 'Tes champions',
    pool: [['Ahri', 28, 17], ['Orianna', 14, 7], ['Syndra', 10, 6], ['Viktor', 8, 3], ['Yasuo', 5, 2]],
    stats: [['KDA', '3,4'], ['Sbires par minute', '7,8'], ['Participation', '61 %']],
    matches: [
      ['Ahri', 'Milieu', '31:24', '9 / 3 / 11', 'Baron volé à 21:05, la partie bascule.'],
      ['Viktor', 'Milieu', '28:50', '3 / 6 / 5', 'Trois morts avant la dixième minute.'],
      ['Ahri', 'Milieu', '26:12', '11 / 2 / 8', 'Quatre dragons pour ton équipe.'],
      ['Orianna', 'Milieu', '35:41', '5 / 7 / 9', 'Combat perdu au dragon ancestral.'],
      ['Syndra', 'Milieu', '29:33', '8 / 4 / 10', 'Première tour de la partie à 11:20.']
    ],
    cmp: [['Sbires par minute', 7.8, 7.1, ''], ['KDA', 3.4, 2.9, ''], ['Vision par minute', 1.1, 0.9, ''], ['Participation', 61, 56, ' %']],
    words: ['Sbires par minute', 'Score de vision', 'Écart d’or', 'Dragons', 'Participation', 'Premier sang', 'Barons', 'Dégâts par minute'],
    seed: 19,
    peak: { tier: 6, div: 0, pts: 31, when: 'Plus haut rang de ce profil d’exemple.' },
    records: [
      ['Éliminations', '17', 'Victoire en 29:10', 'Ahri'], ['KDA', '14', '8 / 1 / 6, victoire en 27:45', 'Syndra'], ['Sbires par minute', '9,4', 'Défaite en 34:20', 'Viktor'],
      ['Dégâts aux champions', '41,2 k', 'Victoire en 38:02', 'Syndra'], ['Score de vision', '48', 'Défaite en 35:41', 'Orianna'], ['Victoires d’affilée', '6', 'Dont quatre avec Ahri', 'Ahri']
    ],
    duel: [55, 3.4, 7.8, 712, 1.1, 61, 17, 6],
    rival: { rank: { tier: 5, div: 3, pts: 12 }, pool: [['Yasuo', 34, 18], ['Viktor', 13, 7], ['Ahri', 9, 4]], duel: [52, 2.6, 8.3, 768, 0.8, 54, 19, 4], deltas: [-18, 21, 22, 20, -19, 23, -20, 21, 19, -18, 22, 20, -21, -19, 22, 21, -18, 20, 19, -20] },
    replay: {
      title: 'Trente et une minutes. Un Baron volé.',
      meta: 'Faille · Ahri milieu · 31:24', len: 1884, sub: 'Écart d’or', respawn: .07, home: [[45, 355], [355, 45]],
      allies: [
        [[0, 45, 355], [.06, 180, 222], [.102, 210, 194], [.212, 260, 256], [.345, 185, 217], [.494, 216, 214], [.65, 128, 168], [.671, 138, 142], [.75, 190, 208], [.833, 290, 108], [.92, 318, 84], [1, 342, 58]],
        [[0, 40, 348], [.05, 120, 232], [.102, 194, 216], [.212, 270, 274], [.345, 130, 250], [.494, 190, 192], [.671, 130, 134], [.833, 278, 124], [1, 336, 72]],
        [[0, 52, 345], [.07, 42, 112], [.212, 44, 92], [.345, 44, 176], [.494, 178, 206], [.671, 118, 142], [.833, 284, 94], [1, 328, 50]],
        [[0, 42, 362], [.07, 285, 360], [.212, 288, 288], [.345, 300, 358], [.494, 206, 230], [.671, 148, 154], [.833, 270, 118], [1, 334, 88]],
        [[0, 56, 358], [.07, 268, 352], [.212, 274, 256], [.345, 284, 352], [.494, 226, 226], [.671, 156, 142], [.833, 262, 132], [1, 322, 74]]
      ],
      foes: [
        [[0, 355, 45], [.06, 216, 184], [.102, 204, 200], [.212, 226, 180], [.345, 214, 186], [.494, 204, 206], [.671, 152, 128], [.833, 308, 96], [1, 350, 66]],
        [[0, 360, 52], [.05, 280, 170], [.212, 250, 240], [.345, 62, 150], [.494, 198, 218], [.671, 140, 124], [.833, 316, 90], [1, 332, 44]],
        [[0, 348, 40], [.07, 70, 42], [.212, 60, 52], [.345, 54, 160], [.494, 192, 204], [.671, 124, 124], [.833, 310, 80], [1, 356, 78]],
        [[0, 358, 38], [.07, 358, 285], [.212, 344, 300], [.345, 340, 340], [.494, 230, 206], [.671, 164, 136], [.833, 298, 106], [1, 362, 40]],
        [[0, 344, 55], [.07, 350, 268], [.212, 326, 300], [.345, 332, 326], [.494, 222, 198], [.671, 168, 124], [.833, 322, 74], [1, 366, 58]]
      ],
      events: [
        { s: 0, p: 50, v: 0, x: 200, y: 200, h: 'Début de la partie', d: 'Les deux équipes quittent leur base.' },
        { s: 192, p: 57, v: .4, x: 204, y: 200, h: 'Premier sang au milieu', d: '<em class="ally">Vi</em> surprend <em class="foe">Zed</em> par la rivière.', f: [0] },
        { s: 400, p: 61, v: .9, x: 266, y: 266, h: 'Premier dragon', d: 'Ton équipe contrôle la rivière du bas.' },
        { s: 650, p: 52, v: -.6, x: 48, y: 166, h: 'Tour du haut perdue', d: 'L’adversaire reprend l’avantage en or.' },
        { s: 930, p: 36, v: -3.1, x: 208, y: 210, h: 'Combat perdu', d: 'Deux éliminations contre quatre morts.', a: [0, 1, 3, 4], f: [1, 2] },
        { s: 1265, p: 63, v: 1.8, x: 138, y: 134, h: 'Baron volé', d: '<em class="foe">Lee Sin</em> et <em class="foe">Garen</em> tombent.', f: [1, 2] },
        { s: 1570, p: 78, v: 5.2, x: 294, y: 106, h: 'Inhibiteur du milieu détruit', d: 'La base adverse est ouverte.', f: [3] },
        { s: 1884, p: 100, v: 8.4, x: 352, y: 48, h: 'Nexus détruit', d: 'Victoire à 31:24.', f: [0, 1, 2] }
      ]
    }
  }
};
