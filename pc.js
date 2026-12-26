/* Cinta Digital en la computadora: dibuja el terreno en la hoja (planta con cotas, perfil y rótulo), une la tabla con el
   dibujo y permite soltar archivos. Usa S, RING, area y abrirTerreno de index.html. En el celular no hace nada. */
(() => {
  const ANCHA = matchMedia('(min-width:1000px)'), el = (id) => document.getElementById(id);
  const n1 = (n, d = 1) => n == null || isNaN(n) ? '—' : n.toLocaleString('es-AR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TINTA = '#26241f', SUAVE = '#6b665a', AMARILLO = '#f5b301', FUENTE = 'font-family="system-ui,Segoe UI,Roboto,sans-serif"';
  let sel = -1;

  function planta() {
    const caja = el('pcPlano'), W = caja.clientWidth, H = caja.clientHeight; if (W < 50 || H < 50) return;
    const o = S.corners[0], k = Math.cos(rad(o.lat)), xy = (q) => [rad(q.lon - o.lon) * R * k, rad(q.lat - o.lat) * R];
    const E = S.corners.map(xy), todos = RING().map(xy), n = E.length;
    const xs = todos.map((p) => p[0]), ys = todos.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const mg = 78, e = Math.min((W - 2 * mg) / Math.max(x1 - x0, 1), (H - 2 * mg) / Math.max(y1 - y0, 1), 60);
    const X = (p) => W / 2 + (p[0] - (x0 + x1) / 2) * e, Y = (p) => H / 2 - (p[1] - (y0 + y1) / 2) * e;
    const paso = [1, 5, 10, 50, 100, 500, 1000].find((m) => m * e >= 14) || 5000; // cuadrícula: metros redondos
    let g = '', fina = '', gruesa = ''; const ox = X([0, 0]), oy = Y([0, 0]);
    for (let i = Math.ceil(-ox / (paso * e)); ox + i * paso * e < W; i++) { const x = (ox + i * paso * e).toFixed(1); if (i % 5) fina += `M${x} 0V${H}`; else gruesa += `M${x} 0V${H}`; }
    for (let i = Math.ceil(-oy / (paso * e)); oy + i * paso * e < H; i++) { const y = (oy + i * paso * e).toFixed(1); if (i % 5) fina += `M0 ${y}H${W}`; else gruesa += `M0 ${y}H${W}`; }
    g += `<path d="${fina}" stroke="#e9e3d3"/><path d="${gruesa}" stroke="#dbd3be"/>`;
    // sentido de giro, para poner las cotas siempre del lado de afuera
    let giro = 0; todos.forEach((p, i) => { const q = todos[(i + 1) % todos.length]; giro += p[0] * q[1] - q[0] * p[1]; }); giro = giro >= 0 ? 1 : -1;
    if (n > 2) g += `<polygon points="${todos.map((p) => X(p) + ',' + Y(p)).join(' ')}" fill="${AMARILLO}" fill-opacity=".16"/>`;
    S.sides.forEach((s, i) => {
      const a = E[i], b = E[(i + 1) % n]; if (!a || !b || a === b) return;
      const med = (s.pts || []).filter((p) => p.m && p.la != null).map((p) => xy({ lat: p.la, lon: p.lo })), L = [a, ...med, b], act = i === sel;
      const dx = X(b) - X(a), dy = Y(b) - Y(a), l = Math.hypot(dx, dy) || 1, nx = -dy / l * giro, ny = dx / l * giro, D = 34;
      let ang = Math.atan2(dy, dx) * 180 / Math.PI; if (ang > 90 || ang <= -90) ang += 180;
      const ax = X(a) + nx * D, ay = Y(a) + ny * D, bx = X(b) + nx * D, by = Y(b) + ny * D, mx = (ax + bx) / 2, my = (ay + by) / 2;
      const txt = n1(s.gps) + ' m', an = txt.length * 8 + 12, col = act ? '#8a5a00' : SUAVE;
      g += `<g class="lado" data-l="${i}"><path d="M${L.map((p) => X(p) + ' ' + Y(p)).join('L')}" fill="none" stroke="transparent" stroke-width="26"/>
        <path d="M${L.map((p) => X(p) + ' ' + Y(p)).join('L')}" fill="none" stroke="${act ? '#d99a00' : TINTA}" stroke-width="${act ? 6 : 2.5}" stroke-linejoin="round"/>
        <path d="M${X(a) + nx * 10} ${Y(a) + ny * 10}L${ax + nx * 5} ${ay + ny * 5}M${X(b) + nx * 10} ${Y(b) + ny * 10}L${bx + nx * 5} ${by + ny * 5}M${ax} ${ay}L${bx} ${by}" stroke="${col}" stroke-width="1"/>
        <g transform="translate(${mx} ${my}) rotate(${ang})"><rect x="${-an / 2}" y="-11" width="${an}" height="22" fill="#f6f3ea"/><text text-anchor="middle" y="5" font-size="15" font-weight="700" fill="${act ? '#8a5a00' : TINTA}" ${FUENTE}>${txt}</text></g></g>`;
    });
    if (n > 2 && !S.closed) g += `<path d="M${X(E[n - 1])} ${Y(E[n - 1])}L${X(E[0])} ${Y(E[0])}" stroke="${SUAVE}" stroke-dasharray="6 6" fill="none"/>`;
    S.sides.forEach((s) => (s.pts || []).forEach((p) => { if (!p.m || p.la == null) return; const q = xy({ lat: p.la, lon: p.lo }); g += `<circle cx="${X(q)}" cy="${Y(q)}" r="5" fill="#1f8a5b" stroke="#f6f3ea" stroke-width="2"><title>Punto intermedio: ${sg(p.dAlt)} m</title></circle>`; }));
    E.forEach((p, i) => { g += `<circle cx="${X(p)}" cy="${Y(p)}" r="12" fill="${TINTA}"/><text x="${X(p)}" y="${Y(p) + 4.5}" text-anchor="middle" font-size="13" font-weight="700" fill="#f6f3ea" ${FUENTE}>${i + 1}</text>`; });
    g += `<path d="M${W - 34} 22l-9 26 9-6 9 6z" fill="${TINTA}"/><text x="${W - 34}" y="66" text-anchor="middle" font-size="13" font-weight="700" fill="${TINTA}" ${FUENTE}>N</text>`;
    // escala: un tramo de cinta métrica
    const m = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find((v) => v * e >= 110) || 2000, w = m * e, ty = H - 44; let ticks = '';
    for (let i = 1; i < 10; i++) ticks += `M${24 + w * i / 10} ${ty}v${i === 5 ? 13 : 8}`;
    g += `<rect x="24" y="${ty}" width="${w}" height="24" rx="2" fill="${AMARILLO}"/><path d="${ticks}" stroke="${TINTA}" stroke-width="1.3"/><rect x="${24 + w}" y="${ty - 3}" width="5" height="30" rx="1" fill="${TINTA}"/><text x="${24 + w + 13}" y="${ty + 17}" font-size="13" font-weight="700" fill="${TINTA}" ${FUENTE}>${m} m</text>`;
    caja.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Planta del terreno con sus medidas">${g}</svg>`;
  }

  function perfil() {
    const caja = el('pcPerfil'), P = [], marcas = []; let ac = 0;
    S.corners.forEach((c, i) => {
      P.push({ d: ac, h: c.alt }); const s = S.sides[i]; marcas.push({ d: ac, t: i + 1 }); if (!s) return;
      (s.pts || []).forEach((q) => { if (q.a != null && q.d != null) P.push({ d: ac + Math.min(q.d * (s.pm ? s.gps / s.pm : 1), s.gps), h: q.a }); }); ac += s.gps;
    });
    if (S.closed) { P.push({ d: ac, h: S.corners[0].alt }); marcas.push({ d: ac, t: 1 }); }
    const V = P.filter((p) => p.h != null); caja.hidden = V.length < 2 || !ac; if (caja.hidden) return;
    const W = caja.clientWidth, H = caja.clientHeight, a = Math.min(...V.map((p) => p.h)), b = Math.max(...V.map((p) => p.h)), iz = 78, de = 24, ar = 30, ab = 24;
    const X = (d) => iz + d / ac * (W - iz - de), Y = (h) => b - a < .05 ? (ar + H - ab) / 2 : ar + (b - h) / (b - a) * (H - ar - ab), linea = V.map((p) => X(p.d).toFixed(1) + ' ' + Y(p.h).toFixed(1)).join('L');
    let g = `<text x="18" y="19" font-size="13" font-weight="700" fill="${TINTA}" ${FUENTE}>Perfil del recorrido (altura del GPS, orientativa)</text>`;
    if (sel >= 0 && marcas[sel + 1]) g += `<rect x="${X(marcas[sel].d)}" y="${ar - 4}" width="${X(marcas[sel + 1].d) - X(marcas[sel].d)}" height="${H - ar - ab + 8}" fill="${AMARILLO}" fill-opacity=".35"/>`;
    marcas.forEach((m) => { g += `<path d="M${X(m.d)} ${ar - 4}V${H - ab + 4}" stroke="#cfc8b6"/><text x="${X(m.d)}" y="${H - 6}" text-anchor="middle" font-size="12" fill="${SUAVE}" ${FUENTE}>${m.t}</text>`; });
    g += `<path d="M${linea}L${X(V[V.length - 1].d)} ${H - ab}L${X(V[0].d)} ${H - ab}Z" fill="${TINTA}" fill-opacity=".08"/><path d="M${linea}" fill="none" stroke="${TINTA}" stroke-width="2"/>`;
    g += `<text x="${iz - 12}" y="${ar + 5}" text-anchor="end" font-size="12" fill="${SUAVE}" ${FUENTE}>${n1(b)} m</text>` + (b - a < .05 ? '' : `<text x="${iz - 12}" y="${H - ab + 3}" text-anchor="end" font-size="12" fill="${SUAVE}" ${FUENTE}>${n1(a)} m</text>`);
    caja.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Perfil de alturas">${g}</svg>`;
  }

  function rotulo() {
    const al = S.corners.map((c) => c.alt).filter((x) => x != null), ar = area(), per = S.sides.reduce((s, x) => s + x.gps, 0), pas = S.sides.reduce((s, x) => s + x.pm, 0);
    const D = [['Terreno', esc(S.nombre || 'Sin nombre'), 'nom'], ['Superficie', ar ? n1(ar, 0) + ' m²' : '—'], ['Hectáreas', ar ? n1(ar / 1e4, 2) : '—'], ['Perímetro GPS', n1(per) + ' m'], ['Por pasos', n1(pas) + ' m'], ['Desnivel', al.length > 1 ? n1(Math.max(...al) - Math.min(...al)) + ' m' : '—']];
    el('pcRotulo').innerHTML = D.map(([a, b, c]) => `<div${c ? ` class="${c}"` : ''}><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  }

  function pintar() {
    if (!ANCHA.matches) return;
    const hay = S.corners.length > 0; document.body.classList.toggle('sin', !hay); el('pcVacio').hidden = hay; el('lados').hidden = !hay;
    if (sel >= S.sides.length) sel = -1;
    el('pcRotulo').hidden = !hay; if (!hay) { el('pcPlano').innerHTML = ''; el('pcPerfil').hidden = true; return; }
    rotulo(); perfil(); planta(); marcarFila();
    // la tabla usa punto decimal; al lado del plano van con coma, como las cotas
    const w = document.createTreeWalker(el('tb'), NodeFilter.SHOW_TEXT); while (w.nextNode()) w.currentNode.data = w.currentNode.data.replace(/(\d)\.(\d)/g, '$1,$2');
  }
  function marcarFila() { document.querySelectorAll('#tb tr[data-l]').forEach((t) => t.classList.toggle('sel', +t.dataset.l === sel)); }
  function elegir(i) { if (i === sel || !ANCHA.matches) return; sel = i; perfil(); planta(); marcarFila(); }
  const lado = (e) => { const t = e.target.closest && e.target.closest('[data-l]'); return t ? +t.dataset.l : -1; };
  ['mesa', 'tb'].forEach((id) => { el(id).addEventListener('mouseover', (e) => { if (S.corners.length) elegir(lado(e)); }); el(id).addEventListener('mouseleave', () => { if (S.corners.length) elegir(-1); }); });

  window.pintarPC = pintar;
  new ResizeObserver(pintar).observe(el('mesa')); ANCHA.addEventListener('change', pintar);

  // Botones de la barra y de la hoja vacía: usan los mismos botones de siempre
  document.querySelectorAll('[data-toca]').forEach((b) => b.onclick = () => el(b.dataset.toca).click());
  el('pcEjemplo').onclick = () => {
    const o = { lat: -32.95, lon: -68.8 }, m = 111195, kx = Math.cos(rad(o.lat)), P = [[0, 0], [62, 6], [70, 48], [38, 66], [-4, 52]], h = [742, 743.2, 745.1, 744.4, 742.8];
    const ll = (x, y) => ({ lat: o.lat + y / m, lon: o.lon + x / m / kx });
    const corners = P.map((p, i) => ({ ...ll(...p), alt: h[i] }));
    const sides = P.map((p, i) => {
      const q = P[(i + 1) % 5], dh = h[(i + 1) % 5] - h[i], g = Math.hypot(q[0] - p[0], q[1] - p[1]), steps = Math.round(g / .7 * 1.03), pts = [];
      for (let d = 5; d < g - 3; d += 5) { const t = d / g, c = ll(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t), z = dh * t - (i === 1 ? 1.1 * Math.sin(Math.PI * t) : 0); pts.push({ la: c.lat, lo: c.lon, a: h[i] + z, d, g: d, dAlt: +z.toFixed(1), m: i === 1 && d === 20 }); }
      return { gps: g, steps, pm: steps * .7, dAlt: dh, pts };
    });
    S = { corners, sides, stepLen: S.stepLen, sens: S.sens, closed: true, nombre: 'Ejemplo (datos simulados)', ejemplo: true }; save(); render();
  };
  // Soltar un archivo en cualquier parte de la página
  addEventListener('dragover', (e) => { if (!ANCHA.matches) return; e.preventDefault(); document.body.classList.add('suelta'); });
  addEventListener('dragleave', (e) => { if (!e.relatedTarget) document.body.classList.remove('suelta'); });
  addEventListener('drop', (e) => { if (!ANCHA.matches) return; e.preventDefault(); document.body.classList.remove('suelta'); const f = e.dataTransfer.files[0]; if (f) abrirTerreno(f); });
  pintar();
})();
