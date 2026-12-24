/* Illustrations originales, toutes vues de dessus, dessinées pour ce site. */
export const C = { encre: '#10262d', petrole: '#0b5566', petrole2: '#0e6679', nuit: '#083f4c', quai: '#c9d3d4', beton: '#e2e8e8', hv: '#d6f13c', hv2: '#ebf6a6', blanc: '#fff', ombre: 'rgb(4 30 37 / .32)' };
const r = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
/* camion, cabine vers le bas ; origine : coin haut gauche de la remorque (68 x 200, cabine jusqu'à 262) */
export const camion = (x, y, { cls = '', caisse = '#f7faf9', cab = C.hv, k = 1, feux = false } = {}) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="${cls}">
${r(7, 8, 68, 256, C.ombre, 'rx="6"')}${[10, 26, 150, 166, 182].map(v => r(-3, v, 6, 13, C.encre) + r(65, v, 6, 13, C.encre)).join('')}
${r(0, 0, 68, 200, caisse, `stroke="${C.encre}" stroke-width="3" rx="2"`)}${[1, 2, 3, 4, 5, 6, 7].map(i => r(5, i * 25 - 1, 58, 2, '#c7d3d5')).join('')}${r(4, 4, 60, 9, '#dbe4e5')}
${r(26, 200, 16, 12, C.encre)}${r(-6, 238, 8, 15, C.encre, 'rx="2"')}${r(66, 238, 8, 15, C.encre, 'rx="2"')}
<path d="M3 212h62v34q0 14-14 14H17Q3 260 3 246Z" fill="${cab}" stroke="${C.encre}" stroke-width="3"/><path d="M9 242h50v5q0 8-9 8H18q-9 0-9-8Z" fill="${C.encre}"/>${r(12, 217, 44, 17, 'rgb(255 255 255 / .35)', 'rx="3"')}
${feux ? `<g class="recul">${r(4, -9, 14, 7, '#ff5a45')}${r(50, -9, 14, 7, '#ff5a45')}</g>` : ''}</g></g>`;
/* chariot élévateur, fourches vers la droite */
export const chariot = (x, y, { cls = '', k = 1, charge = true } = {}) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="${cls}">${r(5, 6, 56, 36, C.ombre, 'rx="6"')}${r(52, 6, 34, 5, C.encre)}${r(52, 25, 34, 5, C.encre)}${charge ? r(58, -4, 34, 44, '#d9b679', `stroke="${C.encre}" stroke-width="2"`) + r(58, 9, 34, 3, '#a98548') + r(58, 24, 34, 3, '#a98548') : ''}${r(0, 0, 54, 36, C.hv, `stroke="${C.encre}" stroke-width="3" rx="6"`)}${r(4, -4, 12, 5, C.encre)}${r(4, 35, 12, 5, C.encre)}${r(38, -4, 12, 5, C.encre)}${r(38, 35, 12, 5, C.encre)}<circle cx="24" cy="18" r="11" fill="${C.petrole}"/><circle cx="24" cy="18" r="7" fill="#fff" stroke="${C.encre}" stroke-width="2"/></g></g>`;
/* personne vue de dessus, marche vers la droite */
export const pieton = (x, y, { cls = '', gilet = C.hv, casque = '#fff', k = 1 } = {}) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="${cls}"><g class="corps"><ellipse cx="4" cy="5" rx="12" ry="20" fill="${C.ombre}"/><rect x="-14" y="-15" width="13" height="8" rx="4" fill="${C.encre}"/><rect x="3" y="7" width="13" height="8" rx="4" fill="${C.encre}"/><ellipse rx="10" ry="19" fill="${gilet}" stroke="${C.encre}" stroke-width="2.5"/><path d="M-6 -14 6 -14M-6 14 6 14" stroke="#fff" stroke-width="3"/><circle r="8.5" fill="${casque}" stroke="${C.encre}" stroke-width="2.5"/></g></g></g>`;
export const palette = (x, y, c = '#d9b679') => r(x, y, 34, 34, c, `stroke="${C.encre}" stroke-width="2"`) + r(x, y + 10, 34, 2.5, '#a98548') + r(x, y + 21, 34, 2.5, '#a98548');
export const zebre = (x, y, w, h, f = '#fff') => { let s = ''; for (let i = 0; i < w - 8; i += 26) s += r(x + i, y, 14, h, f); return s; };
export const cone = (x, y) => `<rect x="${x - 9}" y="${y - 9}" width="18" height="18" rx="2" fill="${C.encre}"/><circle cx="${x}" cy="${y}" r="6.500" fill="${C.hv}"/><circle cx="${x}" cy="${y}" r="2.500" fill="#fff"/>`;
export const fleche = (x, y, a = 0, k = 1, f = '#fff') => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${k})" d="M-8 34V-6h-14L0-36 22-6H8v40z" fill="${f}"/>`;
const svg = (w, h, s, o = '') => `<svg viewBox="0 0 ${w} ${h}" ${o || 'aria-hidden="true"'}>${s}</svg>`;

