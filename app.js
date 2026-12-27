'use strict';
{
  // El botón de idioma recuerda la elección para la próxima visita.
  const T = document.documentElement.lang === 'en'
    ? { ok: 'The number matches. The invoice can go ahead.', uno: 'One digit is wrong.', reves: 'Two digits are swapped.', dos: 'Two digits are wrong.', varios: 'Several digits are wrong.',
        digito: 'Digit', falla: ', does not match', bien: 'Correct', mal: 'Mismatch', dañar: 'Break it again', corregir: 'Fix it', ampliar: 'Enlarge: ' }
    : { ok: 'El número coincide. La factura puede seguir.', uno: 'Tiene un dígito cambiado.', reves: 'Tiene dos dígitos al revés.', dos: 'Tiene dos dígitos cambiados.', varios: 'Tiene varios dígitos distintos.',
        digito: 'Dígito', falla: ', no coincide', bien: 'Correcta', mal: 'Con diferencias', dañar: 'Dañar otra vez', corregir: 'Corregir', ampliar: 'Ampliar: ' };
  const idioma = document.querySelector('.idioma');
  idioma.onclick = () => { try { localStorage.setItem('idioma', idioma.lang); } catch {} };

  // Portada: el titular llega con dos letras al revés y se corrige.
  const par = document.getElementById('par'), quieto = matchMedia('(prefers-reduced-motion:reduce)');
  let espera;
  function dañar() {
    clearTimeout(espera);
    par.getAnimations({ subtree: true }).forEach(a => a.cancel());
    // El trazo es la marca que usan los correctores de textos para «invertir estas letras».
    par.innerHTML = '<i>u</i><i>t</i><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path pathLength="1" stroke-dasharray="1" d="M-3 62C-9 14 50 -4 61 20C68 38 55 74 62 92C70 112 109 104 103 44"/></svg>';
    par.className = '';
    par.querySelector('path').animate({ strokeDashoffset: [1, 0], opacity: [0, 1, 1] }, { duration: quieto.matches ? 0 : 650, delay: 700, fill: 'backwards', easing: 'ease-in-out' });
    espera = setTimeout(corregir, 2700);
  }
  async function corregir() {
    const [u, t, marca] = par.children, cruzar = (e, x, y) => e.animate(
      { transform: ['none', `translate(${x / 2}px,${y}em)`, `translate(${x}px)`] }, { duration: quieto.matches ? 0 : 700, easing: 'ease-in-out' }).finished;
    try { await Promise.all([cruzar(u, t.offsetWidth, -.32), cruzar(t, -u.offsetWidth, .32)]); } catch { return; }
    t.after(u);
    marca.remove();
    par.className = 'arreglado';
  }
  document.getElementById('repetir').onclick = dañar;
  dañar();

  // Verificador de muestra: compara dos números de autorización y explica en palabras qué falla.
  const correcto = '300100474';
  let escrito = [...'300100447'];
  const $ = id => document.getElementById(id);

  $('correcto').append(...[...correcto].map(d => Object.assign(document.createElement('span'), { textContent: d })));
  const botones = escrito.map((_, i) => {
    const b = Object.assign(document.createElement('button'), { type: 'button' });
    b.onclick = () => { escrito[i] = String((+escrito[i] + 1) % 10); pintar(); };
    return b;
  });
  $('escrito').append(...botones);

  function explicar() {
    const mal = escrito.map((d, i) => (d === correcto[i] ? -1 : i)).filter(i => i >= 0);
    if (!mal.length) return T.ok;
    if (mal.length === 1) return T.uno;
    const [a, b] = mal;
    if (mal.length === 2 && b === a + 1 && escrito[a] === correcto[b] && escrito[b] === correcto[a]) return T.reves;
    return mal.length === 2 ? T.dos : T.varios;
  }

  function pintar() {
    const bien = escrito.join('') === correcto;
    botones.forEach((b, i) => {
      const falla = escrito[i] !== correcto[i];
      b.textContent = escrito[i];
      b.classList.toggle('falla', falla);
      b.setAttribute('aria-label', `${T.digito} ${i + 1}: ${escrito[i]}${falla ? T.falla : ''}`);
    });
    $('sello').textContent = bien ? T.bien : T.mal;
    $('sello').className = 'sello ' + (bien ? 'bien' : 'mal');
    $('veredicto').textContent = explicar();
    $('veredicto').className = 'veredicto ' + (bien ? 'bien' : 'mal');
    $('corregir').textContent = bien ? T.dañar : T.corregir;
  }
  $('corregir').onclick = () => { escrito = [...(escrito.join('') === correcto ? '300100447' : correcto)]; pintar(); };
  pintar();

  // Capturas ampliables.
  const visor = $('visor'), grande = visor.querySelector('img');
  for (const b of document.querySelectorAll('.ampliar')) {
    const img = b.querySelector('img');
    b.setAttribute('aria-label', T.ampliar + img.alt);
    b.onclick = () => { grande.src = img.src; grande.alt = img.alt; visor.showModal(); };
  }
  $('cerrar').onclick = () => visor.close();
  visor.onclick = e => { if (e.target === visor) visor.close(); };
}
