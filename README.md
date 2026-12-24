# Plan de Prévention Express

Site statique qui aide une entreprise à rédiger un **plan de prévention** (prestataires) ou un **protocole de sécurité** (chargement et déchargement). Le document se fabrique dans le navigateur : aucune donnée n'est envoyée, sauf la recherche d'entreprise facultative (annuaire public de l'État).

## Lancer en local
```
python3 -m http.server 8000
```
puis ouvrir http://localhost:8000/

## Organisation
- `*.html` : pages générées, versionnées à la racine. Ne pas les modifier à la main.
- `tools/build.mjs` : fabrique les pages (`node tools/build.mjs`). Textes dans `tools/page*.mjs`, dessins dans `tools/illus.mjs`.
- `tools/images.py` : vignettes des pages d'exemple et `og.png` (Playwright et poppler). À relancer si le document change.
- `assets/data-*.js` : sites, interventions, 164 croisements, protocole et langues.
- `assets/moteur.js` : calcul des croisements et des obligations. `assets/doc.js`, `assets/doc-proto.js` : les documents PDF. `assets/plan.js` : plan de circulation. `assets/lettres.js` : lettres polonaises et roumaines.
- `assets/creer.js` : questionnaire. `assets/outils.js` : outils gratuits, exemple, achat retrouvé.
- `kit/` : moteur commun, à ne pas modifier. `functions/` : paiement Stripe (Cloudflare Pages).

## Ouvrir le site
1. Remplir `editeur` dans `config.js` (nom, statut, SIRET, adresse, e-mail, téléphone, directeur).
2. Vérifier que les prix de `config.js` et `functions/_lib/offres.js` sont identiques.
3. `node tools/lancer.mjs https://votre-domaine.fr` : retire le noindex, crée le plan du site et ouvre le paiement.
4. Publier sur Cloudflare Pages avec la variable secrète `STRIPE_SECRET_KEY`. Si l'hébergeur change, corriger `hebergeur` dans `config.js`.
5. Faire un achat réel, le télécharger, le rembourser.

## Entretien
Relire les sources une fois par an (liste et dates dans les guides, date en pied de page dans `tools/gabarit.mjs`).
