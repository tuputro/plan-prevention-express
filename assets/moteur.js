/* moteur.js : état de départ, calcul des croisements, motifs de l'écrit, points à compléter. Aucune donnée ne sort du navigateur. */
(function () {
  'use strict';
  const PP = window.PP, U = PP.U = {};
  const arr = x => Array.isArray(x) ? x : [];
  U.arr = arr;
  U.op = id => PP.OPS.find(o => o.id === id);
  U.site = id => PP.SITES.find(o => o.id === id);
  U.uniq = a => [...new Set(a)];
  U.net = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  U.date = d => { if (!d || !/^\d{4}-\d\d-\d\d$/.test(d)) return ''; const x = new Date(d + 'T12:00'); return isNaN(x) ? '' : x.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er '); };
  U.iso = (n = 0) => { const d = new Date(Date.now() + n * 864e5); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  U.nb = n => Number(n || 0).toLocaleString('fr-FR').replace(/\u202f/g, '\u00a0');
  U.liste = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1];
  U.bas = s => s ? s[0].toLowerCase() + s.slice(1) : '';
  U.adresse = c => [c.adresse, [c.cp, c.ville].filter(Boolean).join(' ')].map(U.net).filter(Boolean).join(', ');

  PP.VIDE = {
    v: 1, type: '', eu: {}, ee: {}, site: { type: '', act: [], zones: [] }, op: { types: [], dg: [] }, st: [], croix: { off: [], plus: [] },
    l21: [], hors: [], sec: {}, loc: {}, insp: {}, amiante: '', org: {}, sir: [], hist: {},
    p: { sens: 'dechargement', recur: true, mode: '', engins: [], qui: '', marche: [], epi: ['gilet', 'chaussures'], langues: ['fr', 'en'], acces: {}, plan: null }
  };

  /* ---- pré-remplissage : on ajoute ce qu'un nouveau choix apporte, on retire ce que plus aucun choix n'apporte ---- */
  U.fusion = (actuel, avant, apres) => U.uniq(arr(actuel).filter(x => apres.includes(x) || !avant.includes(x)).concat(apres.filter(x => !avant.includes(x))));
  U.auto = s => {
    s.hist = s.hist || {}; let chg = false;
    const st = U.site(s.site.type), a1 = st ? st.act : [], a0 = arr(s.hist.act);
    if (JSON.stringify(a0) !== JSON.stringify(a1)) { s.site.act = U.fusion(s.site.act, a0, a1); s.hist.act = a1.slice(); if (st) s.site.zones = arr(s.site.zones).filter(z => st.zones.includes(z)); chg = true; }
    const ops = arr(s.op.types).map(U.op).filter(Boolean), d1 = U.uniq(ops.flatMap(o => o.dg)), d0 = arr(s.hist.dg);
    if (JSON.stringify(d0) !== JSON.stringify(d1)) { s.op.dg = U.fusion(s.op.dg, d0, d1); s.hist.dg = d1; chg = true; }
    const l1 = U.l21auto(s), l0 = arr(s.hist.l21);
    if (JSON.stringify(l0) !== JSON.stringify(l1)) { s.l21 = U.fusion(s.l21, l0, l1).sort((a, b) => a - b); s.hist.l21 = l1; chg = true; }
    return chg;
  };
  /* Points de l'arrêté proposés d'office : seulement ceux que les réponses rendent très probables */
  U.l21auto = s => {
    const d = arr(s.op.dg), t = arr(s.op.types), a = arr(s.site.act), o = [];
    if (d.includes('confine')) o.push(18);
    if (t.includes('curage')) o.push(3);
    if (t.includes('nuisibles')) o.push(2);
    if (t.includes('electricite')) o.push(10);
    if (t.includes('toiture')) o.push(12);
    if (t.includes('soudure') && d.includes('feu')) o.push(21);
    if (d.includes('chimieEE') && a.includes('inflam')) o.push(2);
    return U.uniq(o).sort((x, y) => x - y);
  };

  /* ---- croisements ---- */
  PP.croiser = s => {
    const act = arr(s.site.act).filter(a => PP.ACT[a]), dg = arr(s.op.dg).filter(a => PP.DG[a]);
    if (!act.includes('salaries')) act.unshift('salaries');
    if (!dg.includes('acces')) dg.unshift('acces');
    if (s.op.ferme && !act.includes('nuit')) act.push('nuit');
    if (dg.includes('confine') && !act.includes('cuves') && !act.includes('bio')) act.push('cuves'); // entrer dans un volume clos suppose qu'il existe
    const ordA = Object.keys(PP.ACT), ordD = Object.keys(PP.DG);
    act.sort((x, y) => ordA.indexOf(x) - ordA.indexOf(y)); dg.sort((x, y) => ordD.indexOf(x) - ordD.indexOf(y));
    const off = arr(s.croix && s.croix.off);
    const tous = PP.REGLES.filter(r => act.includes(r[0]) && dg.includes(r[1])).map(r => ({ id: r[0] + '.' + r[1], a: r[0], d: r[1], g: r[2], t: r[3], eu: r[4], ee: r[5], off: off.includes(r[0] + '.' + r[1]) }));
    const list = tous.filter(x => !x.off).sort((x, y) => y.g - x.g || act.indexOf(x.a) - act.indexOf(y.a) || dg.indexOf(x.d) - dg.indexOf(y.d));
    arr(s.croix && s.croix.plus).filter(p => U.net(p.t)).forEach((p, i) => list.push({ id: 'plus' + i, g: 2, t: U.net(p.t), eu: [U.net(p.eu) || 'À définir ensemble'], ee: [U.net(p.ee) || 'À définir ensemble'], perso: true }));
    list.forEach((x, i) => { x.n = i + 1; });
    return { act, dg, tous, list, graves: list.filter(x => x.g === 3).length };
  };

  /* ---- pourquoi un écrit ? ---- */
  PP.ecrit = s => {
    const h = Number(s.op.heures || 0), pts = arr(s.l21).map(n => PP.L21[n - 1]).filter(Boolean), m = [];
    if (h >= 400) m.push(`L’opération représente environ ${U.nb(h)} heures de travail, sous-traitants compris. Le seuil est de 400 heures sur douze mois au plus.`);
    if (pts.length) m.push(`Elle comprend des travaux de la liste fixée par l’arrêté du 19 mars 1993 : ${pts.map(p => U.bas(p.l)).join(' ; ')}.`);
    return { oblige: m.length > 0, motifs: m, h, pts };
  };
  PP.horsChamp = s => arr(s.hors).map(id => PP.HORS.find(h => h.id === id)).filter(Boolean);
  PP.annexes = s => { const d = PP.croiser(s).dg; return { feu: d.includes('feu') || arr(s.l21).includes(21), consign: d.includes('arret') || d.includes('elec'), hauteur: d.includes('hauteur'), confine: d.includes('confine') || arr(s.l21).includes(18), lettre: PP.ecrit(s).oblige }; };
  PP.chaleur = s => { const t = arr(s.op.types), a = [s.op.debut, s.op.fin].map(x => x && +x.slice(5, 7)), ext = t.some(x => ['toiture', 'espacesverts', 'vitres', 'clim', 'soudure', 'curage'].includes(x)) || arr(s.site.act).includes('chaud'); let ete = false; if (s.op.debut && s.op.fin) { const d0 = new Date(s.op.debut), d1 = new Date(s.op.fin); for (let d = new Date(d0), i = 0; d <= d1 && i < 14; i++) { if (d.getMonth() >= 5 && d.getMonth() <= 8) ete = true; d.setMonth(d.getMonth() + 1, 1); } if (d1.getMonth() >= 5 && d1.getMonth() <= 8) ete = true; } else ete = true; return ete || (ext && !a[0]); };

  /* ---- ce qui manque avant de signer ---- */
  PP.manques = s => {
    const m = [], t = (v, l) => { if (!U.net(v)) m.push(l); };
    if (s.type === 'proto') {
      t(s.eu.nom, 'Nom de l’entreprise d’accueil'); t(s.eu.adresse, 'Adresse du lieu de livraison'); t(s.eu.resp, 'Nom du responsable désigné par l’accueil'); t(s.eu.tel, 'Téléphone du responsable de l’accueil');
      if (!s.p.inconnu) { t(s.ee.nom, 'Nom du transporteur'); t(s.ee.resp, 'Nom du responsable du transporteur'); }
      t(s.p.vehicule, 'Type de véhicule et équipements'); if (!arr(s.p.marche).length) m.push('Nature de la marchandise'); t(s.sec.point, 'Point de rassemblement'); t(s.sec.sst, 'Secouristes ou personne à prévenir'); return m;
    }
    t(s.eu.nom, 'Nom de l’entreprise qui accueille'); t(s.eu.adresse, 'Adresse du site'); t(s.eu.resp, 'Représentant du site'); t(s.eu.tel, 'Téléphone du représentant du site');
    t(s.ee.nom, 'Nom du prestataire'); t(s.ee.resp, 'Personne qui dirige l’intervention'); t(s.ee.qual, 'Qualification de cette personne'); t(s.ee.tel, 'Téléphone du prestataire'); t(s.ee.eff, 'Nombre d’intervenants');
    t(s.op.debut, 'Date de début'); t(s.op.fin, 'Date de fin ou durée'); t(s.insp.date, 'Date de l’inspection commune'); t(s.sec.sst, 'Secouristes du site'); t(s.sec.point, 'Point de rassemblement');
    if (!s.amiante || s.amiante === 'attente') m.push('Dossier technique amiante du bâtiment, ou preuve que le bâtiment n’est pas concerné');
    return m;
  };
  U.nomFichier = s => (s.type === 'proto' ? 'protocole-de-securite' : 'plan-de-prevention') + ((s.ee && s.ee.nom) ? '-' + U.net(s.ee.nom).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) : '');
})();
