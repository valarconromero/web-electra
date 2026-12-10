/* Electra Castillejense · Borrador de rediseño (no oficial) */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.remove('sin-js');
  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Menú móvil y submenú ---------- */
  var botonMenu = document.querySelector('.menu-boton');
  var nav = document.getElementById('menu-principal');
  if (botonMenu && nav) {
    botonMenu.addEventListener('click', function () {
      var abierto = botonMenu.getAttribute('aria-expanded') === 'true';
      botonMenu.setAttribute('aria-expanded', String(!abierto));
      nav.classList.toggle('abierto', !abierto);
    });
  }

  var subBotones = document.querySelectorAll('.sub-boton');
  function cerrarSubmenus(excepto) {
    subBotones.forEach(function (b) { if (b !== excepto) b.setAttribute('aria-expanded', 'false'); });
  }
  subBotones.forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var abierto = b.getAttribute('aria-expanded') === 'true';
      cerrarSubmenus(b);
      b.setAttribute('aria-expanded', String(!abierto));
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.con-sub')) cerrarSubmenus();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var abierto = document.querySelector('.sub-boton[aria-expanded="true"]');
    if (abierto) { abierto.setAttribute('aria-expanded', 'false'); abierto.focus(); return; }
    if (botonMenu && botonMenu.getAttribute('aria-expanded') === 'true') {
      botonMenu.setAttribute('aria-expanded', 'false');
      nav.classList.remove('abierto');
      botonMenu.focus();
    }
  });
  document.querySelectorAll('.con-sub').forEach(function (li) {
    li.addEventListener('focusout', function (e) {
      if (!li.contains(e.relatedTarget)) li.querySelector('.sub-boton').setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- Sombra de cabecera ---------- */
  var cabecera = document.querySelector('.cabecera');
  function sombra() { if (cabecera) cabecera.classList.toggle('con-sombra', window.scrollY > 10); }
  window.addEventListener('scroll', sombra, { passive: true });
  sombra();

  /* ---------- Contadores ---------- */
  function formatear(valor, decimales) {
    return valor.toFixed(decimales);            // se mantiene el punto decimal del texto original ("9.5")
  }
  function contar(el) {
    var fin = parseFloat(el.getAttribute('data-contar'));
    var dec = parseInt(el.getAttribute('data-decimales') || '0', 10);
    if (reducido) { el.textContent = formatear(fin, dec); return; }
    var dur = 2000, inicio = null;
    function paso(t) {
      if (!inicio) inicio = t;
      var p = Math.min((t - inicio) / dur, 1);
      var e = 1 - Math.pow(1 - p, 4);
      el.textContent = formatear(fin * e, dec);
      if (p < 1) requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  }
  var contadores = document.querySelectorAll('[data-contar]');
  if (!reducido) contadores.forEach(function (el) {
    el.textContent = formatear(0, parseInt(el.getAttribute('data-decimales') || '0', 10));
  });

  /* ---------- Revelado al hacer scroll ---------- */
  window.electraObservar = function (raiz) {
    var elementos = (raiz || document).querySelectorAll('.revelar, .revelar-foto, .cifra, .hito, [data-contar]');
    if (!('IntersectionObserver' in window) || reducido) {
      elementos.forEach(function (el) { el.classList.add('visible'); if (el.hasAttribute('data-contar')) contar(el); });
      return;
    }
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('visible');
        if (en.target.hasAttribute('data-contar')) contar(en.target);
        obs.unobserve(en.target);
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -40px 0px' });
    elementos.forEach(function (el) { obs.observe(el); });
  };
  window.electraObservar();

  /* ---------- Parallax suave en fotos de fondo ---------- */
  var paralajes = document.querySelectorAll('[data-parallax]');
  if (paralajes.length && !reducido) {
    var pendiente = false;
    function mover() {
      paralajes.forEach(function (img) {
        var caja = img.parentElement.getBoundingClientRect();
        if (caja.bottom < 0 || caja.top > window.innerHeight) return;
        var rel = (caja.top + caja.height / 2 - window.innerHeight / 2) / window.innerHeight;
        img.style.transform = 'translate3d(0,' + (rel * -60).toFixed(1) + 'px,0)';
      });
      pendiente = false;
    }
    window.addEventListener('scroll', function () {
      if (!pendiente) { pendiente = true; requestAnimationFrame(mover); }
    }, { passive: true });
    mover();
  }

  /* ---------- Línea de tiempo (Historia) ---------- */
  var lineas = document.querySelectorAll('.linea-tiempo');
  if (lineas.length) {
    function progreso() {
      lineas.forEach(function (l) {
        var barra = l.querySelector('.progreso');
        var c = l.getBoundingClientRect();
        var h = Math.max(0, Math.min(c.height, window.innerHeight * 0.65 - c.top));
        barra.style.height = h + 'px';
      });
    }
    window.addEventListener('scroll', progreso, { passive: true });
    progreso();
  }

  /* ---------- Carrusel de la portada ---------- */
  var portada = document.querySelector('.portada');
  if (portada) {
    var fotos = portada.querySelectorAll('.portada__fotos img');
    var puntos = portada.querySelectorAll('.portada__puntos button[data-foto]');
    var pausa = portada.querySelector('.portada__pausa');
    var actual = 0, temporizador = null, parado = reducido;

    function mostrar(i) {
      fotos[actual].classList.remove('activa');
      puntos[actual] && puntos[actual].setAttribute('aria-current', 'false');
      actual = (i + fotos.length) % fotos.length;
      fotos[actual].classList.add('activa');
      puntos[actual] && puntos[actual].setAttribute('aria-current', 'true');
    }
    function arrancar() {
      clearInterval(temporizador);
      if (!parado) temporizador = setInterval(function () { mostrar(actual + 1); }, 7000);
    }
    puntos.forEach(function (p, i) {
      p.addEventListener('click', function () { mostrar(i); arrancar(); });
    });
    if (pausa) {
      function etiquetaPausa() {
        pausa.setAttribute('aria-pressed', String(parado));
        pausa.setAttribute('aria-label', parado ? 'Reanudar el pase de fotos' : 'Pausar el pase de fotos');
        pausa.textContent = parado ? '▶' : '❚❚';
      }
      pausa.addEventListener('click', function () { parado = !parado; etiquetaPausa(); arrancar(); });
      etiquetaPausa();
    }
    arrancar();
  }

  /* ---------- Formularios: solo maquetados ---------- */
  document.querySelectorAll('form[data-maqueta]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var aviso = f.querySelector('.aviso-form');
      if (aviso) { aviso.hidden = false; aviso.focus(); }
    });
  });

  /* ---------- Enlaces y botones desactivados en el borrador ---------- */
  document.querySelectorAll('[aria-disabled="true"]').forEach(function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); });
  });
})();
