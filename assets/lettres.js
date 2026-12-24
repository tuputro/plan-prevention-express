/* lettres.js : dessine les lettres polonaises et roumaines absentes du moteur PDF (lettre de base + signe tracé). */
(function () {
  'use strict';
  const PP = window.PP;
  const B = { 'ą': 'a', 'ć': 'c', 'ę': 'e', 'ł': 'l', 'ń': 'n', 'ś': 's', 'ź': 'z', 'ż': 'z', 'Ą': 'A', 'Ć': 'C', 'Ę': 'E', 'Ł': 'L', 'Ń': 'N', 'Ś': 'S', 'Ź': 'Z', 'Ż': 'Z', 'ă': 'a', 'Ă': 'A', 'ș': 's', 'ț': 't', 'Ș': 'S', 'Ț': 'T', 'ş': 's', 'ţ': 't' };
  const S = { 'ć': 'aigu', 'ń': 'aigu', 'ś': 'aigu', 'ź': 'aigu', 'Ć': 'aigu', 'Ń': 'aigu', 'Ś': 'aigu', 'Ź': 'aigu', 'ż': 'point', 'Ż': 'point', 'ą': 'queue', 'ę': 'queue', 'Ą': 'queue', 'Ę': 'queue', 'ł': 'barre', 'Ł': 'barre', 'ă': 'breve', 'Ă': 'breve', 'ș': 'virg', 'ț': 'virg', 'Ș': 'virg', 'Ț': 'virg', 'ş': 'virg', 'ţ': 'virg' };
  const base = PP.baseLettres = s => String(s == null ? '' : s).normalize('NFC').replace(/./gu, c => B[c] || c);
  PP.ligne = (d, s, x, y, o = {}) => { // une ligne ; y = ligne de base
    s = String(s).normalize('NFC'); const z = o.size || 10, b = base(s), col = o.color || d.theme.ink; if (o.align === 'center') x -= d.textWidth(b, z, o.bold) / 2; d.str(b, x, y, { size: z, bold: o.bold, color: o.color });
    const g = o.bold ? .105 : .075; let i = 0;
    for (const ch of s) { const m = S[ch]; if (m) { const x0 = x + d.textWidth(b.slice(0, i), z, o.bold), w = d.textWidth(B[ch], z, o.bold), c = x0 + w / 2, maj = ch !== ch.toLowerCase(), h = maj ? .79 : .6, E = (dx, dy) => [c + dx * z, y - dy * z], P = (cm, op) => d.path(cm, op);
        if (m === 'aigu') P([['M', ...E(-.045, h)], ['L', ...E(.075, h + .12)]], { stroke: col, lw: g * z });
        else if (m === 'point') d.circle(...E(0, h + .05), .06 * z * (o.bold ? 1.2 : 1), { fill: col });
        else if (m === 'barre') maj ? P([['M', c - .3 * z, y - .28 * z], ['L', c + .06 * z, y - .46 * z]], { stroke: col, lw: g * z }) : P([['M', ...E(-.13, .3)], ['L', ...E(.13, .44)]], { stroke: col, lw: g * z });
        else if (m === 'breve') P([['M', ...E(-.14, h + .12)], ['C', ...E(-.1, h - .02), ...E(.1, h - .02), ...E(.14, h + .12)]], { stroke: col, lw: g * z * .9 });
        else if (m === 'virg') P([['M', ...E(.02, -.1)], ['L', ...E(-.05, -.23)]], { stroke: col, lw: g * z * 1.1 });
        else if (m === 'queue') { const r = w / z / 2 - (maj ? .06 : .09); P([['M', ...E(r, .01)], ['C', ...E(r - .16, -.07), ...E(r - .14, -.22), ...E(r + .05, -.18)]], { stroke: col, lw: g * z * .85 }); } }
      i++; }
  };
  PP.couper = (d, s, z, b, w) => { const out = []; let l = ''; for (const m of String(s).split(' ')) { const t = l ? l + ' ' + m : m; if (l && d.textWidth(base(t), z, b) > w) { out.push(l); l = m; } else l = t; } out.push(l); return out; };
  PP.blocL = (d, s, x, y, w, o = {}) => { const z = o.size || 10, lh = (o.lh || 1.35) * z, L = PP.couper(d, s, z, o.bold, w); L.forEach((l, i) => PP.ligne(d, l, x, y + i * lh + z * .8 + (lh - z) / 2, o)); return L.length * lh; };
  PP.hautL = (d, s, w, o = {}) => PP.couper(d, s, o.size || 10, o.bold, w).length * (o.lh || 1.35) * (o.size || 10);
})();