export const logo = `<svg viewBox="0 0 46 34" aria-hidden="true"><rect x="1.500" y="1.500" width="27" height="20" fill="${C.petrole}" stroke="${C.encre}" stroke-width="3"/><g class="z2"><rect x="17.500" y="11.500" width="27" height="21" fill="#fff" stroke="${C.encre}" stroke-width="3"/></g><rect x="17.500" y="11.500" width="11" height="10" fill="${C.hv}" stroke="${C.encre}" stroke-width="3"/></svg>`;

/* 1. la cour : le camion recule, la porte s'allume, le piéton traverse quand la voie est libre */
export const heros = () => {
  let s = `<g class="quai-m">${r(-300, 0, 2400, 900, C.petrole)}</g>`;
  s += `<g class="quai-m">${r(-300, 0, 2400, 118, C.quai)}${r(-300, 108, 2400, 12, '#8fa3a7')}</g>`;
  for (let i = 0; i < 13; i++) s += r(28 + i * 150, 96, 94, 26, '#6f868b', `stroke="${C.encre}" stroke-width="3"`) + r(20 + i * 150, 120, 12, 9, C.encre) + r(118 + i * 150, 120, 12, 9, C.encre);
  s += `<g class="porte">${r(178, 96, 94, 26, C.hv, `stroke="${C.encre}" stroke-width="3"`)}<path d="M190 86h70" stroke="${C.hv}" stroke-width="7"/></g>`;
  for (let i = 0; i < 14; i++) s += r(-4 + i * 150, 138, 9, 350, '#fff');
  for (const [x, y, c] of [[40, 24], [76, 24], [470, 20], [506, 20, '#e4cb9c'], [470, 56], [640, 30], [676, 30, '#e4cb9c'], [940, 24], [976, 24], [1240, 30]]) s += palette(x, y, c);
  s += chariot(100, 40, { cls: 'cariste' });
  s += r(-300, 560, 2400, 58, 'rgb(255 255 255 / .1)') + zebre(-300, 560, 2400, 58);
  s += `<g class="croise">${r(180, 552, 100, 74, C.hv, `stroke="${C.encre}" stroke-width="4"`)}${[0, 1, 2, 3].map(i => r(190 + i * 23, 562, 12, 54, C.encre)).join('')}</g>`;
  s += r(-300, 690, 2400, 9, '#fff'); for (let i = 0; i < 24; i++) s += r(i * 84, 790, 48, 8, '#fff');
  s += fleche(330, 742, -90, .75) + fleche(560, 742, -90, .75) + fleche(76, 742, -90, .75);
  s += camion(491, 126, { caisse: '#dbe6e7', cab: '#7fb0ba' });
  s += camion(191, 126, { cls: 'arrive', feux: true });
  s += pieton(74, 589, { cls: 'marcheur' }) + cone(166, 548) + cone(294, 548) + cone(166, 632) + cone(294, 632);
  return `<svg viewBox="0 0 760 860" role="img" aria-label="Vue de dessus d’une cour logistique : un camion recule vers le quai pendant qu’un piéton attend pour traverser.">${s}</svg>`;
};

