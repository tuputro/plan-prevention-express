/* site.js : comportements communs aux pages (accordéons animés). */
(function () {
  'use strict';
  const go = () => document.querySelectorAll('.faq details').forEach(d => {
    const s = d.querySelector('summary'), r = d.querySelector('.rep'); if (!s || !r || K.calm || !r.animate) return; let an;
    s.addEventListener('click', e => { e.preventDefault(); if (an) an.cancel(); const ouvrir = !d.open; if (ouvrir) d.open = true; const h = r.scrollHeight; an = r.animate({ height: ouvrir ? ['0px', h + 'px'] : [h + 'px', '0px'], opacity: ouvrir ? [0, 1] : [1, 0] }, { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); an.onfinish = () => { an = null; if (!ouvrir) d.open = false; }; });
  });
  /* le dévoilement « clip » masque l'élément au point qu'un IntersectionObserver ne le voit pas : on mesure sa boîte */
  const clips = () => { let l = [...document.querySelectorAll('[data-reveal=clip]')], t; const f = () => { t = 0; l = l.filter(e => { const r = e.getBoundingClientRect(); if (r.top < innerHeight * .93 && r.bottom > 0) { e.classList.add('in'); return false; } return true; }); if (!l.length) removeEventListener('scroll', d); }, d = () => { if (!t) t = requestAnimationFrame(f); }; addEventListener('scroll', d, { passive: true }); addEventListener('resize', d); setTimeout(f, 60); };
  const pret = () => { go(); clips(); };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', pret) : pret();
})();
