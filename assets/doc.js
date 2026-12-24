/* doc.js : le plan de prévention et ses annexes. Dépend de kit/pdf.js, des données et de moteur.js */
(function () {
  'use strict';
  const PP = window.PP, U = PP.U, T = PP.T = { ink: '#10262d', muted: '#4a6068', accent: '#0b5566', soft: '#e6eeee', line: '#b4c4c7', onAccent: '#ffffff', hv: '#d6f13c', hv2: '#ebf6a6', hv1: '#f3f6ea', quai: '#c9d3d4' };
  const net = U.net, arr = U.arr, puces = a => a.map(x => '• ' + x).join('\n');
  const TROU = '........................................';
  PP.typo = s => String(s == null ? '' : s).replace(/ ([:;?!»%€])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  U.enum = a => a.map((x, i) => i ? U.bas(x) : x).join(', ');
  /* tableau à compléter à la main : remplit la place qui reste, ou une page entière */
  PP.journal = (d, titre, cols, intro) => { let n = Math.floor((d.bottom - d.y - 66 - (intro ? 20 : 0)) / 33.9); if (n < 2) { d.addPage(); n = 16; } d.h2(titre); if (intro) d.text(intro, { size: 9, color: T.muted }); d.table({ grid: true, minH: 26, cols, rows: Array.from({ length: Math.min(n, 16) }, () => cols.map(() => '')) }); };
  PP.puces = puces;

  /* ---- gabarit commun ---- */
  PP.nouveau = (o) => {
    const d = new Doc({
      title: o.titre, author: o.auteur || '', subject: o.sujet || '', watermark: o.marque, theme: T, margin: { t: 74, r: 48, b: 58, l: 48 },
      h1(doc, s) {
        const m = String(s).match(/^([A-Z0-9]+)\. (.*)$/), n = m ? m[1] : '', t = m ? m[2] : s, y = doc.y, X = doc.m.l;
        if (n) { doc.rect(X, y, 24, 24, { fill: T.accent }); doc.str(n, X + 12, y + 16.6, { size: 13, bold: true, color: '#ffffff', align: 'center' }); }
        const x = X + (n ? 33 : 0), z = doc.fit(t, doc.W - (n ? 33 : 0), 17, true, 11); doc.str(t, x, y + 18, { size: z, bold: true });
        for (let i = 0, k = X; k < X + doc.W - 1; i++, k += 24) doc.rect(k, y + 31, Math.min(14, X + doc.W - k), 2.4, { fill: i === 0 ? T.hv : T.quai });
        doc.y = y + 46;
      },
      header(doc, p) { doc.rect(0, 0, p.w, 9, { fill: T.accent }); doc.rect(doc.m.l, 0, 34, 9, { fill: T.hv }); doc.str(o.court, doc.m.l, 34, { size: 8.5, bold: true, color: T.accent }); const z = doc.fit(net(o.objet), p.w - doc.m.l - doc.m.r - 170, 8.5); let ob = net(o.objet); while (ob.length > 8 && doc.textWidth(ob, z) > p.w - doc.m.l - doc.m.r - 165) ob = ob.slice(0, -4) + '...'; doc.str(ob, p.w - doc.m.r, 34, { size: z, align: 'right', color: T.muted }); doc.line(doc.m.l, 44, p.w - doc.m.r, 44, { lw: .6 }); },
      footer(doc, p, n, tot) { const y = p.h - 28; doc.line(doc.m.l, y - 14, p.w - doc.m.r, y - 14, { lw: .6 }); let g = o.pied || ''; while (g.length > 8 && doc.textWidth(g, 7.5) > p.w - doc.m.l - doc.m.r - 80) g = g.slice(0, -4) + '...'; doc.str(g, doc.m.l, y, { size: 7.5, color: T.muted }); doc.str(`Page ${n} sur ${tot}`, p.w - doc.m.r, y, { size: 8, bold: true, align: 'right', color: T.ink }); }
    });
    // espaces insécables devant la ponctuation double, partout
    const ty = PP.typo, B = f => d[f].bind(d), bk = B('block'), ms = B('measure'), li = B('list'), tb = B('table'), st = B('str');
    d.block = (s, ...a) => bk(ty(s), ...a); d.measure = (s, ...a) => ms(ty(s), ...a); d.str = (s, ...a) => st(ty(s), ...a); d.list = (a, q) => li(a.filter(Boolean).map(ty), q);
    d.table = t => tb(Object.assign({}, t, { rows: t.rows.map(r => { const n = r.map(c => c && typeof c === 'object' ? Object.assign({}, c, { text: ty(c.text) }) : ty(c)); if (r.minH) n.minH = r.minH; return n; }) }));
    const tx0 = d.text.bind(d), tx = (s, q) => tx0(ty(s), q); d.text = (s, o2 = {}) => { const h = d.measure(s, (o2.width || d.W) - (o2.indent || 0), { size: o2.size || 10, lh: o2.lh || 1.45, bold: o2.bold }); if (h < 130) d.ensure(h); return tx(s, o2); }; // un paragraphe court ne se coupe pas entre deux pages
    return d;
  };
  /* texte coupé à n lignes, pour les emplacements fixes */
  PP.bloc = (d, s, x, y, w, max, o) => { let t = net(s), g = 0; while (d.measure(t, w, o) > max * (o.lh || 1.4) * o.size + .1 && t.length > 6 && g++ < 400) t = t.slice(0, -Math.max(2, Math.round(t.length * .06))).trimEnd() + '...'; return d.block(t, x, y, w, o); };

  /* ---- vue de dessus de la cour, dessinée sur la couverture ---- */
  function camion(d, x, y, k, o = {}) { // cabine en bas, remorque vers le haut (vers le quai)
    const c = o.c || '#ffffff';
    d.rect(x, y, 44 * k, 118 * k, { fill: c, stroke: T.ink, lw: 1.1, radius: 2 }); for (let i = 1; i < 6; i++) d.line(x + 3 * k, y + i * 19 * k, x + 41 * k, y + i * 19 * k, { color: '#c3cfd1', lw: .8 });
    d.rect(x + 18 * k, y + 118 * k, 8 * k, 8 * k, { fill: T.ink }); d.rect(x + 1 * k, y + 125 * k, 42 * k, 34 * k, { fill: T.hv, stroke: T.ink, lw: 1.1, radius: 5 * k }); d.rect(x + 6 * k, y + 146 * k, 32 * k, 8 * k, { fill: T.ink, radius: 2 }); d.rect(x - 4 * k, y + 143 * k, 5 * k, 9 * k, { fill: T.ink, radius: 1 }); d.rect(x + 43 * k, y + 143 * k, 5 * k, 9 * k, { fill: T.ink, radius: 1 });
  }
  PP.camionDoc = camion;
  function couverture(d, o) {
    const p = d.p, W = p.w, H = p.h; d.rect(0, 0, W, H, { fill: '#ffffff' });
    const y0 = 0, h = 356; d.rect(0, y0, W, h, { fill: T.accent });
    // bâtiment et quais
    d.rect(0, 0, W, 84, { fill: T.quai }); for (let i = 0; i < 8; i++) d.rect(20 + i * 74, 72, 50, 12, { fill: i === 2 ? T.hv : '#8fa3a7', stroke: T.ink, lw: .8 });
    for (let i = 0; i <= 8; i++) d.line(8 + i * 74, 92, 8 + i * 74, 262, { color: '#ffffff', lw: 3 });
    d.rect(0, 296, W, 5, { fill: '#ffffff' }); for (let k = 10; k < W; k += 46) d.rect(k, 326, 26, 4, { fill: '#ffffff' });
    camion(d, 23, 90, 1, { c: '#e6eeee' }); camion(d, 171, 90, 1);
    // deux zones qui se croisent
    const ax = 248, ay = 108, aw = 196, ah = 108, bx = 352, by = 162, bw = 196, bh = 108;
    d.rect(ax, ay, aw, ah, { fill: '#1d7486', stroke: '#ffffff', lw: 2.2 }); d.rect(bx, by, bw, bh, { fill: '#2f8697', stroke: '#ffffff', lw: 2.2 });
    d.rect(bx, by, ax + aw - bx, ay + ah - by, { fill: T.hv, stroke: T.ink, lw: 1.6 });
    d.str(String(o.nb), bx + (ax + aw - bx) / 2, by + 32, { size: 21, bold: true, align: 'center' }); d.str(o.nbl, bx + (ax + aw - bx) / 2, by + 44, { size: 6.6, bold: true, align: 'center' });
    d.str(o.za, ax + 8, ay + 16, { size: 9.5, bold: true, color: '#ffffff' }); d.str(o.zb, bx + bw - 8, by + bh - 9, { size: 9.5, bold: true, color: '#ffffff', align: 'right' });
    // titre
    const X = 48, L = W - 96; let y = 392; d.y = y;
    d.str(o.titre, X, y + 24, { size: d.fit(o.titre, L, 33, true, 18), bold: true }); y += 42;
    y += PP.bloc(d, o.objet, X, y, L, 3, { size: 14.5, lh: 1.32, color: T.accent, bold: true }) + 14;
    const cw = (L - 16) / 2; [[o.a, 0], [o.b, 1]].forEach(([c, i]) => { const x = X + i * (cw + 16); d.rect(x, y, cw, 98, { fill: T.soft }); d.rect(x, y, 5, 98, { fill: i ? T.quai : T.accent }); d.str(c.role, x + 16, y + 19, { size: 8.5, color: T.muted, bold: true }); const hh = PP.bloc(d, c.nom || 'Nom à compléter', x + 16, y + 26, cw - 28, 2, { size: 12.5, bold: true, lh: 1.22 }); PP.bloc(d, c.sous || '', x + 16, y + 30 + hh, cw - 28, 2, { size: 9, color: T.muted, lh: 1.3 }); });
    y += 114;
    d.y = y; d.table({ cols: [{ w: .24, bold: true }, { w: .76 }], rows: o.lignes, size: 9.5, plain: true, after: 10 });
    if (o.note) { const nh = d.measure(o.note, L - 28, { size: 9 }) + 18; if (d.y + nh < H - 46) { d.rect(X, d.y, L, nh, { fill: T.hv2 }); d.block(o.note, X + 14, d.y + 9, L - 28, { size: 9 }); d.y += nh; } }
    d.str(`Version du ${U.date(o.version)}`, X, H - 30, { size: 8.5, color: T.muted }); d.str(o.bas || '', W - 48, H - 30, { size: 8.5, color: T.muted, align: 'right' });
  }
  PP.couverture = couverture;

  /* ---- la matrice ---- */
  PP.matrice = (d, cr) => {
    const X = d.m.l, lw = 132, n = cr.dg.length, cw = Math.min(56, (d.W - lw) / n), hh = 98, rh = Math.min(26, Math.max(20, 440 / cr.act.length)), W = lw + cw * n; d.ensure(Math.min(hh + rh * cr.act.length + 30, 600));
    const tete = () => { const y = d.y; d.rect(X, y, lw, hh, { fill: T.soft }); d.str('L’intervention apporte', X + lw - 8, y + 16, { size: 8, bold: true, align: 'right', color: T.accent }); d.str('Le site comporte', X + 8, y + hh - 9, { size: 8, bold: true, color: T.accent }); d.line(X + 8, y + hh - 24, X + lw - 8, y + 24, { color: T.line, lw: .8 });
      cr.dg.forEach((g, i) => { const x = X + lw + i * cw; d.rect(x, y, cw, hh, { fill: i % 2 ? T.accent : '#0e6276' }); d.str(PP.DG[g].c, x + cw / 2 + 3.2, y + hh - 7, { size: d.fit(PP.DG[g].c, hh - 13, 9, true), bold: true, color: '#ffffff', rotate: Math.PI / 2 }); }); d.y = y + hh; };
    tete();
    cr.act.forEach((a, r) => { if (!d.space(rh)) { d.addPage(); tete(); } const y = d.y; d.rect(X, y, lw, rh, { fill: r % 2 ? '#f1f5f5' : T.soft }); d.str(PP.ACT[a].c, X + 8, y + rh / 2 + 3.2, { size: d.fit(PP.ACT[a].c, lw - 14, 9, true), bold: true });
      cr.dg.forEach((g, i) => { const x = X + lw + i * cw, k = cr.list.find(q => q.a === a && q.d === g), off = !k && cr.tous.find(q => q.a === a && q.d === g && q.off); d.rect(x, y, cw, rh, { fill: k ? (k.g === 3 ? T.hv : k.g === 2 ? T.hv2 : T.hv1) : '#ffffff', stroke: T.line, lw: .6 }); if (k) { d.str(String(k.n), x + cw / 2, y + rh / 2 + 3.8, { size: k.g === 3 ? 11 : 10, bold: k.g > 1, align: 'center' }); if (k.g === 3) d.rect(x + 1.5, y + 1.5, cw - 3, rh - 3, { stroke: T.ink, lw: 1.2 }); } else if (off) d.str('écarté', x + cw / 2, y + rh / 2 + 2.4, { size: 6, align: 'center', color: T.muted }); });
      d.y = y + rh; });
    const y = d.y + 12; let x = X; [[T.hv, 'Grave : blessure sérieuse ou mortelle possible', 1], [T.hv2, 'Sérieux : blessure possible', 0], [T.hv1, 'À surveiller', 0]].forEach(([c, t, b]) => { d.rect(x, y, 12, 12, { fill: c, stroke: b ? T.ink : T.line, lw: b ? 1.2 : .7 }); d.str(t, x + 17, y + 9.4, { size: 8.5 }); x += 32 + d.textWidth(t, 8.5); });
    d.y = y + 26; return W;
  };
  const caseg = g => ({ fill: g === 3 ? T.hv : g === 2 ? T.hv2 : T.hv1 });

  /* cadres de signature : nom, fonction, date, signature */
  PP.signer = (d, boites, h = 92) => { const g = 12, par = boites.length > 2 && boites.length !== 4 ? 3 : 2; for (let i = 0; i < boites.length; i += par) { d.ensure(h + 10); const l = boites.slice(i, i + par), w = (d.W - g * (par - 1)) / par; l.forEach((b, k) => { const x = d.m.l + k * (w + g), y = d.y; d.rect(x, y, w, h, { stroke: T.accent, lw: 1 }); d.rect(x, y, w, 18, { fill: T.accent }); { let t = net(b.t).replace(' (exemple fictif)', ''); while (t.length > 8 && d.textWidth(t, 8.5, true) > w - 14) t = t.replace(/(\.\.\.)?$/, '').slice(0, -2).trimEnd() + '...'; d.str(t, x + 8, y + 12.4, { size: 8.5, bold: true, color: '#ffffff' }); } PP.bloc(d, b.n || 'Nom : ........................', x + 8, y + 23, w - 16, 1, { size: 9, bold: !!b.n }); PP.bloc(d, b.f || 'Fonction : ...................', x + 8, y + 36, w - 16, 1, { size: 8.5, color: T.muted }); d.str('Date et signature', x + 8, y + 60, { size: 7.5, color: T.muted }); }); d.y += h + 10; } return d; };
  /* liste de cases à cocher en deux colonnes */
  PP.cases = (d, items, o = {}) => { const size = o.size || 9.5, col = o.col || 2, g = 14, w = (d.W - g * (col - 1)) / col; for (let i = 0; i < items.length; i += col) { const l = items.slice(i, i + col).map(x => typeof x === 'string' ? { t: x } : x), h = Math.max(...l.map(x => d.measure(x.t, w - 17, { size, lh: 1.32 }))) + 5; d.ensure(h); l.forEach((x, k) => { const X = d.m.l + k * (w + g); d.check(X, d.y + 2, 9.5, { on: x.on }); d.block(x.t, X + 16, d.y, w - 17, { size, lh: 1.32 }); }); d.y += h; } d.y += o.after === undefined ? 8 : o.after; return d; };
  const lignes = (n, k) => Array.from({ length: n }, () => Array.from({ length: k }, () => ''));

  /* ================= LE PLAN ================= */
  PP.docPlan = (s, marque) => {
    const cr = PP.croiser(s), ec = PP.ecrit(s), an = PP.annexes(s), ops = arr(s.op.types).map(U.op).filter(Boolean), st = U.site(s.site.type), hors = PP.horsChamp(s), eu = s.eu, ee = s.ee, eun = net(eu.nom) || 'Le site', een = net(ee.nom) || 'Le prestataire', objet = net(s.op.libelle) || (ops.length ? U.liste(ops.slice(0, 3).map((o, i) => i ? U.bas(o.l) : o.l)) : 'Intervention à décrire');
    const lieu = net(s.op.lieu) || arr(s.site.zones).join(', '), sts = arr(s.st).filter(x => net(x.nom) || net(x.tache)), isole = arr(s.op.dg).includes('isole') || s.op.ferme || cr.act.includes('nuit');
    const dates = s.op.debut ? (s.op.fin ? `Du ${U.date(s.op.debut)} au ${U.date(s.op.fin)}` : `À partir du ${U.date(s.op.debut)}`) : 'Dates à compléter';
    const d = PP.nouveau({ titre: `Plan de prévention, ${objet}`, auteur: net(eu.nom), sujet: 'Plan de prévention des risques liés à la présence d’une entreprise extérieure', marque, court: 'Plan de prévention', objet, pied: `${net(eu.nom) || net(ee.nom) ? eun + ' et ' + (net(ee.nom) || 'le prestataire') : 'Entreprises à compléter'}, version du ${U.date(s.version || U.iso())}` });
    d.p.bare = true;
    couverture(d, { titre: 'Plan de prévention', objet, nb: cr.list.length, nbl: cr.list.length > 1 ? 'CROISEMENTS' : 'CROISEMENT', za: 'Votre site', zb: 'Le prestataire', a: { role: 'Entreprise qui accueille', nom: net(eu.nom), sous: U.adresse(eu) }, b: { role: 'Entreprise qui intervient', nom: net(ee.nom), sous: U.adresse(ee) || (sts.length ? `et ${sts.length} sous-traitant${sts.length > 1 ? 's' : ''}` : '') }, version: s.version || U.iso(), bas: s.exemple ? 'Exemple fictif' : '',
      lignes: [['Dates', dates], ['Lieu de travail', lieu || 'À compléter'], ['Document écrit', ec.oblige ? 'Obligatoire pour cette opération (détail en partie 1)' : 'Conseillé pour cette opération (détail en partie 1)'], ['Risques graves', cr.graves ? `${cr.graves} situation${cr.graves > 1 ? 's' : ''} à traiter en priorité (parties 4 et 5)` : 'Aucun croisement classé grave']],
      note: hors.length ? `Attention, ce document ne couvre pas tout : ${U.liste(hors.map(h => U.bas(h.l)))}. Voir la partie 1.` : '' });

    /* sections */
    const S = [];
    S.push(['L’opération', () => {
      d.kv([['Travaux', objet], ['Détail', net(s.op.detail)], ['Types d’intervention', ops.map(o => o.l).join(' ; ')], ['Lieu exact', lieu || TROU], ['Dates', dates], ['Horaires', net(s.op.horaires) || 'À préciser'], ['Pendant la fermeture', s.op.ferme ? 'Oui, le site est fermé pendant tout ou partie de l’intervention' : 'Non, le site est en activité'], ['Heures de travail prévues', ec.h ? `${U.nb(ec.h)} heures, sous-traitants compris` : 'À estimer'], ['Intervenants', ee.eff ? U.nb(ee.eff) + (Number(ee.eff) > 1 ? ' personnes' : ' personne') : 'À préciser']]);
      d.h2('Pourquoi ce plan est écrit');
      if (ec.oblige) d.text('L’écrit est obligatoire pour cette opération (Code du travail, article R4512-7) :', { after: 3 }).list(ec.motifs); else d.text('D’après les réponses données, aucun des deux critères qui imposent un écrit n’est atteint : moins de 400 heures, et aucun travail de la liste de l’arrêté du 19 mars 1993. Le plan est rédigé quand même : l’analyse commune reste obligatoire, et l’écrit prouve qu’elle a eu lieu. Si les heures approchent de 400 en cours de route, l’écrit devient obligatoire.');
      if (hors.length) { d.h2('Ce que ce document ne couvre pas'); hors.forEach(h => d.callout(h.l, h.f + '\nSource : ' + h.s + '.', { fill: T.hv2, color: T.ink })); }
    }]);
    S.push(['Les entreprises et leurs responsables', () => {
      const f = (r, c, x) => [r, c, x];
      d.table({ grid: true, cols: [{ w: .24, label: '', bold: true }, { w: .38, label: 'Entreprise qui accueille' }, { w: .38, label: 'Entreprise qui intervient' }], rows: [f('Nom', net(eu.nom) || TROU, net(ee.nom) || TROU), f('SIRET', net(eu.siret) || 'À compléter', net(ee.siret) || 'À compléter'), f('Adresse', U.adresse(eu) || TROU, U.adresse(ee) || TROU), f('Responsable', [net(eu.resp), net(eu.fonction)].filter(Boolean).join(', ') || TROU, [net(ee.resp), net(ee.qual)].filter(Boolean).join(', ') || TROU), f('Téléphone', net(eu.tel) || TROU, net(ee.tel) || TROU), f('Effectif', eu.eff ? `${U.nb(eu.eff)} salariés sur le site` : 'À compléter', ee.eff ? `${U.nb(ee.eff)} intervenant${Number(ee.eff) > 1 ? 's' : ''}` : 'À compléter')] });
      if (sts.length) { d.h2('Autres entreprises et sous-traitants'); d.table({ grid: true, cols: [{ w: .32, label: 'Entreprise' }, { w: .4, label: 'Travaux confiés' }, { w: .28, label: 'Responsable et téléphone' }], rows: sts.map(x => [net(x.nom) || 'À préciser', net(x.tache) || 'À préciser', [net(x.resp), net(x.tel)].filter(Boolean).join(', ') || 'À préciser']) }); }
      d.h3('Qui répond de quoi');
      d.list(['Le responsable du site coordonne l’ensemble des mesures de prévention, les siennes et celles des autres entreprises (R4511-5).', 'Chaque employeur reste responsable de la protection de ses propres salariés (R4511-6).', 'Tout danger grave constaté, même s’il ne concerne que le prestataire, est signalé aussitôt à son responsable (R4511-8).', 'Un nouveau sous-traitant ne commence pas avant d’avoir participé à une inspection commune et accepté ce plan (R4512-1).']);
    }]);
    S.push(['L’inspection commune', () => {
      d.text('Avant le début des travaux, les entreprises visitent ensemble les lieux, les installations et le matériel prêté (R4512-2). Cette visite sert de base au plan.');
      const part = arr(s.insp.part).filter(x => net(x.nom));
      d.kv([['Date de la visite', U.date(s.insp.date) || TROU], ['Secteur attribué', lieu || TROU], ['Accès et circulation', net(s.insp.acces) || 'Trajet montré pendant la visite, à reporter sur un plan joint si le site est étendu']]);
      d.table({ grid: true, minH: 24, cols: [{ w: .34, label: 'Participants' }, { w: .36, label: 'Entreprise et fonction' }, { w: .3, label: 'Signature' }], rows: (part.length ? part.map(x => [net(x.nom), net(x.ent), '']) : [[net(eu.resp), eun + (net(eu.fonction) ? ', ' + net(eu.fonction) : ''), ''], [net(ee.resp), een + (net(ee.qual) ? ', ' + net(ee.qual) : ''), '']]).concat([['', '', '']]) });
      d.h2('Points regardés sur place');
      const pts = U.uniq((st ? st.voir : []).concat(['Zones dangereuses matérialisées au sol ou par des barrières', 'Accès aux sanitaires, vestiaires et lieu de pause', 'Issues de secours, extincteurs et point de rassemblement', 'Points d’alimentation en eau, air et électricité']));
      d.table({ grid: true, minH: 21, cols: [{ w: .56, label: 'Point' }, { w: .1, label: 'Vu', align: 'center' }, { w: .34, label: 'Remarque ou décision' }], rows: pts.map(x => [x, '', '']) });
      if (net(s.insp.note)) { d.h3('Observations'); d.text(net(s.insp.note)); }
      if (eu.cse || ee.cse) d.callout('Représentants du personnel', 'Les comités sociaux et économiques sont informés de la date de l’inspection commune au plus tard trois jours avant (R4514-1). Leurs membres peuvent y participer ; l’avis qu’ils donnent est reporté ci-dessous.\nAvis du CSE : ' + (net(s.insp.avis) || '.............................................................................................................'));
    }]);
    S.push(['La carte des croisements', () => {
      d.text(`En ligne, ce que comporte le site. En colonne, ce que l’intervention apporte. Chaque numéro renvoie à une situation détaillée en partie 5. ${cr.list.length} situation${cr.list.length > 1 ? 's' : ''} retenue${cr.list.length > 1 ? 's' : ''}, ${cr.graves ? 'dont ' + cr.graves + ' grave' + (cr.graves > 1 ? 's' : '') : 'aucune grave'}.`);
      PP.matrice(d, cr); if (cr.list.some(x => x.perso)) { const pl = cr.list.filter(x => x.perso).map(x => x.n); d.text(pl.length > 1 ? `Les situations ${U.liste(pl.map(String))} ont été ajoutées par les entreprises ; elles sont détaillées en partie 5.` : `La situation ${pl[0]} a été ajoutée par les entreprises ; elle est détaillée en partie 5.`, { size: 9, color: T.muted }); }
    }]);
    S.push(['Qui fait quoi pour chaque croisement', () => {
      d.table({ grid: true, size: 8.8, py: 5, cols: [{ w: .06, label: 'N°', align: 'center', bold: true }, { w: .28, label: 'Situation' }, { w: .33, label: 'Le site' }, { w: .33, label: 'Le prestataire' }], rows: cr.list.map(x => [Object.assign({ text: String(x.n) }, caseg(x.g)), { text: x.t, bold: x.g === 3 }, puces(x.eu), puces(x.ee)]) });
      d.callout('Règle commune', 'Si la situation réelle ne correspond plus à ce tableau, le travail s’arrête dans la zone. Les deux responsables décident ensemble de la suite et mettent le plan à jour (R4513-1 et R4513-4).');
    }]);
    if (ops.length) S.push(['Les phases dangereuses et les moyens prévus', () => {
      ops.forEach(o => { d.ensure(130); d.h2(o.id === 'autre' && net(s.op.libelle) ? net(s.op.libelle) : o.l); d.table({ grid: true, size: 9, cols: [{ w: .24, label: 'Phase', bold: true }, { w: .28, label: 'Danger' }, { w: .48, label: 'Moyens de prévention' }], rows: o.ph.map(p => [p[0], p[1], puces(p[2])]) }); });
    }]);
    S.push(['Matériels, titres et protections', () => {
      const mat = []; ops.forEach(o => o.mat.forEach(m => { if (!mat.find(x => x[0] === m[0])) mat.push(m); }));
      if (mat.length) { d.h2('Matériel du prestataire'); d.table({ grid: true, size: 9, cols: [{ w: .32, label: 'Matériel', bold: true }, { w: .68, label: 'Conditions d’emploi et d’entretien' }], rows: mat }); }
      d.h2('Matériel et énergies fournis par le site');
      const pr = arr(s.org.prets).filter(x => net(x.nom)); if (pr.length) d.table({ grid: true, size: 9, cols: [{ w: .34, label: 'Matériel prêté', bold: true }, { w: .33, label: 'État et vérification' }, { w: .33, label: 'Utilisateur autorisé' }], rows: pr.map(x => [net(x.nom), net(x.etat) || 'À vérifier ensemble avant l’emploi', net(x.qui) || 'À désigner']) });
      else d.text('Aucun matériel prêté n’a été déclaré. Le prestataire travaille avec son propre matériel. Tout prêt décidé plus tard est noté ici, avec la date de la dernière vérification et le nom de la personne autorisée.');
      if (arr(s.org.energies).length) d.text('Énergies mises à disposition : ' + U.liste(arr(s.org.energies).map(U.bas)) + '. Les points de raccordement sont montrés pendant l’inspection commune.');
      let q = U.uniq(ops.flatMap(o => o.qual)); if (q.some(t => /^Titre d’habilitation électrique/.test(t))) q = q.filter(t => !/^Habilitation électrique/.test(t)); if (q.length) { d.h2('Titres à présenter avant le début'); PP.cases(d, q.map(t => ({ t }))); }
      const e = U.uniq(ops.flatMap(o => o.epi).concat(arr(s.site.act).includes('chariots') || arr(s.site.act).includes('camions') ? ['Gilet haute visibilité'] : [])); if (e.length) { d.h2('Protections individuelles'); d.text('Fournies par chaque employeur à ses salariés. ' + U.liste(e.map(U.bas)).replace(/^./, c => c.toUpperCase()) + '.'); }
    }]);
    S.push(['Les consignes à donner aux travailleurs', () => {
      d.text('Le prestataire les explique à ses salariés sur le lieu même du travail, avant de commencer. Ce temps compte comme du temps de travail (R4512-15 et R4512-16).');
      const c = (st ? st.regles : []).concat(['Prévenir ' + (net(eu.resp) || 'le responsable du site') + ' avant de commencer, en cas de changement et en partant.', 'Ne pas fumer ni vapoter en dehors des endroits prévus.', 'Aucun alcool ni stupéfiant sur le site.', 'Arrêter le travail et prévenir en cas de danger grave : chacun a le droit de se retirer.', 'Ranger la zone chaque jour, évacuer les déchets dans ' + (net(s.org.dechets) || 'les bennes indiquées') + '.']);
      d.list(c); if (net(s.org.consignes)) { d.h3('Consignes propres au site'); d.text(net(s.org.consignes)); }
      if (PP.chaleur(s)) { d.ensure(132); d.h2('En cas de forte chaleur'); d.text('Le plan doit tenir compte des épisodes de chaleur intense annoncés par Météo-France (R4463-8). Mesures prévues :', { after: 3 }); d.list(['Décaler le travail aux heures fraîches et reporter les tâches les plus dures.', 'Donner accès à de l’eau potable fraîche tout près de la zone de travail.', 'Prévoir des pauses à l’ombre ou dans un local frais.', 'Ne laisser personne seul, reconnaître les signes d’un malaise et alerter sans attendre.']); }
    }]);
    S.push(['Les secours', () => {
      d.kv([['Secouristes', net(s.sec.sst) || TROU], ['Personne à prévenir', [net(s.sec.contact) || net(eu.resp), net(s.sec.tel) || net(eu.tel)].filter(Boolean).join(', ') || TROU], ['Trousse, infirmerie', net(s.sec.trousse) || 'Emplacement montré pendant l’inspection commune'], ['Défibrillateur', net(s.sec.dae) || 'À préciser'], ['Point de rassemblement', net(s.sec.point) || TROU], ['Accès des secours', net(s.sec.acces) || U.adresse(eu) || TROU]]);
      d.h2('Que faire en cas d’accident'); d.list(['Protéger : arrêter la machine, couper l’énergie, éloigner les autres.', 'Alerter : prévenir un secouriste, puis appeler le 15, le 18 ou le 112. Le 114 est accessible par message pour les personnes sourdes ou malentendantes.', 'Secourir : faire uniquement les gestes que l’on connaît, rester avec la victime.', 'Guider : envoyer quelqu’un attendre les secours à l’entrée.'], { ordered: true });
      d.text('L’employeur de la victime déclare l’accident à la caisse d’assurance maladie dans les 48 heures. En cas de décès, il informe l’inspection du travail au plus tard dans les douze heures (R4121-5). Les deux entreprises revoient le plan avant toute reprise.');
      d.text('La fiche secours en annexe est à afficher dans la zone de travail.', { color: T.muted });
    }]);
    if (isole) S.push(['Travail isolé ou hors des heures d’ouverture', () => {
      d.text('Quand le travail se fait la nuit, dans un lieu à l’écart ou pendant la fermeture du site, le prestataire s’organise pour que personne ne travaille seul là où il ne pourrait pas être secouru rapidement (R4512-13).');
      d.kv([['Organisation retenue', net(s.org.isole) || 'Deux personnes au minimum, ou appel à heures fixes avec levée de doute sur place'], ['Moyen d’alerte', net(s.org.alerte) || 'Téléphone ou dispositif d’alarme, essayé dans toute la zone avant de commencer'], ['Personne qui répond', net(s.org.astreinte) || TROU]]);
      d.list(['Interdits à une personne seule : travail en harnais, entrée dans une cuve ou une fosse, opération sous tension, point chaud.', 'Un appareil d’alarme ne suffit pas à lui seul : quelqu’un doit pouvoir recevoir l’alerte et intervenir vite.']);
    }]);
    S.push(['Locaux mis à disposition et entretien', () => {
      const L = [['wc', 'Sanitaires'], ['vest', 'Vestiaires'], ['repas', 'Lieu de repas ou de pause']], dis = arr(s.loc.dispo);
      d.table({ grid: true, cols: [{ w: .28, label: 'Local', bold: true }, { w: .36, label: 'Mis à disposition' }, { w: .36, label: 'Entretien assuré par' }], rows: L.map(([k, l]) => [l, dis.includes(k) ? 'Oui, par ' + eun : 'Non : le prestataire apporte une solution équivalente', dis.includes(k) ? (s.loc.entretien === 'ee' ? een : s.loc.entretien === 'partage' ? 'Les deux, chacun selon son usage' : eun) : een]) });
      d.text((net(s.loc.note) ? net(s.loc.note) + ' ' : '') + 'Le site ouvre ses sanitaires, vestiaires et locaux de repas aux entreprises extérieures, sauf si elles ont leur propre solution équivalente (R4513-8). La répartition de l’entretien figure au plan (R4512-10).', { color: T.muted, size: 9 });
    }]);
    S.push(['Santé des travailleurs', () => {
      const sir = arr(s.sir).filter(x => net(x.poste)); d.text('Chaque entreprise donne la liste des postes qui relèvent d’un suivi médical renforcé à cause des travaux réalisés sur le site (R4512-9).');
      if (sir.length) d.table({ grid: true, cols: [{ w: .4, label: 'Poste', bold: true }, { w: .3, label: 'Entreprise' }, { w: .3, label: 'Risque concerné' }], rows: sir.map(x => [net(x.poste), net(x.ent) || een, net(x.risque) || 'À préciser']) });
      else d.kv([[een, 'Aucun poste déclaré'], [eun, 'Aucun poste déclaré']]);
      const pist = U.uniq(ops.flatMap(o => o.sir)); if (pist.length && !sir.length) d.callout('À vérifier avec le prestataire', 'Selon l’exposition réelle, ces postes peuvent relever du suivi renforcé : ' + U.liste(pist.map(U.bas)) + '.');
      d.text('Les cas prévus par le Code : amiante, plomb, agents cancérogènes, agents biologiques des groupes 3 et 4, rayonnements ionisants, milieu hyperbare, montage et démontage d’échafaudages (R4624-23).', { size: 9, color: T.muted });
      if (net(eu.medecin)) d.text('Service de santé au travail du site : ' + net(eu.medecin) + '. Le plan est tenu à sa disposition.');
    }]);
    S.push(['Amiante et documents joints', () => {
      const am = { joint: 'Le dossier technique amiante, ou le rapport de repérage, est remis au prestataire et joint à ce plan. Si les travaux touchent un matériau que ce dossier ne couvre pas, un repérage avant travaux est fait avant de commencer.', apres: 'Le permis de construire du bâtiment a été délivré à partir du 1er juillet 1997. Joindre une preuve de cette date.', attente: 'Le document n’a pas encore été fourni. Aucun perçage, aucune découpe et aucun démontage ne commence avant de l’avoir lu.' }[s.amiante] || 'Situation à préciser avant le début. Aucun perçage, aucune découpe et aucun démontage ne commence avant d’avoir vérifié la présence éventuelle d’amiante.';
      d.callout('Amiante', am + ' Le site demande ces documents au propriétaire et les transmet (R4511-8 et R4512-11). Celui qui commande une opération pouvant exposer à l’amiante fait d’abord rechercher sa présence (L4412-2 et R4412-97).', { fill: s.amiante === 'joint' || s.amiante === 'apres' ? T.soft : T.hv2, color: T.ink });
      PP.cases(d, [{ t: 'Dossier technique amiante, rapport de repérage ou preuve de la date du bâtiment', on: s.amiante === 'joint' }, { t: 'Plan du site avec accès et zone de travail' }, { t: 'Mode opératoire du prestataire' }, { t: 'Fiches de données de sécurité des produits' }, { t: 'Titres d’habilitation et autorisations de conduite' }, { t: 'Rapports de vérification des engins et appareils' }, { t: 'Consigne incendie du site' }, { t: 'Attestation de vigilance de l’Urssaf (contrat d’au moins 5 000 € HT)' }]);
    }]);
    S.push(['Coordination et mises à jour', () => {
      const f = { debut: 'Une réunion au démarrage, puis à chaque changement', semaine: 'Une réunion chaque semaine', mois: 'Une réunion chaque mois', trim: 'Une réunion chaque trimestre' }[s.org.reunion] || 'Une réunion au démarrage, puis à chaque changement';
      d.kv([['Rythme des réunions', f], ['Organisateur', net(eu.resp) || eun], ['Chef des opérations', net(ee.resp) || een], ['Travail en commun', sts.length ? 'Le prestataire principal dirige les équipes de ses sous-traitants. Un salarié ne reçoit d’ordres que de son employeur ou de la personne désignée ici.' : 'Aucun salarié ne participe aux travaux de l’autre entreprise sans accord écrit des deux responsables.']]);
      d.text('Le plan est mis à jour à chaque changement : nouveau sous-traitant, nouvelle machine, nouvelle zone, autre méthode, accident évité de peu.'); 
    }]);
    S.push(['Accord des entreprises', () => {
      const m = PP.manques(s); if (m.length) { d.h2('À compléter avant de signer'); PP.cases(d, m.map(t => ({ t }))); }
      d.ensure(64 + 102 * Math.ceil((2 + Math.min(8, sts.length)) / (sts.length === 1 ? 3 : 2)) * (sts.length > 2 ? .4 : 1));
      d.text(`Les entreprises ont fait l’analyse des risques ensemble et arrêtent ce plan d’un commun accord. Chacune applique les mesures qui la concernent.${ec.oblige ? ' Le plan reste disponible sur place pendant toute la durée des travaux pour l’inspection du travail et les agents de prévention de la sécurité sociale (R4512-12).' : ''}`);
      PP.signer(d, [{ t: 'Pour ' + (net(eu.nom) || 'le site'), n: net(eu.resp), f: net(eu.fonction) }, { t: 'Pour ' + (net(ee.nom) || 'le prestataire'), n: net(ee.resp), f: net(ee.qual) }].concat(sts.slice(0, 8).map(x => ({ t: 'Pour ' + (net(x.nom) || 'le sous-traitant'), n: net(x.resp), f: '' }))));
      d.text('Le Code du travail n’impose pas la signature du plan de prévention. Elle est conseillée par l’INRS car elle prouve l’accord de chacun.', { size: 8.5, color: T.muted });
      PP.journal(d, 'Suivi des changements', [{ w: .16, label: 'Date' }, { w: .5, label: 'Changement et mesure décidée' }, { w: .17, label: 'Visa du site' }, { w: .17, label: 'Visa prestataire' }]);
    }]);
    /* annexes */
    const A = []; A.push(['Accueil et émargement', () => PP.pAccueil(d, s, { objet, eun, een })]); A.push(['Fiche secours à afficher', () => PP.pSecours(d, s)]);
    if (an.feu) A.push(['Permis de feu', () => PP.pFeu(d, { lieu, travaux: objet, ent: net(ee.nom), site: net(eu.nom), op: '', resp: net(ee.resp), respSite: net(eu.resp) })]);
    if (an.consign) A.push(['Attestation de consignation', () => PP.pConsign(d, { lieu, ent: net(ee.nom), site: net(eu.nom) })]);
    if (an.hauteur) A.push(['Contrôle avant travail en hauteur', () => PP.pHauteur(d, { toit: arr(s.site.act).includes('toit') || arr(s.op.types).includes('toiture') })]);
    if (an.confine) A.push(['Permis de pénétrer en espace confiné', () => PP.pConfine(d, { lieu, ent: net(ee.nom) })]);
    A.push(['Compte rendu de coordination', () => PP.pReunion(d, { eun, een })]);
    if (an.lettre) A.push(['Courrier à l’inspection du travail', () => PP.pLettre(d, s, { objet, lieu, dates, ec, eun, een, sts })]);

    d.addPage(); d.toc('Sommaire'); d.y += (S.length + A.length) * 21 + 14;
    if (d.space(120)) d.callout('Comment s’en servir', 'Relisez le document avec le prestataire pendant ou juste après l’inspection commune. Corrigez ce qui ne correspond pas au terrain, complétez les pointillés, signez. Affichez la fiche secours et faites signer la feuille d’accueil à chaque intervenant.');
    d.addPage(); S.forEach(([t, f], i) => { if (i) { if (i === 3) { const cr2 = cr; d.ensure(Math.min(640, 46 + 40 + 98 + 26 * cr2.act.length + 44)); } else d.ensure(170); } d.h1(`${i + 1}. ${t}`); f(); });
    A.forEach(([t, f], i) => { d.addPage(); d.h1(`${'ABCDEFGHIJ'[i]}. ${t}`); f(); });
    return d;
  };

  /* ================= ANNEXES ================= */
  PP.pAccueil = (d, s, o) => {
    const st = U.site(s.site.type); d.text('À présenter sur place à chaque intervenant, y compris s’il arrive en cours de travaux.');
    PP.cases(d, ['Lieu de travail, limites de la zone et trajet pour y aller', 'Dangers du site et mesures prévues dans ce plan', 'Signal d’évacuation, issues et point de rassemblement', 'Emplacement des secouristes, de la trousse et des extincteurs', 'Protections à porter et mode d’emploi', 'Sanitaires, vestiaires et lieu de pause'].concat(st ? st.regles.slice(0, 2) : []));
    d.table({ grid: true, minH: 27, cols: [{ w: .16, label: 'Date' }, { w: .3, label: 'Nom et prénom' }, { w: .27, label: 'Entreprise' }, { w: .27, label: 'Signature' }], rows: lignes(12, 4), after: 8 });
    d.text('Accueil assuré par : ........................................................        Signature : ........................................');
  };
  PP.pSecours = (d, s) => {
    const X = d.m.l, W = d.W, eu = s.eu; let y = d.y; d.rect(X, y, W, 104, { fill: T.accent }); const nums = [['15', 'Samu'], ['18', 'Pompiers'], ['112', 'Urgences (Europe)'], ['114', 'Par message']]; nums.forEach(([n, l], i) => { const x = X + W / 4 * i + W / 8; d.str(n, x, y + 58, { size: 42, bold: true, color: i === 3 ? T.hv2 : T.hv, align: 'center' }); d.str(l, x, y + 82, { size: 10.5, color: '#ffffff', align: 'center' }); }); d.y = y + 118;
    d.h2('Ce qu’il faut dire'); d.list(['« Accident du travail à cette adresse : ' + (U.adresse(eu) || '........................................................................') + '. »', 'Ce qui s’est passé, le nombre de blessés, leur état : conscients ou non, respirent ou non.', 'Le danger qui reste : feu, gaz, courant, machine, produit.', 'Ne raccrochez pas avant qu’on vous le dise.'], { size: 11, ordered: true });
    const bx = [['Secouristes', net(s.sec.sst) || TROU], ['Prévenir aussi', [net(s.sec.contact) || net(eu.resp), net(s.sec.tel) || net(eu.tel)].filter(Boolean).join(', ') || TROU], ['Point de rassemblement', net(s.sec.point) || TROU], ['Trousse et défibrillateur', [net(s.sec.trousse), net(s.sec.dae)].filter(Boolean).join(' / ') || TROU], ['Accès pour les secours', net(s.sec.acces) || TROU], ['Coupures d’urgence (gaz, courant, eau)', net(s.sec.coupures) || TROU]];
    y = d.y + 6; const w = (W - 12) / 2; for (let i = 0; i < 6; i += 2) { const l = bx.slice(i, i + 2), h = Math.max(64, ...l.map(b => 34 + d.measure(b[1], w - 24, { size: 12, bold: true, lh: 1.3 }))); if (y + h > d.bottom) { d.addPage(); y = d.y; } l.forEach((b, k) => { const x = X + k * (w + 12); d.rect(x, y, w, h, { fill: T.soft }); d.rect(x, y, w, 4, { fill: T.hv }); d.str(b[0], x + 12, y + 20, { size: 9, color: T.muted, bold: true }); d.block(b[1], x + 12, y + 26, w - 24, { size: 12, bold: true, lh: 1.3 }); }); y += h + 10; }
    d.y = y + 4; if (d.space(76)) d.callout('En cas d’incendie', 'Donnez l’alarme, appelez le 18, attaquez le feu seulement s’il est petit et que votre sortie reste dégagée. Fermez les portes, rejoignez le point de rassemblement et faites l’appel des intervenants.', { fill: T.hv2, color: T.ink });
  };
  const ouinon = (d, titre, items) => d.table({ grid: true, size: 8.7, cols: [{ w: .56, label: titre }, { w: .11, label: 'À faire', align: 'center' }, { w: .11, label: 'Fait', align: 'center' }, { w: .22, label: 'Par qui' }], rows: items.map(t => [t, '', '', '']), after: 6, py: 2.7 });
  PP.pFeu = (d, o) => {
    d.text('Valable pour un seul lieu et une seule journée. À refaire chaque jour, et à chaque changement d’équipe, de lieu ou de méthode.', { after: 6 });
    d.kv([['Travaux', net(o.travaux) || TROU], ['Lieu exact', net(o.lieu) || TROU], ['Entreprise et opérateurs', [net(o.ent), net(o.op)].filter(Boolean).join(' : ') || TROU], ['Date et horaires', o.quand || 'Le ....................   de ............ à ............']], { size: 8.8 });
    const t = arr(o.types); PP.cases(d, ['Soudage à l’arc', 'Soudage ou découpe au chalumeau', 'Meulage, tronçonnage', 'Étanchéité à la flamme', 'Décapage thermique', 'Autre : ...........................'].map(x => ({ t: x, on: t.includes(x) })), { col: 3, size: 9, after: 5 });
    ouinon(d, 'Avant de commencer', ['Éloigner à plus de 10 mètres tout ce qui peut brûler', 'Couvrir de bâches ignifugées ce qui ne peut pas être déplacé', 'Boucher les trous, fentes et passages de tuyaux', 'Nettoyer poussières, graisses et chiffons', 'Contrôler les pièces voisines, dessus, dessous et derrière le mur', 'Vider, rincer et dégazer cuves et tuyauteries', 'Mesurer l’absence de gaz ou de vapeurs inflammables', 'Isoler la détection incendie de la zone et le noter', 'Poser un extincteur à eau de 9 litres et un extincteur adapté au local'].concat(arr(o.plus)));
    ouinon(d, 'Pendant et après', ['Une personne formée surveille et ne fait que cela', 'Refroidir les pièces, éteindre les étincelles', 'Contrôler les locaux voisins dès l’arrêt', 'Surveiller la zone deux heures au moins après l’arrêt', 'Remettre la détection incendie en service']);
    d.kv([['Surveillant', net(o.surv) || TROU], ['Alerte', net(o.alerte) || 'Téléphone le plus proche, numéro 18 ou 112'], ['Fin de surveillance', 'Heure : ............      Nom et signature : ..............................']], { size: 8.8 });
    PP.signer(d, [{ t: 'Responsable du site', n: net(o.respSite) }, { t: 'Chargé de sécurité', n: '' }, { t: 'Responsable des travaux', n: net(o.resp) }], 74);
  };
  PP.pConsign = (d, o) => {
    d.text('Un cadenas par personne. La clé reste sur celui qui l’a posé. Rien ne redémarre tant qu’un cadenas est en place.');
    d.kv([['Équipement consigné', TROU], ['Lieu', net(o.lieu) || TROU], ['Travaux à faire', TROU], ['Chargé de consignation', TROU + '  (' + (net(o.site) || 'site') + ')'], ['Chargé des travaux', TROU + '  (' + (net(o.ent) || 'prestataire') + ')']]);
    d.table({ grid: true, minH: 21, size: 9, cols: [{ w: .24, label: 'Énergie', bold: true }, { w: .28, label: 'Organe coupé' }, { w: .16, label: 'Cadenas n°' }, { w: .16, label: 'Énergie purgée' }, { w: .16, label: 'Absence vérifiée' }], rows: ['Électricité', 'Air comprimé', 'Hydraulique', 'Gaz, vapeur', 'Eau, produit', 'Mécanique (masse, ressort)', ''].map(x => [x, '', '', '', '']) });
    d.h2('Dans l’ordre'); d.list(['Séparer : couper chaque énergie au plus près de l’équipement.', 'Condamner : poser cadenas et étiquette avec nom, date et motif.', 'Purger : vider pressions, condensateurs, ressorts ; bloquer ce qui peut tomber.', 'Vérifier : mesurer l’absence d’énergie, identifier l’équipement, essayer de démarrer.'], { ordered: true });
    d.table({ grid: true, minH: 30, cols: [{ w: .3, label: 'Étape', bold: true }, { w: .22, label: 'Date et heure' }, { w: .24, label: 'Chargé de consignation' }, { w: .24, label: 'Chargé des travaux' }], rows: [['Équipement consigné, travaux autorisés', '', '', ''], ['Travaux terminés, personnel retiré', '', '', ''], ['Protections remises, essais faits', '', '', ''], ['Équipement rendu en service', '', '', '']] });
  };
  PP.pHauteur = (d, o) => {
    d.text('À remplir sur place, chaque jour, avant de monter. Une réponse « non » : on ne monte pas.');
    d.kv([['Date et lieu', TROU], ['Équipement utilisé', TROU]]);
    const q = ['Le travail ne peut pas être fait depuis le sol', 'L’équipement choisi a des garde-corps ; l’échelle n’est utilisée qu’à défaut et pour une tâche courte', 'Le montage a été contrôlé et le document de vérification est disponible', 'Le sol est plat, solide et dégagé ; les stabilisateurs sont posés', 'La zone au sol est fermée par des barrières', 'Aucun engin, camion ou pont roulant ne peut heurter l’équipement', 'Aucune ligne électrique ni pièce sous tension n’est à portée', 'Le vent, la pluie, le gel ou la chaleur permettent de travailler', 'Les outils sont attachés', 'Si le harnais est nécessaire : ancrage vérifié, notice lue, second intervenant présent', 'Les secours savent comment descendre une personne bloquée'].concat(o.toit ? ['Les parties fragiles de la toiture sont repérées et protégées : personne ne marche dessus'] : []);
    d.table({ grid: true, minH: 26, cols: [{ w: .7, label: 'Vérification' }, { w: .15, label: 'Oui', align: 'center' }, { w: .15, label: 'Non', align: 'center' }], rows: q.map(x => [x, '', '']) });
    PP.signer(d, [{ t: 'Contrôle fait par' }, { t: 'Accord du site' }]);
  };
  PP.pConfine = (d, o) => {
    d.text('Aucune entrée sans ce permis, signé sur place le jour même. Une inspection visuelle, tête dans l’ouverture, compte comme une entrée.');
    d.kv([['Lieu et type d’ouvrage', net(o.lieu) || TROU], ['Entreprise', net(o.ent) || TROU], ['Entrants formés', TROU], ['Surveillant à l’extérieur', TROU], ['Date et heures', 'Le ....................   de ............ à ............']]);
    ouinon(d, 'Avant l’entrée', ['Intervention depuis l’extérieur impossible, vérifié', 'Arrivées de produit, d’eau et d’énergie consignées', 'Ouvrage vidé, rincé, ventilé', 'Accès balisé et protégé', 'Moyen de communication essayé', 'Trépied, harnais et moyen de remontée installés', 'Secours prévenus, numéro et consigne connus du surveillant']);
    d.h2('Contrôle de l’air'); d.table({ grid: true, minH: 26, size: 9, cols: [{ w: .28, label: 'Mesure', bold: true }, { w: .18, label: 'Avant entrée' }, { w: .18, label: 'Heure : ......' }, { w: .18, label: 'Heure : ......' }, { w: .18, label: 'Heure : ......' }], rows: [['Oxygène (%)', '', '', '', ''], ['Gaz inflammables (% LIE)', '', '', '', ''], ['Sulfure d’hydrogène (ppm)', '', '', '', ''], ['Monoxyde de carbone (ppm)', '', '', '', '']] });
    d.text('L’air normal contient environ 21 % d’oxygène. L’INRS fixe à 19 % le minimum acceptable : en dessous, on sort et on cherche la cause. Le surveillant ne quitte jamais son poste et n’entre jamais, même pour porter secours.', { size: 9.5 });
    PP.signer(d, [{ t: 'Responsable du site' }, { t: 'Responsable des travaux' }, { t: 'Surveillant' }], 82);
  };
  PP.pReunion = (d, o) => {
    d.kv([['Date et lieu', TROU], ['Entreprises présentes', o.eun + ', ' + o.een], ['Objet', 'Démarrage   /   Suivi   /   Changement   /   Suite d’un incident']]);
    d.table({ grid: true, minH: 30, cols: [{ w: .3, label: 'Constat' }, { w: .34, label: 'Décision' }, { w: .2, label: 'Qui' }, { w: .16, label: 'Pour quand' }], rows: lignes(9, 4) });
    PP.cases(d, ['Les décisions sont reportées dans le plan (partie « Coordination et mises à jour »)', 'Les médecins du travail et les CSE concernés sont informés de la mise à jour, si l’écrit est obligatoire'], { col: 1 });
    PP.signer(d, [{ t: 'Pour le site' }, { t: 'Pour le prestataire' }]);
  };
  PP.pLettre = (d, s, o) => {
    const eu = s.eu; d.text('Quand le plan écrit est obligatoire, le site informe par écrit l’inspection du travail de l’ouverture des travaux (R4512-12). Modèle à relire, dater et signer.', { size: 9, color: T.muted, after: 14 });
    d.text([net(eu.nom) || TROU, U.adresse(eu) || TROU, net(eu.siret) ? 'SIRET ' + net(eu.siret) : ''].filter(Boolean).join('\n'), { size: 10.5, after: 14 });
    d.text('Inspection du travail\nUnité de contrôle compétente pour ' + (net(eu.ville) || '............................'), { size: 10.5, indent: 250, after: 18 });
    d.text(`${net(eu.ville) || '........................'}, le ......................`, { size: 10.5, indent: 250, after: 18 });
    d.text('Objet : ouverture de travaux réalisés par une entreprise extérieure', { size: 10.5, bold: true, after: 12 });
    [`Madame, Monsieur,`, `Je vous informe que des travaux vont être réalisés dans notre établissement par une entreprise extérieure. Un plan de prévention écrit a été établi, en application des articles R4512-7 et R4512-12 du Code du travail.`].forEach(t => d.text(t, { size: 10.5, after: 9 }));
    d.kv([['Travaux', o.objet], ['Lieu', [U.adresse(eu), o.lieu].filter(Boolean).join(', ') || TROU], ['Période', o.dates], ['Entreprise', [net(s.ee.nom), U.adresse(s.ee)].filter(Boolean).join(', ') || TROU], o.sts.length ? ['Sous-traitants', o.sts.map(x => net(x.nom)).filter(Boolean).join(', ') || 'Liste dans le plan'] : null, ['Heures prévues', o.ec.h ? U.nb(o.ec.h) + ' heures' : 'À préciser']], { size: 10 });
    [`Le plan est tenu à votre disposition sur place pendant toute la durée des travaux.`, `Je vous prie d’agréer, Madame, Monsieur, l’expression de mes salutations distinguées.`].forEach(t => d.text(t, { size: 10.5, after: 9 }));
    d.gap(10); d.text([net(eu.resp) || TROU, net(eu.fonction)].filter(Boolean).join('\n'), { size: 10.5, indent: 250 });
  };
  /* document isolé : le permis de feu gratuit */
  PP.docFeu = (o, marque) => { const d = PP.nouveau({ titre: 'Permis de feu', court: 'Permis de feu', objet: net(o.travaux) || 'Travaux par points chauds', pied: 'Modèle gratuit de Plan de Prévention Express, à adapter et à signer par les responsables', marque }); d.h1('Permis de feu'); PP.pFeu(d, o); return d; };
})();
