/* Cinta Interior → DOMino Planos 3D (versión FINANCO): traduce lo medido al formato del editor 3D.
   Cinta mide la cara interior de cada pared; Planos 3D dibuja cada pared por su eje, con 15 cm de espesor.
   1) cada contorno se corre 7,5 cm hacia afuera (a inglete en las esquinas);
   2) donde dos ambientes comparten una pared quedan dos paredes encimadas: se deja una sola;
   3) puertas y ventanas pasan a «a tantos metros del inicio de la pared» con su ancho;
   4) el nombre de cada ambiente va a un punto bien adentro. Coordenadas en metros, x a la derecha, y hacia abajo.
   The DOM Studio Web */
const TH = 0.15, DINTEL = 2.15; // Planos 3D: paredes de 15 cm y aberturas hasta 2,15 m (la ventana se define por su alto: antepecho = 2,15 − alto)
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const areaSig = (c) => { let s = 0; for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
function dentro(q, c) { let r = false; for (let i = 0, j = c.length - 1; i < c.length; j = i++) { const a = c[i], b = c[j]; if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; }

// Contorno corrido hacia afuera: cada pared se corre k hacia afuera y las esquinas son el cruce de las paredes vecinas.
// Si una pared queda dada vuelta (un nicho o una ranura más angosta que el espesor), se saca y se vuelven a cruzar sus
// vecinas, así no aparecen paredes que van y vuelven en diagonal.
function correr(c0, k) {
  const c = c0.filter((q, i) => d(q, c0[(i + 1) % c0.length]) > 0.01);
  const s = areaSig(c) > 0 ? 1 : -1;
  let L = c.map((q, i) => { const r = c[(i + 1) % c.length], l = d(q, r), u = [(r[0] - q[0]) / l, (r[1] - q[1]) / l], n = [u[1] * s, -u[0] * s]; return { p: [q[0] + n[0] * k, q[1] + n[1] * k], u }; });
  const par = (A, B) => Math.abs(A.u[0] * B.u[1] - A.u[1] * B.u[0]) < 0.05;
  // unión entre la pared A y la siguiente B: [fin de A, comienzo de B] (iguales si se cruzan; si son paralelas con un
  // escalón, el escalón queda como una pared corta a 90°)
  const union = (A, B) => {
    if (!par(A, B)) { const den = A.u[0] * B.u[1] - A.u[1] * B.u[0], t = ((B.p[0] - A.p[0]) * B.u[1] - (B.p[1] - A.p[1]) * B.u[0]) / den, x = [A.p[0] + A.u[0] * t, A.p[1] + A.u[1] * t]; return [x, x]; }
    const t = (B.p[0] - A.p[0]) * A.u[0] + (B.p[1] - A.p[1]) * A.u[1], fA = [A.p[0] + A.u[0] * t, A.p[1] + A.u[1] * t];
    return [fA, B.p];
  };
  const tramos = () => { const n = L.length, U = L.map((_, i) => union(L[i], L[(i + 1) % n])); return L.map((l, i) => ({ a: U[(i - 1 + n) % n][1], b: U[i][0], l })); };
  for (let vuelta = 0; vuelta < 30 && L.length > 3; vuelta++) {
    const T = tramos(), mal = T.findIndex((t) => (t.b[0] - t.a[0]) * t.l.u[0] + (t.b[1] - t.a[1]) * t.l.u[1] < 0.005);
    if (mal < 0) break;
    L.splice(mal, 1);
    // si las dos vecinas quedan enfrentadas (ranura más angosta que la pared), la ranura se rellena: se sacan las dos
    const m2 = L.length, ia = (mal - 1 + m2) % m2, ib = mal % m2, A = L[ia], B = L[ib];
    if (m2 > 4 && par(A, B) && A.u[0] * B.u[0] + A.u[1] * B.u[1] < 0) [ia, ib].sort((x, y) => y - x).forEach((x) => L.splice(x, 1));
  }
  const out = []; tramos().forEach((t) => { if (!out.length || d(out[out.length - 1], t.a) > 0.005) out.push(t.a); out.push(t.b); });
  if (out.length > 1 && d(out[0], out[out.length - 1]) < 0.005) out.pop();
  return out.filter((q, i) => d(q, out[(i + 1) % out.length]) > 0.005);
}

export function aPlanos3D(conj, { giro = 0, alto = null } = {}) {
  const g = giro * Math.PI / 2, R = (q) => [q[0] * Math.cos(g) - q[1] * Math.sin(g), q[0] * Math.sin(g) + q[1] * Math.cos(g)];
  // 1) paredes por su eje, con las aberturas de su ambiente
  let segs = [];
  conj.ambientes.forEach((a, ia) => {
    const C = a.contorno.map(R), E = correr(C, TH / 2);
    const ab = a.puertas.map((p) => ({ t: 'door', a: R(p.a), b: R(p.b), ...(p.paso ? { v: true } : {}) })).concat(a.ventanas.map((p) => ({ t: 'win', a: R(p.a), b: R(p.b), ant: p.ant })));
    for (let i = 0; i < E.length; i++) segs.push({ a: E[i], b: E[(i + 1) % E.length], amb: ia, ab });
  });
  segs = segs.filter((s) => d(s.a, s.b) > 0.02);
  // 2) paredes compartidas: si un tramo cae sobre una pared de otro ambiente (paralelo, a menos de 6 cm), se quita ese tramo
  const quedan = [];
  segs.forEach((s, i) => {
    const L = d(s.a, s.b), u = [(s.b[0] - s.a[0]) / L, (s.b[1] - s.a[1]) / L];
    let libres = [[0, L]];
    segs.forEach((o, j) => {
      if (j >= i || o.amb === s.amb) return; // los de un ambiente anterior mandan
      const Lo = d(o.a, o.b), uo = [(o.b[0] - o.a[0]) / Lo, (o.b[1] - o.a[1]) / Lo];
      if (Math.abs(u[0] * uo[1] - u[1] * uo[0]) > 0.06) return; // no son paralelas (~3,5°)
      const dist = (q) => Math.abs((q[0] - s.a[0]) * u[1] - (q[1] - s.a[1]) * u[0]);
      if (dist(o.a) > 0.06 || dist(o.b) > 0.06) return;
      const t1 = (o.a[0] - s.a[0]) * u[0] + (o.a[1] - s.a[1]) * u[1], t2 = (o.b[0] - s.a[0]) * u[0] + (o.b[1] - s.a[1]) * u[1];
      const lo = Math.min(t1, t2), hi = Math.max(t1, t2);
      libres = libres.flatMap(([x0, x1]) => { if (hi <= x0 || lo >= x1) return [[x0, x1]]; const r = []; if (lo > x0) r.push([x0, lo]); if (hi < x1) r.push([hi, x1]); return r; });
    });
    libres.filter(([x0, x1]) => x1 - x0 > 0.05).forEach(([x0, x1]) => quedan.push({ a: [s.a[0] + u[0] * x0, s.a[1] + u[1] * x0], b: [s.a[0] + u[0] * x1, s.a[1] + u[1] * x1], ab: s.ab }));
  });
  // 3) aberturas: la que cae sobre el tramo (su centro a menos de 25 cm del eje y dentro del largo)
  const usadas = new Set();
  const walls = quedan.map((s) => {
    const L = d(s.a, s.b), u = [(s.b[0] - s.a[0]) / L, (s.b[1] - s.a[1]) / L], o = [];
    s.ab.forEach((x) => {
      const m = [(x.a[0] + x.b[0]) / 2, (x.a[1] + x.b[1]) / 2], w = d(x.a, x.b);
      const t = (m[0] - s.a[0]) * u[0] + (m[1] - s.a[1]) * u[1], dist = Math.abs((m[0] - s.a[0]) * u[1] - (m[1] - s.a[1]) * u[0]);
      const ux = Math.abs(((x.b[0] - x.a[0]) * u[1] - (x.b[1] - x.a[1]) * u[0]) / (w || 1));
      if (dist < 0.25 && ux < 0.3 && t > w / 2 - 0.05 && t < L - w / 2 + 0.05 && !usadas.has(x)) { usadas.add(x); o.push({ t: x.t, p: Math.max(w / 2 + 0.02, Math.min(L - w / 2 - 0.02, t)), w: Math.max(0.5, Math.min(x.v ? Math.max(0.5, L - 0.04) : 2.4, w)), ...(x.v ? { v: true } : {}), ...(x.t === 'win' && x.ant != null ? { a: Math.max(0.3, Math.min(DINTEL, Math.round((DINTEL - x.ant) * 100) / 100)) } : {}) }); }
    });
    return { a: s.a, b: s.b, o };
  });
  // 4) ambientes: un punto bien adentro, con su nombre y el piso según el nombre
  const rooms = conj.ambientes.map((a) => {
    const c = a.contorno.map(R), xs = c.map((q) => q[0]), ys = c.map((q) => q[1]);
    let best = null;
    for (let i = 1; i < 14; i++) for (let j = 1; j < 14; j++) {
      const q = [Math.min(...xs) + (Math.max(...xs) - Math.min(...xs)) * i / 14, Math.min(...ys) + (Math.max(...ys) - Math.min(...ys)) * j / 14];
      if (!dentro(q, c)) continue;
      const m = Math.min(...c.map((r, t) => { const s = c[(t + 1) % c.length], L = d(r, s) || 1, tt = Math.max(0, Math.min(1, ((q[0] - r[0]) * (s[0] - r[0]) + (q[1] - r[1]) * (s[1] - r[1])) / L / L)); return d(q, [r[0] + (s[0] - r[0]) * tt, r[1] + (s[1] - r[1]) * tt]); }));
      if (!best || m > best.m) best = { q, m };
    }
    const n = String(a.nombre || 'Ambiente').slice(0, 24), q = best ? best.q : c[0];
    return { x: q[0], y: q[1], n, f: /baño|bano|cocina|lavadero/i.test(n) ? 'ceramico' : /dormitorio|habitaci/i.test(n) ? 'madera' : 'porcelanato' };
  });
  // todo corrido para que empiece en (1, 1), como los modelos del editor
  const X = walls.flatMap((w) => [w.a[0], w.b[0]]), Y = walls.flatMap((w) => [w.a[1], w.b[1]]), x0 = Math.min(...X) - 1, y0 = Math.min(...Y) - 1;
  const T = (q) => [Math.round((q[0] - x0) * 1000) / 1000, Math.round((q[1] - y0) * 1000) / 1000];
  walls.forEach((w) => { w.a = T(w.a); w.b = T(w.b); w.o.forEach((o) => { o.p = Math.round(o.p * 1000) / 1000; o.w = Math.round(o.w * 100) / 100; }); });
  // extremos a menos de 4 cm: se unen (esquinas de ambientes vecinos)
  const P = walls.flatMap((w) => [w.a, w.b]);
  P.forEach((p, i) => P.forEach((q, j) => { if (j > i && d(p, q) < 0.04 && d(p, q) > 0) { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; p[0] = q[0] = m[0]; p[1] = q[1] = m[1]; } }));
  rooms.forEach((r) => { const q = T([r.x, r.y]); r.x = q[0]; r.y = q[1]; });
  return { walls, items: [], rooms, ...(alto >= 2 && alto <= 6 ? { cfg: { h: Math.round(alto * 100) / 100 } } : {}) };
}
