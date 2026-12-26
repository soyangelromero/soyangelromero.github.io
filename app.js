'use strict';
{
  // Portada: compara dos números de autorización y explica en palabras qué falla.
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
    if (!mal.length) return 'El número coincide. La factura puede seguir.';
    if (mal.length === 1) return 'Tiene un dígito cambiado.';
    const [a, b] = mal;
    if (mal.length === 2 && b === a + 1 && escrito[a] === correcto[b] && escrito[b] === correcto[a]) return 'Tiene dos dígitos al revés.';
    return mal.length === 2 ? 'Tiene dos dígitos cambiados.' : 'Tiene varios dígitos distintos.';
  }

  function pintar() {
    const bien = escrito.join('') === correcto;
    botones.forEach((b, i) => {
      const falla = escrito[i] !== correcto[i];
      b.textContent = escrito[i];
      b.classList.toggle('falla', falla);
      b.setAttribute('aria-label', `Dígito ${i + 1}: ${escrito[i]}${falla ? ', no coincide' : ''}`);
    });
    $('sello').textContent = bien ? 'Correcta' : 'Con diferencias';
    $('sello').className = 'sello ' + (bien ? 'bien' : 'mal');
    $('veredicto').textContent = explicar();
    $('veredicto').className = 'veredicto ' + (bien ? 'bien' : 'mal');
    $('corregir').textContent = bien ? 'Dañar otra vez' : 'Corregir';
  }
  $('corregir').onclick = () => { escrito = [...(escrito.join('') === correcto ? '300100447' : correcto)]; pintar(); };
  pintar();

  // Capturas ampliables.
  const visor = $('visor'), grande = visor.querySelector('img');
  for (const b of document.querySelectorAll('.ampliar')) {
    const img = b.querySelector('img');
    b.setAttribute('aria-label', 'Ampliar: ' + img.alt);
    b.onclick = () => { grande.src = img.src; grande.alt = img.alt; visor.showModal(); };
  }
  $('cerrar').onclick = () => visor.close();
  visor.onclick = e => { if (e.target === visor) visor.close(); };
}
