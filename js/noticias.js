/* Noticias leídas desde noticias.json (simula contenido editable) */
(function () {
  'use strict';

  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var LOGO_BLANCO = 'assets/img/logo/Electra-Castillejense-Simple-Blanco-272x74.png';

  function fecha(iso) {
    var d = new Date(iso);
    return d.getDate() + ' ' + MESES[d.getMonth()] + ', ' + d.getFullYear();   // formato de la web original
  }
  function texto(html) {
    var t = document.createElement('div');
    t.innerHTML = html;
    return (t.textContent || '').replace(/\s+/g, ' ').trim();
  }
  function extracto(n) {
    var t = texto(n.contenido);
    return t.length > 220 ? t.slice(0, 220).replace(/\s+\S*$/, '') + ' [...]' : t;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function imagen(n) {
    if (n.imagen) return '<div class="tarjeta__imagen"><img src="' + esc(n.imagen) + '" alt="" loading="lazy" width="820" height="250"></div>';
    return '<div class="tarjeta__imagen tarjeta__imagen--vacia"><img src="' + LOGO_BLANCO + '" alt="" loading="lazy" width="272" height="74"></div>';
  }
  function tarjeta(n, i) {
    return '<article class="tarjeta revelar" data-retardo="' + (i % 3 + 1) + '">' + imagen(n) +
      '<div class="tarjeta__cuerpo"><time datetime="' + esc(n.fecha) + '">' + fecha(n.fecha) + '</time>' +
      '<h3><a href="noticias.html#' + encodeURIComponent(n.slug) + '">' + esc(n.titulo) + '</a></h3>' +
      '<p>' + esc(extracto(n)) + '</p></div></article>';
  }

  function cargar() {
    return fetch('noticias.json', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (lista) {
      return lista.sort(function (a, b) { return b.fecha < a.fecha ? -1 : 1; });
    });
  }
  function error(cont) {
    cont.innerHTML = '<p>No se han podido cargar las noticias. Abre la web desde un servidor (por ejemplo GitHub Pages), no como archivo local.</p>';
  }

  /* ---------- Portada: últimas noticias ---------- */
  var portada = document.querySelector('[data-noticias-portada]');
  if (portada) {
    var max = parseInt(portada.getAttribute('data-noticias-portada'), 10) || 9;
    cargar().then(function (lista) {
      portada.innerHTML = lista.slice(0, max).map(tarjeta).join('');
      window.electraObservar && window.electraObservar(portada);
    }).catch(function () { error(portada); });
  }

  /* ---------- Página de noticias: listado, filtro y detalle ---------- */
  var listado = document.querySelector('[data-noticias-listado]');
  if (!listado) return;
  var vistaLista = document.getElementById('vista-lista');
  var vistaDetalle = document.getElementById('vista-detalle');
  var buscador = document.getElementById('buscar');
  var anio = document.getElementById('anio');
  var resultados = document.getElementById('resultados');
  var titulo = document.querySelector('.pagina-cabecera h1');
  var tituloBase = titulo ? titulo.textContent : '';
  var todas = [];

  function pintarLista() {
    var q = (buscador.value || '').toLowerCase().trim();
    var a = anio.value;
    var filtradas = todas.filter(function (n) {
      if (a && n.fecha.slice(0, 4) !== a) return false;
      if (!q) return true;
      return (n.titulo + ' ' + texto(n.contenido)).toLowerCase().indexOf(q) !== -1;
    });
    resultados.textContent = filtradas.length + (filtradas.length === 1 ? ' noticia' : ' noticias');
    listado.innerHTML = filtradas.map(tarjeta).join('');
    window.electraObservar && window.electraObservar(listado);
  }

  function pintarDetalle(slug) {
    var n = todas.filter(function (x) { return x.slug === slug; })[0];
    if (!n) { mostrarLista(); return; }
    vistaLista.hidden = true;
    vistaDetalle.hidden = false;
    vistaDetalle.innerHTML =
      '<article class="articulo">' +
      '<a class="volver" href="noticias.html">← Noticias</a>' +
      '<time datetime="' + esc(n.fecha) + '" class="etiqueta">' + fecha(n.fecha) + '</time>' +
      '<h2 class="titulo-grande" tabindex="-1">' + esc(n.titulo) + '</h2>' +
      (n.imagen ? '<div class="articulo__imagen"><img src="' + esc(n.imagen) + '" alt="" width="820" height="250"></div>' : '') +
      '<div class="articulo__cuerpo">' + n.contenido + '</div>' +   // contenido saneado al generar noticias.json
      '</article>';
    vistaDetalle.querySelectorAll('.articulo__cuerpo img').forEach(function (img) {
      if (!img.getAttribute('alt')) img.setAttribute('alt', n.titulo);
    });
    document.title = n.titulo + ' · Noticias · Electra Castillejense (borrador)';
    if (titulo) titulo.textContent = tituloBase;
    var h = vistaDetalle.querySelector('h2');
    h.focus({ preventScroll: true });
    vistaDetalle.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function mostrarLista() {
    vistaDetalle.hidden = true;
    vistaDetalle.innerHTML = '';
    vistaLista.hidden = false;
    document.title = 'Noticias · Electra Castillejense (borrador)';
  }

  function ruta() {
    var slug = decodeURIComponent(location.hash.slice(1));
    if (slug) pintarDetalle(slug); else mostrarLista();
  }

  cargar().then(function (lista) {
    todas = lista;
    var anios = [];
    lista.forEach(function (n) { var y = n.fecha.slice(0, 4); if (anios.indexOf(y) === -1) anios.push(y); });
    anio.innerHTML = '<option value="">Todos</option>' + anios.map(function (y) { return '<option>' + y + '</option>'; }).join('');
    buscador.addEventListener('input', pintarLista);
    anio.addEventListener('change', pintarLista);
    pintarLista();
    window.addEventListener('hashchange', ruta);
    ruta();
  }).catch(function () { error(listado); });
})();
