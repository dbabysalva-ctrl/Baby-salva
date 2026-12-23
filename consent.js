/* D’Baby Salva · aviso de cookies y preferencias.
   - Guarda la elección en localStorage (clave dbs_consent).
   - Categorías: «necesarias» (siempre activas) y «maps» (mapa de Google, opcional).
   - Cualquier elemento con [data-consent-embed="maps"] y data-src carga su iframe solo con permiso.
   - Cualquier elemento con [data-consent-open] reabre las preferencias.
   Si algún día agregas analítica o publicidad, crea una categoría nueva aquí y en cookies.html. */
(function () {
  'use strict';

  var KEY = 'dbs_consent', VER = 1;
  var state = read();
  var banner = null, opener = null;

  function read() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || 'null');
      return o && o.v === VER ? o : null;
    } catch (e) { return null; }
  }

  function save(maps) {
    state = { v: VER, maps: !!maps, ts: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* modo privado: se pedirá de nuevo */ }
    applyEmbeds();
    document.dispatchEvent(new CustomEvent('dbs:consent', { detail: { maps: state.maps } }));
  }

  function allowed(cat) { return !!(state && state[cat]); }

  /* ───── Contenido de terceros (mapa) ───── */
  function applyEmbeds() {
    document.querySelectorAll('[data-consent-embed="maps"]').forEach(function (box) {
      if (box._ph === undefined) box._ph = box.innerHTML;       // guarda el marcador original
      var has = box.querySelector('iframe');
      if (allowed('maps') && !has) {
        var f = document.createElement('iframe');
        f.title = box.getAttribute('data-title') || 'Mapa';
        f.src = box.getAttribute('data-src');
        f.loading = 'lazy';
        f.referrerPolicy = 'no-referrer-when-downgrade';
        f.allowFullscreen = true;
        box.innerHTML = '';
        box.appendChild(f);
      } else if (!allowed('maps') && has) {
        box.innerHTML = box._ph;                                  // retira el mapa si se revoca el permiso
      }
    });
  }

  /* ───── Aviso ───── */
  function build() {
    var d = document.createElement('div');
    d.className = 'ck';
    d.id = 'ck';
    d.hidden = true;
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'false');
    d.setAttribute('aria-labelledby', 'ck-t');
    d.setAttribute('aria-describedby', 'ck-d');
    d.innerHTML =
      '<div data-view="intro">' +
        '<h2 id="ck-t"><span aria-hidden="true">🍪</span> Cookies y privacidad</h2>' +
        '<p id="ck-d">Usamos lo necesario para que la tienda funcione (tu sesión y esta elección). ' +
        'Con tu permiso, también mostramos el mapa de Google para que veas dónde estamos. ' +
        'Lee nuestra <a href="cookies.html">política de cookies</a> y <a href="privacidad.html">de privacidad</a>.</p>' +
        '<div class="ck-actions">' +
          '<button type="button" class="ck-btn main" data-ck="all">Aceptar todo</button>' +
          '<button type="button" class="ck-btn" data-ck="min">Solo necesarias</button>' +
          '<button type="button" class="ck-btn link" data-ck="cfg">Configurar</button>' +
        '</div>' +
      '</div>' +
      '<div data-view="cfg" hidden>' +
        '<h2 id="ck-t2">Tus preferencias</h2>' +
        '<fieldset class="ck-opts" style="min-width:0">' +
          '<legend class="sr" style="position:absolute;left:-9999px">Categorías de cookies</legend>' +
          '<div class="ck-opt"><b>Necesarias</b>' +
            '<label class="ck-sw"><input type="checkbox" checked disabled aria-label="Necesarias, siempre activas"><span></span></label>' +
            '<small>Mantienen tu sesión y recuerdan esta elección. Sin ellas la tienda no funciona.</small></div>' +
          '<div class="ck-opt"><b>Mapa de Google</b>' +
            '<label class="ck-sw"><input type="checkbox" id="ck-maps" aria-label="Mapa de Google"><span></span></label>' +
            '<small>Muestra el mapa de nuestro puesto. Google puede guardar cookies y recibir tu dirección IP.</small></div>' +
        '</fieldset>' +
        '<div class="ck-actions">' +
          '<button type="button" class="ck-btn main" data-ck="save">Guardar preferencias</button>' +
          '<button type="button" class="ck-btn" data-ck="all">Aceptar todo</button>' +
        '</div>' +
      '</div>';
    // En la tienda, los enlaces abren en pestaña nueva para no perder el carrito (vive solo en memoria).
    if (!document.body.classList.contains('legal')) {
      d.querySelectorAll('a[href]').forEach(function (a) { a.target = '_blank'; a.rel = 'noopener'; });
    }
    document.body.appendChild(d);
    return d;
  }

  function view(name) {
    banner.querySelectorAll('[data-view]').forEach(function (v) { v.hidden = v.getAttribute('data-view') !== name; });
    banner.setAttribute('aria-labelledby', name === 'cfg' ? 'ck-t2' : 'ck-t');
  }

  function show(which, focus) {
    if (!banner) banner = build();
    banner.querySelector('#ck-maps').checked = allowed('maps');
    view(which || 'intro');
    banner.hidden = false;
    if (focus) {
      var first = banner.querySelector('[data-view]:not([hidden]) button, [data-view]:not([hidden]) input:not([disabled])');
      if (first) first.focus();
    }
  }

  function hide() {
    if (banner) banner.hidden = true;
    if (opener && document.contains(opener)) { opener.focus(); }
    opener = null;
  }

  document.addEventListener('click', function (e) {
    var open = e.target.closest('[data-consent-open]');
    if (open) {
      e.preventDefault();
      opener = open;
      show('cfg', true);
      return;
    }
    var map = e.target.closest('[data-consent-map]');
    if (map) {                                   // pulsar «Ver mapa» es un permiso explícito solo para el mapa
      save(true);
      if (banner) banner.hidden = true;
      return;
    }
    var b = e.target.closest('[data-ck]');
    if (!b) return;
    var a = b.getAttribute('data-ck');
    if (a === 'cfg') { show('cfg', true); }
    else if (a === 'all') { save(true); hide(); }
    else if (a === 'min') { save(false); hide(); }
    else if (a === 'save') { save(banner.querySelector('#ck-maps').checked); hide(); }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && banner && !banner.hidden && state) hide();   // solo se puede cerrar con Esc si ya hay una elección
  });

  function init() {
    applyEmbeds();
    if (!state) show('intro', false);
  }

  window.DBSConsent = {
    allowed: allowed,
    open: function () { show('cfg', true); },
    get: function () { return state ? { maps: !!state.maps, ts: state.ts } : null; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
