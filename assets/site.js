// Plantilla comuna: «obert ara», barra que es torna sòlida, barra d'accions, visor de fotos, aparicions suaus.
(function () {
  var d = document, L = d.documentElement.lang === 'es' ? 'es' : 'ca';
  var T = {
    ca: { open: 'Obert ara', closes: 'tanca a les', closed: 'Tancat ara', opens: 'obre', at: 'a les', today: 'avui', tomorrow: 'demà',
      days: ['diumenge', 'dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte'], close: 'Tanca', prev: 'Anterior', next: 'Següent' },
    es: { open: 'Abierto ahora', closes: 'cierra a las', closed: 'Cerrado ahora', opens: 'abre', at: 'a las', today: 'hoy', tomorrow: 'mañana',
      days: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], close: 'Cerrar', prev: 'Anterior', next: 'Siguiente' }
  }[L];

  // Hora de Barcelona, encara que el mòbil sigui en un altre fus
  function ara() {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), min: +o.hour * 60 + +o.minute };
  }
  var mins = function (s, fi) { var a = s.split(':'), m = +a[0] * 60 + +a[1]; return fi && m === 0 ? 1440 : m; };

  // data-hours="1=09:00-14:00,16:00-20:00;6=10:00-13:00" (0 = diumenge)
  var box = d.querySelector('[data-hours]');
  if (box) {
    var H = {};
    box.getAttribute('data-hours').split(';').forEach(function (p) {
      var kv = p.trim().split('='); if (kv.length < 2) return;
      H[+kv[0]] = kv[1].split(',').map(function (f) { return f.trim().split('-'); });
    });
    var n = ara(), txt = '', obert = false;
    d.querySelectorAll('.row[data-day]').forEach(function (r) { if (+r.getAttribute('data-day') === n.dia) r.classList.add('today'); });
    (H[n.dia] || []).forEach(function (f) { if (n.min >= mins(f[0]) && n.min < mins(f[1], 1)) { obert = true; txt = T.open + ' · ' + T.closes + ' ' + f[1]; } });
    if (!obert) {
      for (var i = 0; i < 8 && !txt; i++) {
        var dia = (n.dia + i) % 7, fr = H[dia] || [];
        for (var j = 0; j < fr.length; j++) {
          if (i > 0 || mins(fr[j][0]) > n.min) { txt = T.closed + ' · ' + T.opens + ' ' + (i === 0 ? T.today : i === 1 ? T.tomorrow : T.days[dia]) + ' ' + T.at + ' ' + fr[j][0]; break; }
        }
      }
    }
    d.querySelectorAll('.open-now').forEach(function (el) { el.textContent = txt; el.classList.add(obert ? 'is-open' : 'is-closed'); if (!txt) el.hidden = true; });
  }

  // Barra superior i barra d'accions segons el desplaçament
  var top = d.querySelector('.top'), dock = d.querySelector('.dock'), hero = d.querySelector('.hero');
  var onScroll = function () {
    var y = window.scrollY, h = hero ? hero.offsetHeight : 400;
    if (top) top.classList.toggle('solid', y > h - 90);
    if (dock) dock.classList.toggle('on', y > h * 0.55);
  };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Visor de fotos
  var fotos = [].slice.call(d.querySelectorAll('a[data-lb]'));
  if (fotos.length) {
    var lb = d.createElement('div'); lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = '<img alt=""><button class="x" aria-label="' + T.close + '">✕</button><button class="pv" aria-label="' + T.prev + '">‹</button><button class="nx" aria-label="' + T.next + '">›</button><div class="c"></div>';
    d.body.appendChild(lb);
    var img = lb.querySelector('img'), cap = lb.querySelector('.c'), k = 0, x0 = null, last = null;
    var mostra = function (i) { k = (i + fotos.length) % fotos.length; img.src = fotos[k].href; img.alt = fotos[k].querySelector('img').alt; cap.textContent = (k + 1) + ' / ' + fotos.length; };
    var tanca = function () { lb.classList.remove('on'); if (last) last.focus(); };
    fotos.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); last = a; mostra(i); lb.classList.add('on'); lb.querySelector('.x').focus(); }); });
    lb.querySelector('.x').onclick = tanca;
    lb.querySelector('.pv').onclick = function () { mostra(k - 1); };
    lb.querySelector('.nx').onclick = function () { mostra(k + 1); };
    if (fotos.length < 2) { lb.querySelector('.pv').hidden = true; lb.querySelector('.nx').hidden = true; }
    lb.addEventListener('click', function (e) { if (e.target === lb) tanca(); });
    d.addEventListener('keydown', function (e) { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') tanca(); if (e.key === 'ArrowLeft') mostra(k - 1); if (e.key === 'ArrowRight') mostra(k + 1); });
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) mostra(k + (dx < 0 ? 1 : -1)); x0 = null; });
  }

  // Aparicions suaus
  var rv = d.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  d.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
