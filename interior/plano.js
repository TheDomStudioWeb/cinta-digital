/* Cinta Interior · cálculo del plano trazado (sin cámara: se puede probar aparte).
   Coordenadas en metros, vista de arriba: x a la derecha, z hacia abajo. */

const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// Re-muestrea un trazo a puntos cada `paso` metros siguiendo el recorrido
export function remuestrear(pts, paso = 0.05) {
  if (pts.length < 2) return pts.slice();
  const out = [pts[0].slice()]; let resto = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], L = d(a, b); if (!L) continue;
    let t = paso - resto;
    while (t <= L) { out.push([a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L]); t += paso; }
    resto = L - (t - paso);
  }
  const ult = pts[pts.length - 1]; if (d(out[out.length - 1], ult) > paso * 0.3) out.push(ult.slice());
  return out;
}

// Promedio móvil: saca el temblor de la mano sin mover los extremos
export function suavizar(pts, w = 3, cerrado = false) {
  const n = pts.length; if (n < 3) return pts.slice();
  return pts.map((p, i) => {
    if (!cerrado && (i < w || i > n - 1 - w)) { const k = Math.min(i, n - 1 - i); if (k === 0) return p.slice(); w = Math.min(w, k); }
    let x = 0, z = 0, c = 0;
    for (let j = -w; j <= w; j++) { let k = i + j; if (cerrado) k = (k + n) % n; else if (k < 0 || k >= n) continue; x += pts[k][0]; z += pts[k][1]; c++; }
    return [x / c, z / c];
  });
}

// Ramer–Douglas–Peucker: deja solo los vértices que importan
export function rdp(pts, eps) {
  if (pts.length < 3) return pts.map((_, i) => i);
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const pila = [[0, pts.length - 1]];
  while (pila.length) {
    const [i, j] = pila.pop(), a = pts[i], b = pts[j], L = d(a, b) || 1e-9; let mx = 0, k = -1;
    for (let m = i + 1; m < j; m++) { const p = pts[m], dist = Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / L; if (dist > mx) { mx = dist; k = m; } }
    if (mx > eps && k > 0) { keep[k] = 1; pila.push([i, k], [k, j]); }
  }
  const idx = []; keep.forEach((v, i) => v && idx.push(i)); return idx;
}

// Círculo que mejor pasa por los puntos (método de Kåsa) y su error medio
export function circulo(pts) {
  const n = pts.length; let sx = 0, sz = 0; pts.forEach((p) => { sx += p[0]; sz += p[1]; }); const mx = sx / n, mz = sz / n;
  let Suu = 0, Svv = 0, Suv = 0, Suuu = 0, Svvv = 0, Suvv = 0, Svuu = 0;
  pts.forEach((p) => { const u = p[0] - mx, v = p[1] - mz; Suu += u * u; Svv += v * v; Suv += u * v; Suuu += u * u * u; Svvv += v * v * v; Suvv += u * v * v; Svuu += v * u * u; });
  const det = Suu * Svv - Suv * Suv; if (Math.abs(det) < 1e-12) return null;
  const A = (Suuu + Suvv) / 2, B = (Svvv + Svuu) / 2, uc = (A * Svv - B * Suv) / det, vc = (B * Suu - A * Suv) / det;
  const c = [uc + mx, vc + mz], r = Math.sqrt(uc * uc + vc * vc + (Suu + Svv) / n);
  const rms = Math.sqrt(pts.reduce((t, p) => t + (d(p, c) - r) ** 2, 0) / n);
  return { c, r, rms };
}

// Cierre: reparte el error entre el final y el comienzo a lo largo del recorrido (como al cerrar una poligonal)
export function cerrar(pts) {
  const n = pts.length; if (n < 3) return pts.slice();
  const gap = [pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]];
  const acum = [0]; for (let i = 1; i < n; i++) acum.push(acum[i - 1] + d(pts[i - 1], pts[i]));
  const T = acum[n - 1] || 1;
  return pts.slice(0, n - 1).map((p, i) => [p[0] + gap[0] * acum[i] / T, p[1] + gap[1] * acum[i] / T]);
}