/* 2. la séquence : quatre temps */
export const sequence = (nb = 31) => {
  let s = r(0, 0, 700, 640, C.petrole) + r(0, 0, 700, 92, C.quai); for (let i = 0; i < 5; i++) s += r(24 + i * 140, 74, 88, 24, '#6f868b', `stroke="${C.encre}" stroke-width="3"`);
  for (let i = 0; i < 6; i++) s += r(-4 + i * 140, 112, 8, 300, '#fff');
  s += camion(174, 104, { cls: 'camion-s', k: .95 });
  s += zebre(0, 452, 700, 46);
  s += `<g class="f" data-f="2">${pieton(392, 330, { k: 1.25 })}${pieton(470, 356, { k: 1.25, gilet: '#fff', casque: C.hv })}<path d="M400 300q26-22 58 14" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="7 7"/></g>`;
  s += `<g class="f" data-f="3"><rect x="150" y="96" width="230" height="250" fill="rgb(255 255 255 / .12)" stroke="#fff" stroke-width="5"/><rect x="300" y="250" width="250" height="190" fill="rgb(255 255 255 / .12)" stroke="#fff" stroke-width="5"/><rect x="300" y="250" width="80" height="96" fill="${C.hv}" stroke="${C.encre}" stroke-width="5"/><text x="340" y="312" font-size="40" font-weight="800" text-anchor="middle" fill="${C.encre}">${nb}</text></g>`;
  s += `<g class="f" data-f="4"><g transform="rotate(-4 560 420)"><rect x="452" y="296" width="222" height="296" fill="${C.ombre}"/><rect x="444" y="286" width="222" height="296" fill="#fff"/><rect x="444" y="286" width="222" height="70" fill="${C.petrole}"/><rect x="560" y="304" width="60" height="34" fill="${C.hv}"/><rect x="462" y="376" width="150" height="14" fill="${C.encre}"/><rect x="462" y="402" width="186" height="7" fill="${C.quai}"/><rect x="462" y="418" width="170" height="7" fill="${C.quai}"/><rect x="462" y="434" width="186" height="7" fill="${C.quai}"/><rect x="462" y="474" width="86" height="74" fill="none" stroke="${C.petrole}" stroke-width="3"/><rect x="562" y="474" width="86" height="74" fill="none" stroke="${C.petrole}" stroke-width="3"/><path d="M472 530q14-34 22-10t14-6 26 4M572 526q12-26 20 0t18-14 28 10" fill="none" stroke="${C.encre}" stroke-width="3.500" stroke-linecap="round"/></g></g>`;
  return `<svg viewBox="0 0 700 640" aria-hidden="true">${s}</svg>`;
};

/* 3 et 4. travaux ou livraison */
export const travaux = () => svg(400, 240, r(0, 0, 400, 240, C.petrole) + r(40, 26, 250, 188, '#b9c6c8', `stroke="${C.encre}" stroke-width="4"`) + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => r(62 + i * 26, 28, 3, 184, '#a3b3b6')).join('') + r(92, 62, 54, 40, '#8ecbd8', `stroke="${C.encre}" stroke-width="4"`) + r(190, 62, 54, 40, C.hv, `stroke="${C.encre}" stroke-width="4"`) + `<path d="M190 62l54 40M244 62l-54 40" stroke="${C.encre}" stroke-width="3"/>` + r(30, 16, 270, 10, '#fff') + r(30, 16, 10, 208, '#fff') + r(30, 214, 270, 10, '#fff') + pieton(168, 142, { k: 1.05 }) + pieton(236, 158, { k: 1.05, casque: C.hv, gilet: '#fff' }) + r(306, 60, 46, 120, '#e7eeee', `stroke="${C.encre}" stroke-width="3"`) + [0, 1, 2, 3, 4].map(i => r(306, 78 + i * 22, 46, 4, C.encre)).join('') + cone(370, 40) + cone(370, 200));
export const livraison = () => svg(400, 240, r(0, 0, 400, 240, C.petrole) + r(0, 0, 400, 58, C.quai) + [0, 1, 2].map(i => r(36 + i * 126, 42, 82, 22, i === 1 ? C.hv : '#6f868b', `stroke="${C.encre}" stroke-width="3"`)).join('') + [0, 1, 2, 3].map(i => r(8 + i * 126, 72, 8, 150, '#fff')).join('') + camion(174, 68, { k: .62 }) + chariot(246, 8, { k: .72 }) + palette(20, 8) + pieton(330, 180, { gilet: '#fff' }) + zebre(268, 158, 132, 46, 'rgb(255 255 255 / .55)') + pieton(330, 181));

