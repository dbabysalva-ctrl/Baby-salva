/* D’Baby Salva · registro del Service Worker + botón "Instalar app" */
(function () {
  'use strict';

  // 1) Service Worker (requiere HTTPS o localhost)
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).then(function (reg) {
        reg.addEventListener('updatefound', function () {
          var nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', function () {
            // Nueva versión lista: se activa sola (skipWaiting) y la siguiente carga ya la usa
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              console.info('[PWA] Nueva versión disponible');
            }
          });
        });
      }).catch(function (e) { console.warn('[PWA] SW no registrado', e); });
    });
  }

  // 2) Botón de instalación (Chrome/Edge/Android). iOS: Compartir → Añadir a pantalla de inicio
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (standalone) return;
  try { if (localStorage.getItem('dbs_pwa_dismissed') === '1') return; } catch (e) {}

  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    showPill();
  });
  window.addEventListener('appinstalled', function () { removePill(); deferred = null; });

  function removePill() {
    var el = document.getElementById('pwa-install');
    if (el) el.remove();
  }

  function showPill() {
    if (document.getElementById('pwa-install')) return;
    var st = document.createElement('style');
    st.textContent =
      '#pwa-install{position:fixed;left:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:25;display:flex;align-items:center;gap:6px;' +
      'background:#4A3F7A;color:#FAF5E6;border-radius:999px;padding:6px 6px 6px 16px;box-shadow:0 8px 24px rgba(38,33,56,.25);font:600 .88rem system-ui,sans-serif}' +
      '#pwa-install button{font:inherit;border:0;cursor:pointer}' +
      '#pwa-install .go{background:#C4E477;color:#262138;border-radius:999px;padding:8px 14px}' +
      '#pwa-install .x{background:none;color:#FAF5E6;padding:6px 10px;font-size:1rem}' +
      '@media(min-width:1101px){#pwa-install{bottom:calc(20px + env(safe-area-inset-bottom,0px))}}';
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.id = 'pwa-install';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Instalar aplicación');
    box.innerHTML = '<span>Instala la app</span><button class="go" type="button">Instalar</button><button class="x" type="button" aria-label="Cerrar">✕</button>';
    document.body.appendChild(box);

    box.querySelector('.go').addEventListener('click', function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.finally(function () { deferred = null; removePill(); });
    });
    box.querySelector('.x').addEventListener('click', function () {
      try { localStorage.setItem('dbs_pwa_dismissed', '1'); } catch (e) {}
      removePill();
    });
  }
})();
