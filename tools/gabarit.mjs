/* En-tête, pied et utilitaires communs à toutes les pages */
import fs from 'node:fs'; import { logo } from './illus.mjs';
export const RACINE = new URL('../', import.meta.url);
export const typo = s => s.replace(/(<(?:script|style|svg)[\s\S]*?<\/(?:script|style|svg)>)|(<[^>]+>)|([^<]+)/g, (m, a, b, t) => t ? t.replace(/(?<=[A-Za-zÀ-ÿ])'(?=[A-Za-zÀ-ÿ«]|$)/g, '’').replace(/ (?=[:;?!»%€])/g, '\u00a0').replace(/« /g, '«\u00a0').replace(/(\d) (\d{3})(?!\d)/g, '$1\u00a0$2').replace(/(\d) (heures|h|mètres|m|t|km|mois|jours|litres|minutes|heure|dB|ans|an)\b/g, '$1\u00a0$2') : b ? b.replace(/(placeholder|alt|aria-label|content|data-l)="([^"]*)"/g, (z, k, v) => `${k}="${v.replace(/(?<=[A-Za-zÀ-ÿ])'(?=[A-Za-zÀ-ÿ])/g, '’')}"`) : m);
export const ART = a => `<a class="art" href="https://code.travail.gouv.fr/code-du-travail/${a.toLowerCase().replace('.', '')}">${a}</a>`;
export const V = Date.now().toString(36);
/* numéros d'articles : le lien peut passer à la ligne, pas le numéro */
export const nums = t => t.replace(/\b[LRD]\d{4}-\d+\b/g, '<span class="ins">$&</span>');
/* tableaux : chaque cellule porte le nom de sa colonne, affiché en bloc sous 640 px ; les rôles gardent le sens du tableau */
const tableaux = html => html.replace(/<div class="tab( deux)?" aria-label="([^"]*)"><table>([\s\S]*?)<\/table><\/div>/g, (m, deux, nom, t) => {
  const cols = [...t.matchAll(/<th scope="col">([\s\S]*?)<\/th>/g)].map(x => x[1]), [tete, corps] = t.split('</thead>');
  return `<div class="tab"><table role="table" aria-label="${nom}">` + tete.replace('<thead>', '<thead role="rowgroup">').replace('<tr>', '<tr role="row">').replace(/<th scope="col">/g, '<th scope="col" role="columnheader">') + '</thead>' + corps.replace('<tbody>', '<tbody role="rowgroup">').replace(/<tr>([\s\S]*?)<\/tr>/g, (l, c) => { let i = 0; return '<tr role="row">' + c.replace(/<td>([\s\S]*?)<\/td>/g, (z, v) => { const n = i++, cle = !n && !deux; return `<${cle ? 'th scope="row" role="rowheader"' : 'td role="cell"'} data-l="${cols[n]}">${v}</${cle ? 'th' : 'td'}>`; }) + '</tr>'; }) + '</table></div>';
});
const NAV = [['exemple.html', 'Exemple'], ['outils-et-guides.html', 'Outils et guides'], ['index.html#tarif', 'Tarif'], ['aide.html', 'Aide']];
export const page = (f, { titre, desc, corps, scripts = [], ld = [], classe = '', og = '', kit = true }) => {
  if (titre.length > 68 || titre.length < 20) console.warn('titre', f, titre.length); if (desc.length < 70 || desc.length > 165) console.warn('description', f, desc.length);
  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titre}</title>
<meta name="description" content="${desc.replace(/"/g, '&quot;')}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0b5566">
<meta property="og:type" content="${og || 'website'}">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="Plan de Prévention Express">
<meta property="og:title" content="${titre}">
<meta property="og:description" content="${desc.replace(/"/g, '&quot;')}">
<meta property="og:image" content="og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/encode-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/fonts/fonts.css">
<link rel="stylesheet" href="kit/kit.css">
<link rel="stylesheet" href="assets/site.css">
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
</head>
<body class="${classe}">
<a class="saut" href="#contenu">Aller au contenu</a>
<header class="tete" data-header><div class="dans">
<a class="marque" href="index.html">${logo}<span>Plan de Prévention<br>Express</span></a>
<button class="ouvre" type="button" data-menu aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i><i></i><i></i></button>
<nav class="menu" id="menu" data-nav aria-label="Navigation principale">${NAV.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<a class="k-btn" href="creer.html">Créer mon document</a></nav>
</div></header>
<main id="contenu">
${corps}
</main>
<footer class="pied"><div class="dans">
<div><a class="marque" href="index.html">${logo}<span>Plan de Prévention<br>Express</span></a><p style="margin-top:14px">Service privé d'aide à la rédaction. Il n'est lié ni au ministère du Travail, ni à l'INRS, ni aux Carsat. Les responsables des entreprises vérifient et signent le document.</p></div>
<div><h2>Documents</h2><ul><li><a href="creer.html?type=plan">Plan de prévention</a></li><li><a href="creer.html?type=proto">Protocole de sécurité</a></li><li><a href="exemple.html">Exemple complet</a></li><li><a href="retrouver.html">Retrouver mon achat</a></li></ul></div>
<div><h2>Gratuit</h2><ul><li><a href="test-plan-obligatoire.html">Test : écrit obligatoire ?</a></li><li><a href="permis-de-feu.html">Permis de feu</a></li><li><a href="calcul-400-heures.html">Calcul des 400 heures</a></li><li><a href="outils-et-guides.html#guides">Guides</a></li></ul></div>
<div><h2>Informations</h2><ul><li><a href="aide.html">Aide</a></li><li><a href="cgv.html">Conditions de vente</a></li><li><a href="confidentialite.html">Confidentialité</a></li><li><a href="mentions-legales.html">Mentions légales</a></li></ul></div>
<p class="bas">Textes vérifiés le 24 décembre 2026. Ce site donne une information générale et ne remplace pas un conseil juridique.</p>
</div></footer>
${kit ? ['config.js', ...scripts.filter(s => s.startsWith('kit/')), 'kit/kit.js', ...scripts.filter(s => !s.startsWith('kit/')), 'assets/site.js'].map(s => `<script src="${s}" defer></script>`).join('\n') : ''}
</body>
</html>
`;
  fs.writeFileSync(new URL(f, RACINE), typo(tableaux(html)).replace(/(<h1 data-split>)([\s\S]*?)(<\/h1>)/g, (m, a, b, c) => a + b.replace(/([^\s<>]+)\u00a0([:;?!»])/g, '<span class="ins">$1\u00a0$2</span>') + c));
};
export const faq = q => `<div class="faq">${q.map(([t, r]) => `<details><summary>${t}</summary><div class="rep"><div>${r}</div></div></details>`).join('')}</div>`;
export const faqLd = q => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: q.map(([t, r]) => ({ '@type': 'Question', name: typo(t), acceptedAnswer: { '@type': 'Answer', text: typo(r.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()) } })) });
export const appelFinal = (t, p, b, h, il) => `<section class="appel"><div class="dans"><div data-reveal="left"><h2>${t}</h2><p class="chapo" style="margin-top:1rem">${p}</p><div class="actions"><a class="k-btn hv" href="${h}">${b}</a></div></div><div data-reveal="scale" data-delay="120">${il}</div></div></section>`;
