/* accueil.js : la matrice à essayer et la séquence liée au défilement. */
(function () {
  'use strict';
  const PP = window.PP, U = PP.U, h = K.h, $ = K.$;
  const site = $('#c-site'), op = $('#c-op');
  if (site) {
    PP.SITES.forEach(s => site.append(h('option', { value: s.id }, s.l))); PP.OPS.filter(o => o.id !== 'autre').forEach(o => op.append(h('option', { value: o.id }, o.l))); site.value = 'entrepot'; op.value = 'toiture';
    const zA = $('.zones .zA'), zB = $('.zones .zB'), zX = $('.zones .zX'), nX = $('.zones .nX'), zone = $('.zones'), coul = { 3: '#d6f13c', 2: '#c3dc3f', 1: '#cfdc9a' }; let premier = true;
    const maj = () => {
      const s = JSON.parse(JSON.stringify(PP.VIDE)); s.type = 'plan'; s.site.type = site.value; s.op.types = [op.value]; U.auto(s); const c = PP.croiser(s);
      nX.textContent = c.list.length; const k = Math.min(1, c.list.length / 30), dx = Math.round((1 - k) * 46);
      zA.style.transform = `translate(${-dx * .3}px,${-dx * .2}px)`; zB.style.transform = `translate(${dx * .3}px,${dx * .2}px)`; if (!premier && !K.calm) zX.animate([{ transform: 'scale(.9)', transformOrigin: '261px 165px', opacity: .3 }, { transform: 'none', transformOrigin: '261px 165px', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      const g = $('#c-grille'); g.style.gridTemplateColumns = `repeat(${c.dg.length},1fr)`; g.replaceChildren(...c.act.flatMap(a => c.dg.map(d => { const q = c.list.find(x => x.a === a && x.d === d); return h('span', { class: q ? 'g' + q.g : '' }); })));
      if (!premier && !K.calm) [...g.children].forEach((e, i) => e.className && e.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: i * 9, fill: 'backwards', easing: 'ease-out' }));
      const vus = new Set(), top = c.list.filter(x => !vus.has(x.a) && vus.add(x.a)).slice(0, 3);
      $('#c-liste').replaceChildren(...top.map((x, i) => { const li = h('li', { style: `--c:${coul[x.g]}` }, h('h3', x.t), h('dl', h('div', h('dt', 'Le site'), h('dd', x.eu[0])), h('div', h('dt', 'Le prestataire'), h('dd', x.ee[0])))); if (!premier && !K.calm) li.animate([{ transform: 'translateX(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: i * 80, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' }); return li; }));
      const r = c.list.length - top.length; $('#c-reste').textContent = r > 0 ? `et ${r} autre${r > 1 ? 's' : ''} situation${r > 1 ? 's' : ''} déjà rédigée${r > 1 ? 's' : ''}` : '';
      $('#c-go').href = `creer.html?type=plan&site=${site.value}&op=${op.value}`; zone.setAttribute('role', 'img'); zone.setAttribute('aria-label', `${c.list.length} croisements, dont ${c.graves} graves`); premier = false;
    };
    site.addEventListener('change', maj); op.addEventListener('change', maj); maj();
  }
  const seq = $('[data-seq]');
  if (seq && !K.calm) {
    /* écran trop bas pour tenir la scène et le texte : les quatre étapes s'affichent à la suite, sans défilement lié */
    const haut = matchMedia('(min-width:901px) and (min-height:620px),(max-width:900px) and (min-height:640px)'), regle = () => seq.classList.toggle('vive', haut.matches); regle(); haut.addEventListener('change', regle);
    const li = K.$$('.etapes li', seq), f = K.$$('.f', seq); let t, der = -1;
    const pas = () => { t = 0; const q = seq.getBoundingClientRect(), p = Math.max(0, Math.min(1, -q.top / Math.max(1, q.height - innerHeight))); seq.style.setProperty('--p', p.toFixed(4)); const n = Math.min(3, Math.floor(p * 4.2)); if (n === der) return; der = n; li.forEach((e, i) => e.classList.toggle('on', i === n)); f.forEach(e => e.classList.toggle('on', +e.dataset.f <= n + 1)); };
    addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(pas); }, { passive: true }); addEventListener('resize', pas); pas();
  }
})();
