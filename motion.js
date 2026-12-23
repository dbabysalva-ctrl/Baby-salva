/* D’Baby Salva · movimiento al hacer scroll (GSAP + ScrollTrigger, alojados en assets/vendor)
 * - La portada empieza enmarcada y se expande a todo el ancho; el fondo y el bebé se mueven a distinta velocidad.
 * Se desactiva solo con "reducir movimiento"; sin GSAP la página se ve igual, solo que quieta. */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var ctx = null;

  function gutter(root) {
    var cs = getComputedStyle(root);
    var inner = root.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    return Math.max(0, (document.documentElement.clientWidth - inner) / 2);
  }

  function init() {
    if (!window.gsap || !window.ScrollTrigger || reduce.matches) return;
    gsap.registerPlugin(ScrollTrigger);
    if (ctx) { ctx.revert(); ctx = null; }
    var root = document.getElementById('app');
    if (!root) return;

    ctx = gsap.context(function () {
      var car = root.querySelector('.hero-carousel');
      if (car) {
        var g = gutter(root);
        var rad = parseFloat(getComputedStyle(car).getPropertyValue('--rad')) || 24;
        /* 1 · expansión: del marco con bordes redondeados al ancho completo */
        gsap.fromTo(car, { '--g': g + 'px', '--rad': rad + 'px' }, {
          '--g': '0px', '--rad': '0px', ease: 'none',
          scrollTrigger: { trigger: car, start: 0, end: function () { return Math.min(innerHeight * 0.5, 440); }, scrub: 0.5, invalidateOnRefresh: true }
        });
        /* 2 · parallax: fondo lento, bebé que sube y crece, texto que se adelanta */
        gsap.set(car.querySelectorAll('.hl-bg img'), { scale: 1.12 });
        var tl = gsap.timeline({
          scrollTrigger: { trigger: car, start: 0, end: function () { return car.offsetTop + car.offsetHeight; }, scrub: 0.6, invalidateOnRefresh: true }
        });
        tl.to(car.querySelectorAll('.hl-bg img'), { yPercent: 5, ease: 'none' }, 0)
          .to(car.querySelectorAll('.hl-fg img'), { yPercent: -3, scale: 1.06, transformOrigin: '75% 100%', ease: 'none' }, 0)
          .to(car.querySelectorAll('.hero-copy'), { y: -34, ease: 'none' }, 0);
      }
    }, root);
  }

  window.dbsMotion = { init: init };
  init();
  window.addEventListener('load', function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); });
})();
