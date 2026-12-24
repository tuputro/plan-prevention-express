/* node tools/build.mjs : fabrique toutes les pages .html à la racine. Les vignettes, og.png viennent de tools/images.py. */
import fs from 'node:fs'; import { favicon } from './illus.mjs';
fs.writeFileSync(new URL('../favicon.svg', import.meta.url), favicon);
for (const f of ['page-accueil', 'pages-guides', 'pages-outils', 'pages-services']) if (fs.existsSync(new URL(`./${f}.mjs`, import.meta.url))) (await import(`./${f}.mjs`)).default();
console.log('pages construites');
