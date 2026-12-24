/* doc-proto.js : le protocole de sécurité (chargement et déchargement) */
(function () {
  'use strict';
  const PP = window.PP, U = PP.U, T = PP.T, net = U.net, arr = U.arr, puces = PP.puces, TROU = '........................................';
  const lib = (L, id) => { const x = L.find(q => (q.id || q[0]) === id); return x ? x.l || x[1] : ''; };
  PP.docProto = (s, marque) => {
    const p = s.p, eu = s.eu, ee = s.ee, ac = p.acces || {}, st = U.site(s.site.type), op = p.sens === 'chargement' ? 'Chargement' : p.sens === 'deux' ? 'Chargement et déchargement' : 'Déchargement', march = arr(p.marche).map(m => lib(PP.MARCH, m)), eng = arr(p.engins).map(m => lib(PP.ENGINS, m)), pl = p.plan && p.plan.length ? p.plan : PP.planDefaut(s), trav = PP.traversees(pl), mode = lib(PP.MODES, p.mode);
    const objet = `${op}${march.length ? ' : ' + U.liste(march.slice(0, 2).map(U.bas)) : ''}`, eun = net(eu.nom) || 'L’entreprise d’accueil', een = p.inconnu ? 'Transporteur identifié à l’arrivée' : net(ee.nom) || 'Le transporteur', qui = { accueil: 'Le site', conducteur: 'Le conducteur', ensemble: 'Le site et le conducteur' }[p.qui] || 'À préciser';
    const d = PP.nouveau({ titre: `Protocole de sécurité, ${objet}`, auteur: net(eu.nom), sujet: 'Protocole de sécurité pour les opérations de chargement et de déchargement', marque, court: 'Protocole de sécurité', objet, pied: `${net(eu.nom) || 'Entreprise d’accueil à compléter'}${net(ee.nom) && !p.inconnu ? ' et ' + net(ee.nom) : ''}, version du ${U.date(s.version || U.iso())}` });
    const ET = PP.ETAPES.map(e => ({ l: e.l, b: e.b.filter(x => !x.si || x.si(s)) })).filter(e => e.b.length), nb = ET.reduce((a, e) => a + e.b.length, 0);
    d.p.bare = true;
    PP.couverture(d, { titre: 'Protocole de sécurité', objet, nb, nbl: 'RISQUES TRAITÉS', za: 'Le site', zb: 'Le transporteur', a: { role: 'Entreprise d’accueil', nom: net(eu.nom), sous: U.adresse(eu) }, b: { role: 'Entreprise de transport', nom: p.inconnu ? 'Identifiée à l’arrivée' : net(ee.nom), sous: p.inconnu ? 'Fiche d’arrivée jointe' : U.adresse(ee) }, version: s.version || U.iso(), bas: s.exemple ? 'Exemple fictif' : '',
      lignes: [['Opération', objet], ['Méthode', mode || 'À préciser'], ['Fréquence', p.recur ? 'Répétée' + (net(p.freq) ? ', ' + U.bas(net(p.freq)) : '') + ' : un seul protocole suffit' : 'Ponctuelle : ce protocole vaut pour cette opération'], ['Versions conducteur', U.liste(arr(p.langues).map(l => PP.LANGUES[l] ? { fr: 'français', en: 'anglais', es: 'espagnol', pl: 'polonais', ro: 'roumain' }[l] : '').filter(Boolean)).replace(/^./, c => c.toUpperCase())]] });
    const S = [];
    S.push(['Les entreprises et l’opération', () => {
      d.table({ grid: true, cols: [{ w: .24, label: '', bold: true }, { w: .38, label: 'Entreprise d’accueil' }, { w: .38, label: 'Entreprise de transport' }], rows: [['Nom', net(eu.nom) || TROU, p.inconnu ? 'Notée sur la fiche d’arrivée' : net(ee.nom) || TROU], ['SIRET', net(eu.siret) || 'À compléter', p.inconnu ? '' : net(ee.siret) || 'À compléter'], ['Adresse', U.adresse(eu) || TROU, p.inconnu ? '' : U.adresse(ee) || TROU], ['Responsable désigné', [net(eu.resp), net(eu.fonction)].filter(Boolean).join(', ') || TROU, p.inconnu ? 'Conducteur présent' : net(ee.resp) || TROU], ['Téléphone', net(eu.tel) || TROU, p.inconnu ? '' : net(ee.tel) || TROU]] });
      d.kv([['Opération', op], ['Marchandise', U.enum(march) || 'À préciser'], ['Détail et conditionnement', net(p.marcheDetail)], ['Véhicule', [net(p.vehicule), net(p.tonnage)].filter(Boolean).join(', ') || TROU], ['Équipements du véhicule', net(p.equip) || (arr(p.engins).includes('hayon') ? 'Hayon élévateur' : 'À préciser par le transporteur')], ['Précautions liées au produit', net(p.precautions) || (arr(p.marche).includes('dangereux') ? 'Marchandise dangereuse : classe, numéro ONU et consignes écrites à joindre' : 'Aucune précaution particulière déclarée')], ['Fréquence', p.recur ? net(p.freq) || 'Opération répétée' : 'Opération ponctuelle' + (s.op.debut ? ', le ' + U.date(s.op.debut) : '')]]);
      d.text(p.recur ? 'Une opération est répétitive quand le produit, le lieu, la méthode, le type de véhicule et le matériel restent les mêmes (R4515-3). Le protocole reste valable tant qu’aucune de ces conditions ne change de façon importante (R4515-9).' : 'L’opération est ponctuelle : un protocole propre à chaque opération est nécessaire (R4515-8). Si elle devient régulière dans les mêmes conditions, un seul protocole suffira.', { color: T.muted, size: 9.2 });
    }]);
    S.push(['Accès, attente et plan de circulation', () => {
      d.kv([['Adresse d’accès des camions', net(ac.adresse) || U.adresse(eu) || TROU], ['Horaires de réception', net(ac.horaires) || 'À préciser'], ['Vitesse maximale', (ac.vitesse || 10) + ' km/h sur tout le site'], ['Limites', [ac.hauteur ? `Hauteur ${ac.hauteur}` : '', ac.poids ? `${ac.hauteur ? 'p' : 'P'}oids ${ac.poids}` : ''].filter(Boolean).join(', ') || 'Aucune limite particulière déclarée'], ['Zone d’attente', net(ac.attente) || 'Repère P sur le plan'], ['À l’arrivée', net(ac.accueil) || 'Se présenter à l’accueil, repère A sur le plan']]);
      const h = d.W * 400 / 600; d.ensure(h + 74); PP.pdfPlan(d, pl, d.m.l, d.y, d.W); d.y += h + 10;
      const leg = [[T.accent, 'Voie des camions'], ['#7fb0ba', 'Chemin piéton'], [T.hv, 'Passage où piétons et camions se croisent'], ['#1d6b3c', 'Point de rassemblement']]; let x = d.m.l; leg.forEach(([c, t]) => { d.rect(x, d.y, 11, 11, { fill: c, stroke: T.ink, lw: .7 }); d.str(t, x + 15, d.y + 8.8, { size: 8 }); x += 27 + d.textWidth(t, 8); }); d.y += 22;
      d.text(trav.length ? `Le plan montre ${['', 'un', 'deux', 'trois', 'quatre'][trav.length] || trav.length} passage${trav.length > 1 ? 's' : ''} où un chemin piéton coupe la voie des camions. ${trav.length > 1 ? 'Ils sont marqués' : 'Il est marqué'} au sol, dégagé${trav.length > 1 ? 's' : ''} de tout stockage, et le conducteur y laisse passer les piétons.` : 'Aucun chemin piéton ne coupe la voie des camions sur ce plan. Gardez cette séparation : c’est la meilleure protection.');
    }]);
    S.push(['Étape par étape : qui fait quoi', () => {
      d.table({ grid: true, size: 8.9, cols: [{ w: .15, label: 'Étape', bold: true }, { w: .23, label: 'Risque' }, { w: .31, label: 'Entreprise d’accueil' }, { w: .31, label: 'Transporteur' }], rows: ET.flatMap(e => e.b.map((x, i) => [{ text: e.l, fill: T.hv2, bold: !i, color: i ? T.muted : T.ink }, x.r, puces(x.a), puces(x.t)])) });
    }]);
    S.push(['Répartition des tâches et matériel', () => {
      const A = 'Accueil', C = 'Conducteur', q = p.qui, dech = q === 'accueil' ? [1, 0] : q === 'conducteur' ? [0, 1] : [1, 1], L = [['Donner le feu vert et indiquer le poste', 1, 0], ['Placer le véhicule', 0, 1], ['Caler et immobiliser', p.mode === 'quai' ? 1 : 0, 1], ['Ouvrir les portes, bâches ou ridelles', 0, 1], p.mode === 'quai' && ['Mettre en place le pont de liaison ou le niveleur', 1, 0], p.mode === 'citerne' && ['Choisir la cuve et brancher le flexible', 1, 1], [op, ...dech], ['Contrôler la marchandise', 1, 1], ['Arrimer la charge restante', 0, 1], ['Donner le signal de départ', 1, 0]].filter(Boolean);
      d.table({ grid: true, cols: [{ w: .6, label: 'Tâche', bold: true }, { w: .2, label: A, align: 'center' }, { w: .2, label: C, align: 'center' }], rows: L.map(([t, a, b]) => [t, { text: a ? 'Oui' : '', fill: a ? T.hv2 : undefined, bold: true }, { text: b ? 'Oui' : '', fill: b ? T.hv2 : undefined, bold: true }]) });
      d.kv([['Engins utilisés', U.enum(eng) || 'Aucun engin déclaré'], ['Fournis par', net(p.enginsQui) || (p.qui === 'conducteur' ? 'Le transporteur, sauf prêt écrit du site' : 'L’entreprise d’accueil')], ['Conduite', 'Réservée à une personne formée, autorisée par son propre employeur (R4323-55 et R4323-56)'], ['Protections obligatoires', U.enum(arr(p.epi).map(e => lib(PP.EPI, e))) || 'Aucune déclarée'], ['Interdictions', 'Fumer dans la cour et sur le quai ; circuler à pied hors des chemins piétons ; monter sur les fourches ; rester dans la remorque pendant le passage d’un engin']]);
      if (net(p.consignes)) { d.h3('Consignes propres au site'); d.text(net(p.consignes)); }
    }]);
    S.push(['Secours', () => {
      d.kv([['Secouristes', net(s.sec.sst) || TROU], ['Personne à prévenir', [net(s.sec.contact) || net(eu.resp), net(s.sec.tel) || net(eu.tel)].filter(Boolean).join(', ') || TROU], ['Trousse, défibrillateur', [net(s.sec.trousse), net(s.sec.dae)].filter(Boolean).join(' ; ') || 'À montrer au conducteur à sa première venue'], ['Point de rassemblement', net(s.sec.point) || TROU], ['Extincteurs', pl.some(o => o.t === 'extinct') ? 'Repérés sur le plan et signalés sur place' : 'À montrer au conducteur à sa première venue'], arr(p.marche).includes('dangereux') || p.mode === 'citerne' ? ['Fuite ou déversement', 'Arrêter l’opération, éloigner tout le monde, boucher les avaloirs, étendre l’absorbant, appeler le 18'] : null]);
      d.text('Appeler le 15, le 18 ou le 112. Donner l’adresse exacte, le nombre de blessés et leur état, puis envoyer quelqu’un à l’entrée du site.');
    }]);
    S.push(['Accord et mises à jour', () => {
      const m = PP.manques(s); if (m.length) { d.h2('À compléter avant de signer'); PP.cases(d, m.map(t => ({ t }))); }
      d.ensure(190);
      d.text(`Le protocole est établi après un échange entre les deux employeurs, avant la première opération (R4515-8). Il est daté et signé. Chaque entreprise en garde un exemplaire, à disposition de son CSE et de l’inspection du travail (R4515-11).${p.inconnu ? ' Le transporteur n’étant pas connu à l’avance, le site donne et recueille les informations à l’arrivée avec la fiche jointe (R4515-10).' : ''}`);
      PP.signer(d, [{ t: 'Pour l’entreprise d’accueil', n: net(eu.resp), f: net(eu.fonction) }, { t: 'Pour le transporteur', n: p.inconnu ? '' : net(ee.resp), f: '' }]);
      PP.journal(d, 'Mises à jour et écarts constatés', [{ w: .16, label: 'Date' }, { w: .5, label: 'Changement ou écart, mesure décidée' }, { w: .17, label: 'Visa accueil' }, { w: .17, label: 'Visa transport' }]);
    }]);
    const A = arr(p.langues).filter(l => PP.LANGUES[l]).map(l => ['Version conducteur en ' + { fr: 'français', en: 'anglais', es: 'espagnol', pl: 'polonais', ro: 'roumain' }[l], () => conducteur(d, s, l)]);
    if (p.inconnu || !net(ee.nom)) A.push(['Fiche d’arrivée du transporteur', () => arrivee(d)]);
    d.addPage(); d.toc('Sommaire'); d.y += (S.length + A.length) * 21 + 14;
    if (d.space(150)) d.callout('Comment s’en servir', 'Envoyez le protocole au transporteur avant la première venue, échangez sur ce qui ne va pas, puis signez-le tous les deux. Affichez le plan à l’entrée et remettez au conducteur la page dans sa langue. Reprenez le document si le quai, le véhicule, le produit ou la méthode changent.');
    if (d.space(96)) d.callout('Chargement ou travaux ?', 'Ce protocole couvre la livraison et l’enlèvement de marchandises. Si le transporteur monte, installe ou répare quelque chose sur le site, ces travaux relèvent d’un plan de prévention.', { fill: T.hv2, color: T.ink });
    d.addPage(); S.forEach(([t, f], i) => { if (i) d.ensure(170); d.h1(`${i + 1}. ${t}`); f(); });
    A.forEach(([t, f], i) => { d.addPage(); d.h1(`${'ABCDEFGHIJ'[i]}. ${t}`); f(); });
    return d;
  };
  /* une page par langue */
  function conducteur(d, s, l) {
    const G = PP.LANGUES[l], ac = s.p.acces || {}, X = d.m.l, W = d.W, eu = s.eu, bl = PP.blocL;
    let y = d.y - 6; d.rect(X, y, W, 30, { fill: T.accent }); PP.ligne(d, G.titre, X + 14, y + 20.5, { size: 15, bold: true, color: '#ffffff' }); y += 38;
    const inf = [[G.adr, net(ac.adresse) || U.adresse(eu)], [G.resp, net(eu.resp)], [G.tel, net(eu.tel)], [G.hor, net(ac.horaires)], [G.vit, (ac.vitesse || 10) + ' km/h'], ac.hauteur || ac.poids ? [ac.hauteur ? G.haut : G.mas, ac.hauteur || ac.poids] : null, ac.hauteur && ac.poids ? [G.mas, ac.poids] : null].filter(Boolean), w = (W - 10) / 2;
    for (let i = 0; i < inf.length; i += 2) { const L = inf.slice(i, i + 2), hh = Math.max(...L.map(b => 18 + PP.hautL(d, b[1] || '....................', w - 20, { size: 10.5, bold: true }))) + 5; L.forEach((b, k) => { const x = X + k * (w + 10); d.rect(x, y, w, hh, { fill: T.soft }); PP.ligne(d, b[0], x + 10, y + 12, { size: 8, color: T.muted }); bl(d, b[1] || '....................', x + 10, y + 15, w - 20, { size: 10.5, bold: true }); }); y += hh + 5; }
    y += 6; const cons = PP.consignesConducteur(s), rem = { v: ac.vitesse || 10, p: net(s.sec.point), t: net(s.sec.tel) || net(eu.tel) || '....................' }, epi = arr(s.p.epi).map(e => G.e[e]).filter(Boolean);
    const txt = cons.map(k => k === 'EPI' ? (epi.length ? `${G.e.intro} ${epi.join(', ')}.` : '') : G.c[k].replace(/\{(\w)\}/g, (_, q) => rem[q])).filter(Boolean);
    let z = 11.5; const haut = q => txt.reduce((a, t) => a + Math.max(22, PP.hautL(d, t, W - 44, { size: q, lh: 1.3 }) + 10), 0); while (z > 9 && y + haut(z) > d.bottom - 74) z -= .5;
    txt.forEach((t, i) => { const h = Math.max(22, PP.hautL(d, t, W - 44, { size: z, lh: 1.3 }) + 10), grave = /entre|recul/.test(cons[i]); d.rect(X, y, 26, h - 3, { fill: T.hv }); d.str(String(i + 1), X + 13, y + (h - 3) / 2 + 4.2, { size: 11.5, bold: true, align: 'center' }); d.rect(X + 26, y, W - 26, h - 3, { fill: i % 2 ? '#ffffff' : '#f3f6f6' }); bl(d, t, X + 36, y + (h - 3 - PP.hautL(d, t, W - 44, { size: z, lh: 1.3 })) / 2, W - 44, { size: z, lh: 1.3 }); y += h; });
    y = Math.max(y + 8, d.bottom - 62); d.rect(X, y, W, 58, { stroke: T.accent, lw: 1 }); PP.ligne(d, G.lu, X + 10, y + 15, { size: 9.5, bold: true }); [[G.date, 0], [G.plaque, .24], [G.sig, .55]].forEach(([t, q]) => PP.ligne(d, t, X + 10 + q * W, y + 30, { size: 8, color: T.muted })); d.y = y + 60;
  }
  function arrivee(d) {
    d.text('À remplir avec le conducteur quand le transporteur n’était pas connu à l’avance (R4515-10). Gardez cette fiche avec le protocole.');
    d.table({ grid: true, minH: 27, cols: [{ w: .4, label: 'Question', bold: true }, { w: .6, label: 'Réponse' }], rows: ['Date et heure', 'Entreprise de transport et téléphone', 'Nom du conducteur', 'Immatriculation', 'Type de véhicule et équipements (hayon, grue, cales)', 'Marchandise, poids, conditionnement', 'Produit dangereux ? Lequel ?', 'Langue comprise par le conducteur'].map(x => [x, '']) });
    PP.cases(d, ['Plan de circulation remis', 'Fiche conducteur remise et expliquée', 'Protections portées', 'Zone d’attente et sanitaires montrés', 'Rôle de chacun convenu', 'Consignes de secours données']);
    PP.signer(d, [{ t: 'Pour l’entreprise d’accueil' }, { t: 'Le conducteur' }]);
  }
  PP.doc = (s, marque) => s.type === 'proto' ? PP.docProto(s, marque) : PP.docPlan(s, marque);
})();