export function area(pol) { let s = 0; for (let i = 0; i < pol.length; i++) { const a = pol[i], b = pol[(i + 1) % pol.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; }

// Recta que mejor pasa por los puntos (componente principal): punto medio y dirección
function recta(P) {
  const n = P.length; let mx = 0, mz = 0; P.forEach((q) => { mx += q[0]; mz += q[1]; }); mx /= n; mz /= n;
  let xx = 0, zz = 0, xz = 0; P.forEach((q) => { const u = q[0] - mx, v = q[1] - mz; xx += u * u; zz += v * v; xz += u * v; });
  const th = 0.5 * Math.atan2(2 * xz, xx - zz); return { m: [mx, mz], u: [Math.cos(th), Math.sin(th)] };
}
const proy = (L, q) => { const t = (q[0] - L.m[0]) * L.u[0] + (q[1] - L.m[1]) * L.u[1]; return [L.m[0] + L.u[0] * t, L.m[1] + L.u[1] * t]; };
function cruce(A, B) { // intersección de dos rectas (null si son casi paralelas)
  const den = A.u[0] * B.u[1] - A.u[1] * B.u[0]; if (Math.abs(den) < 0.2) return null;
  const t = ((B.m[0] - A.m[0]) * B.u[1] - (B.m[1] - A.m[1]) * B.u[0]) / den; return [A.m[0] + A.u[0] * t, A.m[1] + A.u[1] * t];
}

/* Arma el plano: une los tramos, suaviza, cierra si corresponde y lo divide en rectas y curvas.
   1) Esquinas: giro de más de 15° en unos 25 cm.  2) Entre esquinas: «ajustar y partir» en rectas y arcos (con radio).  3) Las rectas se ajustan y se cortan entre sí para que su largo llegue justo a la esquina.
   tramos: [[[x,z],…],…] en el orden en que se trazaron. Devuelve { contorno, cerrado, piezas, perimetro, area, error_cierre } */
export function armarPlano(tramos, { cerrar: pedirCierre = false, escuadra = true } = {}) {
  let linea = [];
  tramos.filter((t) => t.length > 1).forEach((t) => { linea = linea.concat(linea.length && d(linea[linea.length - 1], t[0]) < 0.05 ? t.slice(1) : t); });
  if (linea.length < 2) return { contorno: linea, cerrado: false, piezas: [], perimetro: 0, area: 0, error_cierre: 0 };
  const PASO = 0.04;
  let pts = remuestrear(linea, PASO);
  const errorCierre = d(pts[0], pts[pts.length - 1]);
  const cerrado = pedirCierre && pts.length > 10;
  if (cerrado) { pts.push(pts[0].slice()); pts = cerrar(pts); }
  pts = suavizar(pts, 2, cerrado);
  const N = pts.length, at = (i) => pts[cerrado ? ((i % N) + N) % N : Math.max(0, Math.min(N - 1, i))];
  const giro = (i, h) => { const a = at(i - h), b = at(i), c = at(i + h); const v1 = [b[0] - a[0], b[1] - a[1]], v2 = [c[0] - b[0], c[1] - b[1]]; return Math.atan2(v1[0] * v2[1] - v1[1] * v2[0], v1[0] * v2[0] + v1[1] * v2[1]); };

  // 1) Esquinas
  const H1 = 3, esquinas = []; let grupo = [];
  const lim = (i) => cerrado || (i >= H1 && i < N - H1);
  for (let i = 0; i < N; i++) {
    const g = lim(i) ? Math.abs(giro(i, H1)) : 0;
    if (g > 15 * Math.PI / 180) grupo.push([i, g]); // también las esquinas suaves (donde una recta empalma con una curva)
    else if (grupo.length) { esquinas.push(grupo.reduce((m, x) => (x[1] > m[1] ? x : m))[0]); grupo = []; }
  }
  if (grupo.length) esquinas.push(grupo.reduce((m, x) => (x[1] > m[1] ? x : m))[0]);
  if (cerrado && esquinas.length > 1 && esquinas[0] + N - esquinas[esquinas.length - 1] <= 2 * H1) esquinas.shift(); // la misma esquina vista a los dos lados del cierre

  // Tramos entre esquinas (en un recorrido cerrado sin esquinas, el contorno entero es un solo tramo)
  let cortes = esquinas.slice();
  if (!cerrado) cortes = [0].concat(esquinas.filter((i) => i > 0 && i < N - 1), [N - 1]);
  else if (!cortes.length) cortes = [0];
  const tramosE = [];
  for (let k = 0; k < (cerrado ? cortes.length : cortes.length - 1); k++) {
    const i0 = cortes[k], i1 = cerrado ? (k + 1 < cortes.length ? cortes[k + 1] : cortes[0] + N) : cortes[k + 1];
    const idx = []; for (let i = i0; i <= i1; i++) idx.push(i); tramosE.push(idx);
  }

  // 2) Dentro de cada tramo: «ajustar y partir». Se prueba una recta; si no ajusta, un arco; si tampoco, se parte
  //    en el punto que más se aleja de la cuerda y se repite con cada mitad.
  const TOL = 0.015, piezas = [];
  const largoDe = (P) => { let t = 0; for (let q = 1; q < P.length; q++) t += d(P[q - 1], P[q]); return t; };
  const rmsRecta = (P, L) => Math.sqrt(P.reduce((t, q) => t + ((q[0] - L.m[0]) * -L.u[1] + (q[1] - L.m[1]) * L.u[0]) ** 2, 0) / P.length);
  const pzRecta = (P) => { const L = recta(P); return { tipo: 'recta', linea: L, desde: proy(L, P[0]), hasta: proy(L, P[P.length - 1]), puntos: P }; };
  const pzCurva = (P, C) => ({ tipo: 'curva', radio: C.r, centro: C.c, arco: largoDe(P), cuerda: d(P[0], P[P.length - 1]), desde: P[0], hasta: P[P.length - 1], puntos: P });
  function ajustar(P, prof) {
    if (P.length < 6 || prof > 12) return [pzRecta(P)];
    const L = recta(P), rL = rmsRecta(P, L), C = circulo(P);
    const arcoBueno = C && C.rms < TOL && C.r < 25 && largoDe(P) >= 0.3;
    if (arcoBueno && C.rms < rL * 0.5) return [pzCurva(P, C)]; // el arco explica mucho mejor que la recta
    if (rL < TOL) return [pzRecta(P)];
    if (arcoBueno) return [pzCurva(P, C)];
    const a0 = P[0], b0 = P[P.length - 1], Lc = d(a0, b0) || 1e-9; let k = Math.floor(P.length / 2), mx = -1;
    for (let q = 2; q < P.length - 2; q++) { const v = Math.abs((b0[0] - a0[0]) * (a0[1] - P[q][1]) - (a0[0] - P[q][0]) * (b0[1] - a0[1])) / Lc; if (v > mx) { mx = v; k = q; } }
    return ajustar(P.slice(0, k + 1), prof + 1).concat(ajustar(P.slice(k), prof + 1));
  }
  tramosE.forEach((idx) => { piezas.push(...ajustar(idx.map((i) => at(i)), 0)); });

  // Limpieza: pedacitos sueltos se suman al vecino; rectas alineadas y arcos de la misma circunferencia se unen;
  // en un recorrido cerrado también la última pieza con la primera (el punto de arranque cae en cualquier lado).
  const rehacer = (tipo, P) => { if (tipo === 'curva') { const C = circulo(P); if (C && C.r < 25) return pzCurva(P, C); } return pzRecta(P); };
  const largoPz = (pz) => (pz.tipo === 'curva' ? pz.arco : d(pz.desde, pz.hasta));
  const compatibles = (A, B) => {
    if (A.tipo !== B.tipo) return null;
    const P = A.puntos.concat(B.puntos.slice(1));
    if (A.tipo === 'recta') { const L = recta(P); return rmsRecta(P, L) < TOL * 1.3 ? pzRecta(P) : null; }
    const C = circulo(P); return C && C.rms < TOL * 1.3 && Math.abs(C.r - A.radio) / A.radio < 0.3 ? pzCurva(P, C) : null;
  };
  let otra = true, vueltas = 0;
  while (otra && vueltas++ < 50) {
    otra = false;
    // pedacitos de menos de 15 cm
    for (let q = 0; q < piezas.length && piezas.length > 1; q++) {
      if (largoPz(piezas[q]) >= 0.15) continue;
      const iz = q > 0 ? q - 1 : cerrado ? piezas.length - 1 : -1, de = q < piezas.length - 1 ? q + 1 : cerrado ? 0 : -1;
      const v = iz < 0 ? de : de < 0 ? iz : (largoPz(piezas[iz]) >= largoPz(piezas[de]) ? iz : de);
      const V = piezas[v], P = v === iz ? V.puntos.concat(piezas[q].puntos.slice(1)) : piezas[q].puntos.concat(V.puntos.slice(1));
      piezas[v] = rehacer(V.tipo, P); piezas.splice(q, 1); otra = true; break;
    }
    if (otra) continue;
    // vecinas compatibles (incluida la última con la primera si el recorrido está cerrado)
    const n0 = piezas.length;
    for (let q = 0; q < (cerrado && n0 > 2 ? n0 : n0 - 1); q++) {
      const j = (q + 1) % n0, U = compatibles(piezas[q], piezas[j]);
      if (U) { if (j === 0) { piezas[q] = U; piezas.shift(); } else piezas.splice(q, 2, U); otra = true; break; }
    }
  }

  // 📐 Escuadra: la mayoría de las paredes rectas van a 90° entre sí. Se toma la dirección principal (pesada por el largo
  //    de cada pared) y cada recta que esté a menos de 6° de esa dirección o de su perpendicular se endereza exacta.
  //    Las curvas y las paredes en ángulo de verdad (45°, ochavas) no se tocan.
  if (escuadra) {
    const rs = piezas.filter((pz) => pz.tipo === 'recta' && largoPz(pz) >= 0.3);
    if (rs.length >= 2) {
      let sx = 0, sy = 0; rs.forEach((pz) => { const L = recta(pz.puntos), a = 4 * Math.atan2(L.u[1], L.u[0]), w = largoPz(pz); sx += Math.cos(a) * w; sy += Math.sin(a) * w; });
      const th0 = Math.atan2(sy, sx) / 4, LIM = 6 * Math.PI / 180;
      piezas.forEach((pz) => {
        if (pz.tipo !== 'recta' || largoPz(pz) < 0.15) return;
        const L = recta(pz.puntos), th = Math.atan2(L.u[1], L.u[0]);
        let df = th - th0; df -= Math.round(df / (Math.PI / 2)) * (Math.PI / 2);
        if (Math.abs(df) < LIM) { const nt = th - df; pz.linea = { m: L.m, u: [Math.cos(nt), Math.sin(nt)] }; pz.desde = proy(pz.linea, pz.desde); pz.hasta = proy(pz.linea, pz.hasta); pz.escuadra = true; }
      });
    }
  }

  // Empalmes recta–curva sin esquina: el límite va al punto de tangencia (donde el radio corta la recta en ángulo recto)
  const barrido = (C, a, b, P) => { // ángulo que recorre el arco de a hasta b, siguiendo los puntos
    let t = 0, prev = Math.atan2(a[1] - C[1], a[0] - C[0]);
    const pasos = P.concat([b]); for (const q of pasos) { const an = Math.atan2(q[1] - C[1], q[0] - C[0]); let da = an - prev; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; t += da; prev = an; }
    return t; // con signo: el sentido de giro
  };
  for (let q = 0; q < (cerrado ? piezas.length : piezas.length - 1); q++) {
    const A = piezas[q], B = piezas[(q + 1) % piezas.length];
    const [R, C, rFin] = A.tipo === 'recta' && B.tipo === 'curva' ? [A, B, true] : A.tipo === 'curva' && B.tipo === 'recta' ? [B, A, false] : [null];
    if (!R) continue;
    const T = proy(R.linea, C.centro), union = rFin ? R.hasta : R.desde;
    if (d(T, union) > 0.8 || Math.abs(d(T, C.centro) - C.radio) > Math.max(0.05, C.radio * 0.08)) continue; // no es tangente
    if (rFin) { R.hasta = T; C.desde = T; } else { R.desde = T; C.hasta = T; }
  }
  piezas.forEach((pz) => { if (pz.tipo === 'curva') { const P = pz.puntos.slice(1, -1); pz.giro = barrido(pz.centro, pz.desde, pz.hasta, P); pz.arco = pz.radio * Math.abs(pz.giro); pz.cuerda = d(pz.desde, pz.hasta); } });

  // 3) Rectas vecinas se cortan entre sí: el largo llega justo a la esquina
  const n = piezas.length;
  for (let q = 0; q < (cerrado ? n : n - 1); q++) {
    const A = piezas[q], B = piezas[(q + 1) % n];
    if (A.tipo === 'recta' && B.tipo === 'recta') { const X = cruce(A.linea, B.linea); if (X && d(X, A.hasta) < 0.4) { A.hasta = X; B.desde = X; } }
  }
  piezas.forEach((pz) => { if (pz.tipo === 'recta') { pz.largo = d(pz.desde, pz.hasta); delete pz.linea; } });
  const perimetro = piezas.reduce((t, pz) => t + (pz.tipo === 'recta' ? pz.largo : pz.arco), 0);
  return { contorno: pts, cerrado, piezas, perimetro, area: cerrado ? area(pts) : 0, error_cierre: errorCierre };
}

const f2 = (v) => v.toFixed(2).replace('.', ',');
export const metros = (v) => (v >= 1 ? f2(v) + ' m' : (v * 100).toFixed(0) + ' cm');

/* SVG del plano visto desde arriba, con medidas, aberturas, escala y firma */
export function svgPlano(plano, aberturas = [], { titulo = 'Plano trazado', ancho = 1000, numeros = false } = {}) {
  const P = plano.contorno; if (P.length < 2) return '';
  const xs = P.map((p) => p[0]).concat(aberturas.flatMap((a) => [a.a[0], a.b[0]])), zs = P.map((p) => p[1]).concat(aberturas.flatMap((a) => [a.a[1], a.b[1]]));
  const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), maxZ = Math.max(...zs);
  const mg = 120, esc = (ancho - 2 * mg) / Math.max(maxX - minX, maxZ - minZ, 0.5), alto = Math.round((maxZ - minZ) * esc + 2 * mg + 60);
  const X = (x) => mg + (x - minX) * esc, Z = (z) => mg + (z - minZ) * esc;
  const path = P.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Z(p[1]).toFixed(1)).join('') + (plano.cerrado ? 'Z' : '');
  // Plano limpio a partir de las piezas: rectas perfectas y arcos verdaderos
  const fx = (q) => X(q[0]).toFixed(1) + ' ' + Z(q[1]).toFixed(1);
  let limpio = plano.piezas.length ? 'M' + fx(plano.piezas[0].desde) : '';
  plano.piezas.forEach((pz) => {
    if (pz.tipo === 'recta') { limpio += 'L' + fx(pz.hasta); return; }
    const r = (pz.radio * esc).toFixed(1), g = pz.giro || 0, sw = g > 0 ? 1 : 0;
    if (Math.abs(g) > 2 * Math.PI - 0.2) { // circunferencia completa: dos medias vueltas
      const o = [2 * pz.centro[0] - pz.desde[0], 2 * pz.centro[1] - pz.desde[1]];
      limpio += `A${r} ${r} 0 0 ${sw} ${fx(o)}A${r} ${r} 0 0 ${sw} ${fx(pz.desde)}`;
    } else limpio += `A${r} ${r} 0 ${Math.abs(g) > Math.PI ? 1 : 0} ${sw} ${fx(pz.hasta)}`;
  });
  if (plano.cerrado && limpio) limpio += 'Z';
  const grid = []; for (let x = Math.ceil(minX); x <= maxX; x++) grid.push(`<line x1="${X(x)}" y1="${mg - 20}" x2="${X(x)}" y2="${alto - 80}"/>`); for (let z = Math.ceil(minZ); z <= maxZ; z++) grid.push(`<line x1="${mg - 20}" y1="${Z(z)}" x2="${ancho - mg + 20}" y2="${Z(z)}"/>`);
  const cx = P.reduce((t, p) => t + p[0], 0) / P.length, cz = P.reduce((t, p) => t + p[1], 0) / P.length;
  const etiquetas = plano.piezas.map((pz, i) => {
    let mx, mz; if (pz.tipo === 'curva') { const q = pz.puntos[Math.floor(pz.puntos.length / 2)]; mx = q[0]; mz = q[1]; } else { mx = (pz.desde[0] + pz.hasta[0]) / 2; mz = (pz.desde[1] + pz.hasta[1]) / 2; }
    const vx = mx - cx, vz = mz - cz, L = Math.hypot(vx, vz) || 1;
    const t = pz.tipo === 'curva' ? 'R ' + metros(pz.radio) + ' · ' + metros(pz.arco) : metros(pz.largo), w = t.length * 4.2 + 8;
    const ox = Math.min(ancho - w - 4, Math.max(w + 4, X(mx) + vx / L * 30)), oz = Math.min(alto - 70, Math.max(70, Z(mz) + vz / L * 26));
    return `<g><rect x="${ox - t.length * 4.2 - 6}" y="${oz - 12}" width="${t.length * 8.4 + 12}" height="22" rx="6" fill="#fff" stroke="${pz.tipo === 'curva' ? '#c77700' : '#1f2a37'}"/><text x="${ox}" y="${oz + 4}" text-anchor="middle" fill="${pz.tipo === 'curva' ? '#c77700' : '#1f2a37'}">${t}</text></g>`;
  }).join('');
  const abs = aberturas.map((a) => { // la etiqueta va hacia adentro del ambiente, para no pisar la medida de la pared
    const mx = (a.a[0] + a.b[0]) / 2, mz = (a.a[1] + a.b[1]) / 2, vx = cx - mx, vz = cz - mz, L = Math.hypot(vx, vz) || 1, col = a.tipo === 'puerta' ? '#2e7d32' : a.tipo === 'paso' ? '#ef6c00' : '#1565c0';
    return `<line x1="${X(a.a[0])}" y1="${Z(a.a[1])}" x2="${X(a.b[0])}" y2="${Z(a.b[1])}" stroke="${col}" stroke-width="10" stroke-linecap="round"${a.tipo === 'paso' ? ' stroke-dasharray="14 10"' : ''}/><text x="${X(mx) + vx / L * 60}" y="${Z(mz) + vz / L * 30 + 4}" text-anchor="middle" fill="${col}" font-size="13" font-weight="700">${a.tipo === 'puerta' ? 'Puerta' : a.tipo === 'paso' ? 'Paso' : 'Ventana'} ${metros(d(a.a, a.b))}${a.ant != null ? ' · antepecho ' + metros(a.ant) : ''}</text>`;
  }).join('');
  const barra = Math.max(1, Math.round(2 / esc * 100) / 100 > 1 ? 1 : 1);
  const resumen = [plano.cerrado ? 'Superficie ' + f2(plano.area) + ' m²' : 'Recorrido abierto', 'Perímetro ' + metros(plano.perimetro)].join(' · ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}" width="${ancho}" height="${alto}" font-family="system-ui,Segoe UI,Roboto,sans-serif">
<rect width="100%" height="100%" fill="#ffffff"/>
<g stroke="#e8edf3" stroke-width="1">${grid.join('')}</g>
<text x="${mg - 20}" y="34" font-size="20" font-weight="700" fill="#1f2a37">${titulo}</text>
<text x="${mg - 20}" y="56" font-size="14" fill="#5b6675">${resumen}</text>
<path d="${path}" fill="none" stroke="#c9d1db" stroke-width="2" stroke-dasharray="4 4"/>
<path d="${limpio || path}" fill="${plano.cerrado ? 'rgba(245,179,1,.08)' : 'none'}" stroke="#1f2a37" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
${abs}
<g font-size="13" font-weight="700">${etiquetas}</g>
${numeros ? plano.piezas.map((pz, i) => { const q = pz.desde, rev = plano.giros && plano.giros[pz.i ?? i] && plano.giros[pz.i ?? i].revisar; return `<g><circle cx="${X(q[0]).toFixed(1)}" cy="${Z(q[1]).toFixed(1)}" r="13" fill="${rev ? '#d84315' : i ? '#1f2a37' : '#2e7d32'}"/><text x="${X(q[0]).toFixed(1)}" y="${(Z(q[1]) + 4.5).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${(pz.i ?? i) + 1}</text></g>`; }).join('') : ''}
<g transform="translate(${mg - 20},${alto - 40})"><line x1="0" y1="0" x2="${barra * esc}" y2="0" stroke="#1f2a37" stroke-width="3"/><line x1="0" y1="-6" x2="0" y2="6" stroke="#1f2a37" stroke-width="2"/><line x1="${barra * esc}" y1="-6" x2="${barra * esc}" y2="6" stroke="#1f2a37" stroke-width="2"/><text x="${barra * esc / 2}" y="20" text-anchor="middle" font-size="12" fill="#1f2a37">${barra} m</text></g>
<text x="${ancho - mg + 20}" y="${alto - 22}" text-anchor="end" font-size="11" fill="#8a96a8">Cinta Interior · The DOM Studio Web · thedomstudioweb.github.io</text>
</svg>`;
}

/* Recorrido de ejemplo: ambiente de 5 × 4 m con una pared curva de radio 3 m y una puerta, con temblor de mano */
export function ejemplo() {
  let semilla = 7; const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647 - 0.5) * 0.012;
  const pts = [], add = (x, z) => pts.push([x + azar(), z + azar()]);
  for (let x = 0; x <= 5; x += 0.03) add(x, 0);                       // pared de arriba
  for (let z = 0; z <= 1; z += 0.03) add(5, z);                        // derecha, tramo recto
  const R = 3, c = [5 - Math.sqrt(R * R - 1), 2];                      // curva: cuerda de 2 m (de z=1 a z=3) que sale hacia afuera
  const a0 = Math.atan2(-1, 5 - c[0]);
  for (let a = a0; a <= -a0; a += 0.01) add(c[0] + R * Math.cos(a), c[1] + R * Math.sin(a));
  for (let z = 3; z <= 4; z += 0.03) add(5, z);
  for (let x = 5; x >= 0; x -= 0.03) add(x, 4);                        // pared de abajo
  for (let z = 4; z >= 0.02; z -= 0.03) add(0, z);                     // izquierda
  pts.push([0.03, 0.01]);
  return { tramos: [pts], aberturas: [{ tipo: 'puerta', a: [0, 2.6], b: [0, 1.8] }], cerrar: true, ejemplo: true };
}

/* ── Plano por esquinas ──
   El usuario marca cada esquina; entre dos esquinas la pared es recta, salvo que haya grabado una curva (se guardan los
   puntos intermedios y se calcula su radio). Cada lado se guarda como vector, tal como se vio al marcarlo.
   segs: [{ tipo: 'recta', v: [dx,dz] } | { tipo: 'curva', v: [dx,dz], m: [[dx,dz]…] (respecto de la esquina de inicio) }]
   vc: vector de cierre (última esquina → primera) medido al cerrar; aberturas: [{ tipo, k, a: [dx,dz], b: [dx,dz] }] respecto de la esquina k. */
export function armarPorEsquinas(segs, { cerrar: pedirCierre = false, cierreCurvo = false, vc = null, aberturas = [], escuadra = true, derecho = true, recto = false, ajustes = null } = {}) {
  const S = segs.map((s) => ({ tipo: s.tipo, v: s.v.slice(), m: (s.m || []).map((q) => q.slice()), ...(s.r ? { r: 1 } : {}) }));
  const cerrado = (pedirCierre || cierreCurvo) && S.length >= 2;
  if (cerrado && !cierreCurvo) S.push({ tipo: 'recta', v: vc ? vc.slice() : null, m: [], cierre: true });
  // vértices
  const V = [[0, 0]]; S.forEach((s, i) => { if (!s.v) { s.v = [-V[i][0], -V[i][1]]; } V.push([V[i][0] + s.v[0], V[i][1] + s.v[1]]); });
  // 📐 escuadra encadenada: se mira el giro entre cada pared y la anterior (no la dirección absoluta). Si el giro está
  //    a menos de 12° de 90° (o de seguir derecho), se lo deja exacto. Así se corrige la desviación de rumbo que la cámara
  //    va acumulando al recorrer varios ambientes, sin tocar las paredes en ángulo de verdad (45°, ochavas).
  //    Una curva se gira junto con lo que venía antes (su forma no cambia).
  let giros = null;
  if (recto) giros = aplicarRecto(S, { vc, ajustes });
  else if (escuadra) {
    const rot = (q, a) => [q[0] * Math.cos(a) - q[1] * Math.sin(a), q[0] * Math.sin(a) + q[1] * Math.cos(a)];
    let prevObs = null, prevFix = null, delta = 0;
    S.forEach((s) => {
      const L = Math.hypot(...s.v); if (L < 1e-6) return;
      const th = Math.atan2(s.v[1], s.v[0]);
      if (s.tipo === 'recta' && L >= 0.15 && prevObs !== null) {
        let giro = th - prevObs; giro = Math.atan2(Math.sin(giro), Math.cos(giro));
        const q = Math.round(giro / (Math.PI / 2)) * (Math.PI / 2), df = giro - q;
        // Después de perder la ubicación el rumbo puede quedar corrido unos grados más: se tolera hasta 25°
        const lim = (s.r ? 25 : 12) * Math.PI / 180;
        const nuevo = Math.abs(df) < lim ? prevFix + q : prevFix + giro;
        if (Math.abs(df) < lim) s.escuadra = true;
        delta = nuevo - th; s.v = rot(s.v, delta); prevObs = th; prevFix = nuevo;
      } else if (s.tipo === 'recta' && L >= 0.15) { prevObs = th; prevFix = th; delta = 0; }
      else { s.v = rot(s.v, delta); s.m = s.m.map((q) => rot(q, delta)); } // curvas y paredes muy cortas: siguen el giro de lo anterior
    });
    for (let i = 0; i < S.length; i++) V[i + 1] = [V[i][0] + S[i].v[0], V[i][1] + S[i].v[1]];
  }
  if (recto) for (let i = 0; i < S.length; i++) { if (S[i].cierre && !vc && i === S.length - 1) S[i].v = [V[0][0] - V[i][0], V[0][1] - V[i][1]]; V[i + 1] = [V[i][0] + S[i].v[0], V[i][1] + S[i].v[1]]; }
  // Replanteo cerrado: la diferencia de cierre se reparte como en obra, alargando o acortando las paredes en su propia
  // dirección (la diferencia en x entre las paredes que van en x, la de y entre las que van en y). Así todo sigue a 90°.
  let errorRecto = null;
  if (recto && cerrado && !cierreCurvo && vc) {
    const n = S.length, ex = V[n][0] - V[0][0], ey = V[n][1] - V[0][1];
    const sx = S.reduce((t, q) => t + Math.abs(q.v[0]), 0), sy = S.reduce((t, q) => t + Math.abs(q.v[1]), 0);
    errorRecto = Math.hypot(ex, ey);
    S.forEach((q) => { q.v = [q.v[0] - (sx ? ex * Math.abs(q.v[0]) / sx : 0), q.v[1] - (sy ? ey * Math.abs(q.v[1]) / sy : 0)]; });
    for (let i = 0; i < n; i++) V[i + 1] = [V[i][0] + S[i].v[0], V[i][1] + S[i].v[1]];
  }
  // cierre: la diferencia entre donde termina y donde empezó se reparte a lo largo del recorrido
  const largos = S.map((s) => Math.hypot(...s.v)), total = largos.reduce((a, b) => a + b, 0) || 1;
  const errorCierre = errorRecto !== null ? errorRecto : cerrado ? Math.hypot(V[S.length][0] - V[0][0], V[S.length][1] - V[0][1]) : 0;
  const corr = (q, l) => cerrado ? [q[0] - (V[S.length][0] - V[0][0]) * l / total, q[1] - (V[S.length][1] - V[0][1]) * l / total] : q;
  const W = []; let acum = 0;
  const piezas = [], contorno = [];
  S.forEach((s, i) => {
    const a = corr(V[i], acum), b = i === S.length - 1 && cerrado ? corr(V[0], 0) : corr(V[i + 1], acum + largos[i]);
    W.push(a);
    if (s.tipo === 'curva' && s.m.length >= 2) {
      // puntos intermedios corregidos según cuánto se avanzó sobre la cuerda
      const mid = s.m.map((q) => { const t = Math.max(0, Math.min(1, ((q[0]) * s.v[0] + (q[1]) * s.v[1]) / (largos[i] ** 2 || 1))); return corr([V[i][0] + q[0], V[i][1] + q[1]], acum + largos[i] * t); });
      const P = [a].concat(mid, [b]), C = circulo(P);
      if (C && C.r < 25) {
        let g = 0, prev = Math.atan2(a[1] - C.c[1], a[0] - C.c[0]);
        P.slice(1).forEach((q) => { const an = Math.atan2(q[1] - C.c[1], q[0] - C.c[0]); let da = an - prev; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; g += da; prev = an; });
        piezas.push({ tipo: 'curva', i, radio: C.r, centro: C.c, desde: a, hasta: b, giro: g, arco: C.r * Math.abs(g), cuerda: d(a, b), puntos: P });
        const a0 = Math.atan2(a[1] - C.c[1], a[0] - C.c[0]), nP = Math.max(8, Math.ceil(Math.abs(g) / 0.08));
        for (let k = 0; k < nP; k++) { const an = a0 + g * k / nP; contorno.push([C.c[0] + C.r * Math.cos(an), C.c[1] + C.r * Math.sin(an)]); }
      } else { piezas.push({ tipo: 'recta', i, desde: a, hasta: b, largo: d(a, b) }); contorno.push(a); }
    } else { piezas.push({ tipo: 'recta', i, desde: a, hasta: b, largo: d(a, b), ...(s.escuadra ? { escuadra: true } : {}) }); contorno.push(a); }
    acum += largos[i];
  });
  if (!cerrado && S.length) { const ult = corr(V[S.length], total); contorno.push(ult); W.push(ult); }
  for (let i = piezas.length - 1; i >= 0; i--) if (piezas.length > 1 && piezas[i].tipo === 'recta' && piezas[i].largo < 0.01) piezas.splice(i, 1); // cierres de largo cero
  // Aberturas: se marcan respecto de una esquina, pero la escuadra puede girar las paredes; se apoyan sobre la pared
  // recta más cercana (proyectando sus extremos) para que no queden corridas ni torcidas respecto del dibujo.
  const sobrePared = (A, B) => {
    let mejor = null;
    piezas.forEach((pz) => {
      if (pz.tipo !== 'recta' || pz.largo < 0.2) return;
      const u = [(pz.hasta[0] - pz.desde[0]) / pz.largo, (pz.hasta[1] - pz.desde[1]) / pz.largo];
      const proy = (q) => { const t = Math.max(0, Math.min(pz.largo, (q[0] - pz.desde[0]) * u[0] + (q[1] - pz.desde[1]) * u[1])); return [pz.desde[0] + u[0] * t, pz.desde[1] + u[1] * t]; };
      const pa = proy(A), pb = proy(B), err = d(A, pa) + d(B, pb);
      if (!mejor || err < mejor.err) mejor = { err, a: pa, b: pb };
    });
    return mejor && mejor.err < 1.2 && d(mejor.a, mejor.b) > 0.05 ? [mejor.a, mejor.b] : [A, B];
  };
  const rot2 = (q, g) => [q[0] * Math.cos(g) - q[1] * Math.sin(g), q[0] * Math.sin(g) + q[1] * Math.cos(g)];
  const abs = aberturas.map((x0) => { const dl = (S[x0.k] && S[x0.k].delta) || 0, x = dl ? { ...x0, a: rot2(x0.a, dl), b: rot2(x0.b, dl) } : x0; // en replanteo la pared pudo girar: la abertura gira con ella
    const base = W[x.k] || [0, 0]; const [a, b] = sobrePared([base[0] + x.a[0], base[1] + x.a[1]], [base[0] + x.b[0], base[1] + x.b[1]]); return { tipo: x.tipo, a, b, ...(x.ant != null ? { ant: x.ant } : {}) }; });
  const perimetro = piezas.reduce((t, pz) => t + (pz.tipo === 'recta' ? pz.largo : pz.arco), 0);
  const res = { contorno, cerrado, piezas, perimetro, area: cerrado ? area(contorno) : 0, error_cierre: errorCierre, aberturas: abs, ...(giros ? { giros } : {}) };
  return derecho ? enderezar(res) : res;
}

/* Replanteo («todo a 90°»): como un arquitecto, cada pared vale por su largo y en cada esquina se dobla 90°.
   Del recorrido medido solo se usa hacia qué lado dobla (o si sigue derecho, giro menor a 30°); el ángulo exacto se
   descarta, así una pérdida de ubicación o un rumbo corrido no tuercen el plano. ajustes.giros[i] (grados, mismo signo
   que el giro medido) fija a mano el giro en la esquina i (donde empieza la pared i); ajustes.largos[i] fija el largo
   de la pared i. Devuelve, por esquina: giro medido, giro usado y si conviene revisarlo. Modifica S (v, delta). */
export function aplicarRecto(S, { vc = null, ajustes = null } = {}) {
  const G = (ajustes && ajustes.giros) || {}, Lg = (ajustes && ajustes.largos) || {};
  const ang = (a) => Math.atan2(Math.sin(a), Math.cos(a)), deg = (a) => Math.round(a * 180 / Math.PI * 10) / 10;
  const giros = []; let prevObs = null, h = 0, delta = 0;
  S.forEach((s, i) => {
    if (s.cierre && !vc) return; // cierre sin medir: se calcula al final para cerrar
    const L0 = Math.hypot(...s.v), th = Math.atan2(s.v[1], s.v[0]);
    if (s.tipo === 'recta' && L0 >= 0.03) {
      const L = Lg[i] != null ? Lg[i] : L0;
      let gObs = null, g = null;
      if (prevObs === null) h = Math.round(th / (Math.PI / 2)) * (Math.PI / 2);
      else {
        gObs = ang(th - prevObs);
        g = G[i] != null ? G[i] * Math.PI / 180 : Math.abs(gObs) < Math.PI / 6 ? 0 : Math.sign(gObs) * Math.PI / 2;
        h += g;
      }
      giros[i] = { medido: gObs === null ? null : deg(gObs), usado: g === null ? null : deg(g), manual: G[i] != null,
        revisar: g !== null && G[i] == null && (!!s.r || Math.abs(Math.abs(gObs) - Math.PI / 2) > 25 * Math.PI / 180 && Math.abs(gObs) >= Math.PI / 6) };
      delta = h - th; s.v = [L * Math.cos(h), L * Math.sin(h)]; s.delta = delta; s.escuadra = true; prevObs = th;
    } else { // curvas y tramitos: siguen el giro de lo anterior
      s.v = [s.v[0] * Math.cos(delta) - s.v[1] * Math.sin(delta), s.v[0] * Math.sin(delta) + s.v[1] * Math.cos(delta)];
      s.m = (s.m || []).map((q) => [q[0] * Math.cos(delta) - q[1] * Math.sin(delta), q[0] * Math.sin(delta) + q[1] * Math.cos(delta)]); s.delta = delta;
      if (s.tipo === 'recta') { const th2 = Math.atan2(s.v[1], s.v[0]); h = th2; }
    }
  });
  return giros;
}

/* Plano derecho: se gira todo para que las paredes queden horizontales y verticales, como un plano de arquitecto.
   La dirección dominante es el promedio de las paredes rectas «módulo 90°» (pesado por su largo), así una pared
   en ángulo o una curva no tuercen el resto. Superficie, perímetro y medidas no cambian. */
export function enderezar(p) {
  let sx = 0, sy = 0;
  p.piezas.forEach((pz) => { if (pz.tipo !== 'recta' || pz.largo < 0.2) return; const a = Math.atan2(pz.hasta[1] - pz.desde[1], pz.hasta[0] - pz.desde[0]); sx += pz.largo * Math.cos(4 * a); sy += pz.largo * Math.sin(4 * a); });
  if (Math.hypot(sx, sy) < 1e-6) return p;
  const g = -Math.atan2(sy, sx) / 4, c = Math.cos(g), s = Math.sin(g);
  if (Math.abs(g) < 1e-4) return p;
  const R = (q) => [q[0] * c - q[1] * s, q[0] * s + q[1] * c];
  return { ...p, rotacion: g,
    contorno: p.contorno.map(R),
    piezas: p.piezas.map((pz) => ({ ...pz, desde: R(pz.desde), hasta: R(pz.hasta), ...(pz.centro ? { centro: R(pz.centro) } : {}), ...(pz.puntos ? { puntos: pz.puntos.map(R) } : {}) })),
    aberturas: p.aberturas.map((x) => ({ ...x, a: R(x.a), b: R(x.b) })) };
}

// Ejemplo por esquinas: ambiente de 5 × 4 m con una pared curva de radio 3 m (cuerda 2 m) y una puerta
export function ejemploEsquinas() {
  const R = 3, h = 1, s = Math.sqrt(R * R - h * h), m = [];
  for (let k = 1; k < 20; k++) { const z = -h + 2 * h * k / 20; m.push([(R - s) - (R - Math.sqrt(R * R - z * z)) + 0.0, z + h]); }
  const ru = (a) => a.map((q) => [q[0] + (Math.random() - 0.5) * 0.01, q[1] + (Math.random() - 0.5) * 0.01]);
  return { modo: 'esquinas', ejemplo: true, cerrar: true, vc: [0.02, -4.01],
    segs: [{ tipo: 'recta', v: [5, 0] }, { tipo: 'recta', v: [0, 1] }, { tipo: 'curva', v: [0, 2], m: ru(m) }, { tipo: 'recta', v: [0, 1] }, { tipo: 'recta', v: [-5.01, 0] }],
    aberturas: [{ tipo: 'puerta', k: 4, a: [-1.5, 0], b: [-2.3, 0] }] };
}