/* 5 à 7. outils */
export const outilTest = () => svg(400, 220, r(0, 0, 400, 220, C.petrole) + r(26, 22, 168, 176, 'none', 'stroke="#fff" stroke-width="7"') + r(206, 22, 168, 176, 'none', 'stroke="#fff" stroke-width="7"') + `<text x="110" y="132" font-size="58" font-weight="800" font-stretch="125%" text-anchor="middle" fill="${C.hv}" font-family="Encode Sans,sans-serif">OUI</text><text x="290" y="132" font-size="58" font-weight="800" text-anchor="middle" fill="#fff" font-family="Encode Sans,sans-serif">NON</text>` + pieton(200, 180, { k: 1.1 }));
export const outilFeu = () => svg(400, 220, r(0, 0, 400, 220, C.petrole) + `<circle cx="180" cy="112" r="96" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="16 12"/><path d="M180 112 276 112" stroke="#fff" stroke-width="3"/><text x="232" y="103" font-size="17" font-weight="700" text-anchor="middle" fill="#fff" font-family="Encode Sans,sans-serif">10 m</text><path d="m180 66 9 27 27-9-17 23 25 13-29 3 5 29-20-20-20 20 5-29-29-3 25-13-17-23 27 9z" fill="${C.hv}" stroke="${C.encre}" stroke-width="3"/>` + pieton(142, 148, { k: .95, casque: C.encre, gilet: '#fff' }) + `<g transform="translate(330 150)"><circle cx="3" cy="4" r="20" fill="${C.ombre}"/><circle r="19" fill="#d8402f" stroke="${C.encre}" stroke-width="3"/><circle r="7" fill="${C.encre}"/><path d="M0 0 22 -16" stroke="${C.encre}" stroke-width="6"/></g>` + palette(338, 20) + palette(300, 34) + palette(14, 20));
export const outilHeures = () => svg(400, 220, r(0, 0, 400, 220, C.petrole) + r(30, 92, 340, 44, C.nuit) + r(30, 92, 226, 44, '#fff') + r(256, 92, 64, 44, C.hv) + `<path d="M256 70v88" stroke="${C.encre}" stroke-width="6"/><path d="M256 70v88" stroke="#fff" stroke-width="3" stroke-dasharray="7 6"/><text x="256" y="58" font-size="30" font-weight="800" text-anchor="middle" fill="#fff" font-family="Encode Sans,sans-serif">400 h</text>` + [0, 1, 2, 3, 4, 5, 6].map(i => r(30 + i * 56, 142, 4, 14, '#fff')).join('') + pieton(80, 186, { k: .8 }) + pieton(130, 186, { k: .8, gilet: '#fff' }) + pieton(180, 186, { k: .8 }));

/* 8. appel final : deux zones qui se croisent */
export const appel = () => svg(420, 300, `<g>${r(10, 14, 240, 170, C.petrole2, 'stroke="#fff" stroke-width="7"')}${r(170, 108, 240, 178, '#1d7486', 'stroke="#fff" stroke-width="7"')}${r(170, 108, 80, 76, C.hv, `stroke="${C.encre}" stroke-width="6"`)}<path d="m190 146 14 15 28-31" fill="none" stroke="${C.encre}" stroke-width="9"/></g>` + chariot(40, 60, { k: 1 }) + pieton(330, 212, { k: 1.5 }) + pieton(270, 236, { k: 1.5, casque: C.hv, gilet: '#fff' }));
/* 9. 404 : le camion s'est trompé de cour */
export const perdu = () => svg(520, 300, r(0, 0, 520, 300, C.petrole) + r(0, 0, 520, 44, C.quai) + [0, 1, 2, 3].map(i => r(30 + i * 130, 30, 72, 20, '#6f868b', `stroke="${C.encre}" stroke-width="3"`)).join('') + [0, 1, 2, 3, 4].map(i => r(-4 + i * 130, 62, 8, 160, '#fff')).join('') + `<g transform="rotate(68 300 150)">${camion(270, 40, { k: .8 })}</g>` + `<text x="108" y="272" font-size="66" font-weight="800" text-anchor="middle" fill="${C.hv}" font-family="Encode Sans,sans-serif">404</text>` + pieton(438, 236, { k: 1.2 }) + cone(470, 180) + cone(404, 270));
/* 10. guides : l'inspection commune */
export const visite = () => svg(420, 260, r(0, 0, 420, 260, C.petrole2) + r(24, 24, 210, 120, 'none', 'stroke="#fff" stroke-width="6"') + r(190, 104, 204, 130, 'none', 'stroke="#fff" stroke-width="6"') + r(190, 104, 44, 40, C.hv, `stroke="${C.encre}" stroke-width="4"`) + pieton(90, 82, { k: 1.3 }) + pieton(148, 100, { k: 1.3, gilet: '#fff', casque: C.hv }) + `<path d="M110 60q24-20 44 14" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="7 6"/>` + chariot(270, 150) + cone(178, 216) + cone(250, 90) + palette(350, 40) + palette(312, 40, '#e4cb9c'));
export const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="8" fill="${C.quai}"/><rect x="8" y="10" width="32" height="28" fill="${C.petrole}" stroke="${C.encre}" stroke-width="4"/><rect x="24" y="24" width="32" height="30" fill="#fff" stroke="${C.encre}" stroke-width="4"/><rect x="24" y="24" width="16" height="14" fill="${C.hv}" stroke="${C.encre}" stroke-width="4"/></svg>`;
