/* Cinta Interior · Plano completo: une ambientes medidos por separado usando las puertas que comparten.
   Una puerta compartida es el mismo hueco visto desde los dos lados: si se apoya la puerta de un ambiente sobre la del
   otro (del otro lado de la pared), su giro y su posición quedan definidos. Después cada ambiente se endereza para
   quedar paralelo al primero, girando sobre su propia puerta, así el error de una puerta angosta no se arrastra.
   The DOM Studio Web */
import { armarPorEsquinas, metros } from './plano.js';

const ESPESOR = 0.15; // pared entre ambientes (m), igual que el espesor de Planos 3D
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const f2 = (x) => x.toFixed(2).replace('.', ',');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const areaSig = (c) => { let s = 0; for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
function dentro(q, c) {
  let r = false;
  for (let i = 0, j = c.length - 1; i < c.length; j = i++) {
    const a = c[i], b = c[j];
    if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
  }
  return r;
}
// Dirección dominante de las paredes («módulo 90°», pesada por el largo)
function dominante(c) {
  let sx = 0, sy = 0;
  for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length], L = d(a, b); if (L < 0.3) continue; const t = Math.atan2(b[1] - a[1], b[0] - a[0]); sx += L * Math.cos(4 * t); sy += L * Math.sin(4 * t); }
  return Math.atan2(sy, sx) / 4;
}
const vuelta90 = (x) => ((x + Math.PI / 4) % (Math.PI / 2) + Math.PI / 2) % (Math.PI / 2) - Math.PI / 4;
const mover = (pose, q) => [q[0] * Math.cos(pose.ang) - q[1] * Math.sin(pose.ang) + pose.x, q[0] * Math.sin(pose.ang) + q[1] * Math.cos(pose.ang) + pose.y];

/* Prepara un ambiente a partir de su plano guardado: contorno, puertas (con el interior a la izquierda), muestras para
   detectar superposiciones */
export function prepararAmbiente(nombre, datos) {
  const p = armarPorEsquinas(datos.segs, { cerrar: true, cierreCurvo: datos.cierreCurvo, vc: datos.vc, aberturas: datos.aberturas || [], escuadra: datos.escuadra !== false && datos.angulos !== 'libre', recto: datos.angulos === 'recto', ajustes: datos.ajustes || null, derecho: false });
  const c = p.contorno, puertas = [], ventanas = [];
  (p.aberturas || []).forEach((a) => {
    let A = a.a, B = a.b; const w = d(A, B); if (w < 0.2) return;
    let u = [(B[0] - A[0]) / w, (B[1] - A[1]) / w];
    const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    if (!dentro([m[0] - u[1] * 0.06, m[1] + u[0] * 0.06], c)) { [A, B] = [B, A]; u = [-u[0], -u[1]]; }
    (a.tipo === 'puerta' || a.tipo === 'paso' ? puertas : ventanas).push({ A, B, m, u, w, ...(a.tipo === 'paso' ? { paso: true } : {}), ...(a.ant != null ? { ant: a.ant } : {}) }); // un paso (vano sin puerta) une ambientes igual que una puerta
  });
  // muestras cada 12 cm dentro del ambiente (para medir si dos ambientes se pisan)
  const xs = c.map((q) => q[0]), ys = c.map((q) => q[1]), muestras = [];
  for (let x = Math.min(...xs) + 0.06; x < Math.max(...xs); x += 0.12) for (let y = Math.min(...ys) + 0.06; y < Math.max(...ys); y += 0.12) if (dentro([x, y], c)) muestras.push([x, y]);
  return { nombre, datos, contorno: c, piezas: p.piezas, area: p.area, perimetro: p.perimetro, puertas, ventanas, muestras, dom: dominante(c) };
}

// Pose del ambiente hijo para que su puerta quede contra la puerta del padre, del otro lado de la pared
function poseHijo(hijo, ph, padre, posePadre, pp, grilla) {
  const dp = padre.puertas[pp], dh = hijo.puertas[ph];
  const A = mover(posePadre, dp.A), B = mover(posePadre, dp.B), w = d(A, B), u = [(B[0] - A[0]) / w, (B[1] - A[1]) / w];
  const m = [(A[0] + B[0]) / 2 + u[1] * ESPESOR, (A[1] + B[1]) / 2 - u[0] * ESPESOR]; // del lado de afuera del padre
  let ang = Math.atan2(-u[1], -u[0]) - Math.atan2(dh.u[1], dh.u[0]);
  ang += vuelta90(grilla - (hijo.dom + ang)); // endereza respecto del primero, girando sobre la puerta
  const pose = { ang, x: 0, y: 0 }, mh = mover(pose, dh.m);
  pose.x = m[0] - mh[0]; pose.y = m[1] - mh[1];
  return pose;
}

/* Arma el plano completo. uniones: [{ hijo, ph, padre, pp }] (índices de ambiente y de puerta). El primero (raíz)
   queda fijo; los que no están unidos se ponen al costado. */
export function armarConjunto(ambs, uniones, { raiz = 0 } = {}) {
  const poses = new Array(ambs.length).fill(null);
  if (!ambs.length) return null;
  poses[raiz] = { ang: 0, x: 0, y: 0 };
  const grilla = ambs[raiz].dom;
  let cambio = true;
  while (cambio) {
    cambio = false;
    uniones.forEach((u) => {
      if (poses[u.padre] && !poses[u.hijo] && ambs[u.hijo].puertas[u.ph] && ambs[u.padre].puertas[u.pp]) { poses[u.hijo] = poseHijo(ambs[u.hijo], u.ph, ambs[u.padre], poses[u.padre], u.pp, grilla); cambio = true; }
    });
  }
  // sueltos: al costado, alineados
  let xs = []; ambs.forEach((a, i) => { if (poses[i]) a.contorno.forEach((q) => xs.push(mover(poses[i], q)[0])); });
  let x0 = xs.length ? Math.max(...xs) + 1 : 0;
  const sueltos = [];
  ambs.forEach((a, i) => {
    if (poses[i]) return;
    sueltos.push(i);
    const pose = { ang: vuelta90(grilla - a.dom), x: 0, y: 0 }, P = a.contorno.map((q) => mover(pose, q));
    pose.x = x0 - Math.min(...P.map((q) => q[0])); pose.y = -Math.min(...P.map((q) => q[1]));
    x0 += Math.max(...P.map((q) => q[0])) - Math.min(...P.map((q) => q[0])) + 1;
    poses[i] = pose;
  });
  // todo derecho: paredes horizontales y verticales
  const g = -grilla, R = (q) => [q[0] * Math.cos(g) - q[1] * Math.sin(g), q[0] * Math.sin(g) + q[1] * Math.cos(g)];
  const usadas = new Set(uniones.flatMap((u) => [u.hijo + ':' + u.ph, u.padre + ':' + u.pp]));
  const salida = ambs.map((a, i) => ({
    nombre: a.nombre, area: a.area, suelto: sueltos.includes(i),
    contorno: a.contorno.map((q) => R(mover(poses[i], q))),
    piezas: a.piezas.filter((z) => z.tipo === 'recta').map((z) => ({ desde: R(mover(poses[i], z.desde)), hasta: R(mover(poses[i], z.hasta)), largo: z.largo })),
    puertas: a.puertas.map((p, k) => ({ a: R(mover(poses[i], p.A)), b: R(mover(poses[i], p.B)), w: p.w, n: k + 1, ...(p.paso ? { paso: true } : {}), unida: usadas.has(i + ':' + k) })),
    ventanas: a.ventanas.map((p) => ({ a: R(mover(poses[i], p.A)), b: R(mover(poses[i], p.B)), w: p.w, ...(p.ant != null ? { ant: p.ant } : {}) }))
  }));
  return { ambientes: salida, area: ambs.reduce((t, a) => t + a.area, 0), sueltos, superposicion: superposicion(ambs, poses) };
}

// Cuánto se pisan los ambientes entre sí (m², aproximado con las muestras)
function superposicion(ambs, poses, solo) {
  const C = ambs.map((a, i) => poses[i] ? a.contorno.map((q) => mover(poses[i], q)) : null);
  let s = 0;
  ambs.forEach((a, i) => {
    if (!C[i] || (solo !== undefined && solo !== i)) return;
    ambs.forEach((b, j) => {
      if (i === j || !C[j] || (solo === undefined && j < i)) return;
      a.muestras.forEach((q) => { if (dentro(mover(poses[i], q), C[j])) s += 0.0144; });
    });
  });
  return s;
}
function cascara(P) { // superficie de la envolvente convexa
  const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return 0;
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], hi = [];
  p.forEach((q) => { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
  p.slice().reverse().forEach((q) => { while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); });
  return Math.abs(areaSig(lo.slice(0, -1).concat(hi.slice(0, -1))));
}

/* Propuesta automática: el ambiente con más puertas va al centro; se prueban las combinaciones de puertas y se queda
   con la que no pisa ambientes, con puertas de ancho parecido y la más compacta (búsqueda por haz). */
export function proponerUniones(ambs) {
  if (ambs.length < 2) return { uniones: [], raiz: 0 };
  const raiz = ambs.map((a, i) => i).sort((i, j) => ambs[j].puertas.length - ambs[i].puertas.length || ambs[j].area - ambs[i].area)[0];
  const grilla = ambs[raiz].dom;
  let haz = [{ poses: ambs.map((a, i) => i === raiz ? { ang: 0, x: 0, y: 0 } : null), uniones: [], usadas: new Set(), costo: 0 }];
  for (let paso = 1; paso < ambs.length; paso++) {
    const nuevos = [], vistos = new Set();
    haz.forEach((e) => {
      ambs.forEach((h, i) => {
        if (e.poses[i] || !h.puertas.length) return;
        h.puertas.forEach((dh, ph) => ambs.forEach((pa, j) => {
          if (!e.poses[j]) return;
          pa.puertas.forEach((dp, pp) => {
            if (e.usadas.has(j + ':' + pp)) return;
            const poses = e.poses.slice(); poses[i] = poseHijo(h, ph, pa, e.poses[j], pp, grilla);
            const pisa = superposicion(ambs, poses, i);
            const todos = []; ambs.forEach((a, k) => { if (poses[k]) a.contorno.forEach((q) => todos.push(mover(poses[k], q))); });
            const uniones = e.uniones.concat([{ hijo: i, ph, padre: j, pp }]);
            const clave = uniones.map((u) => `${u.hijo}.${u.ph}-${u.padre}.${u.pp}`).sort().join('|'); if (vistos.has(clave)) return; vistos.add(clave);
            const usadas = new Set(e.usadas); usadas.add(j + ':' + pp); usadas.add(i + ':' + ph);
            const base = e.costo + pisa * 10 + Math.abs(dh.w - dp.w);
            nuevos.push({ poses, uniones, usadas, costo: base, orden: base + 0.03 * cascara(todos) });
          });
        }));
      });
    });
    if (!nuevos.length) break;
    nuevos.sort((a, b) => a.orden - b.orden); haz = nuevos.slice(0, 40);
  }
  return { uniones: haz[0].uniones, raiz };
}

/* Dibujo del plano completo, visto desde arriba (mismo sentido que los planos de un ambiente) */
const COLORES = ['#FDF3D7', '#E3F0FB', '#E6F4EA', '#F1F1F1', '#F6E6F3', '#E0F2F1', '#FFE9DC', '#EDE7F6'];
export function svgConjunto(conj, { titulo = 'Plano completo', giro = 0, ancho = 1100, numeros = true } = {}) {
  const g = giro * Math.PI / 2, R = (q) => [q[0] * Math.cos(g) - q[1] * Math.sin(g), q[0] * Math.sin(g) + q[1] * Math.cos(g)];
  const A = conj.ambientes.map((a) => ({ ...a, contorno: a.contorno.map(R), puertas: a.puertas.map((p) => ({ ...p, a: R(p.a), b: R(p.b) })), ventanas: a.ventanas.map((p) => ({ ...p, a: R(p.a), b: R(p.b) })) }));
  const todos = A.flatMap((a) => a.contorno), xs = todos.map((q) => q[0]), zs = todos.map((q) => q[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), maxZ = Math.max(...zs);
  const mg = 70, k = (ancho - 2 * mg) / Math.max(maxX - minX, 1), alto = Math.round((maxZ - minZ) * k + 2 * mg + 90);
  const X = (x) => mg + (x - minX) * k, Z = (z) => mg + 60 + (z - minZ) * k;
  const pts = (c) => c.map((q) => X(q[0]).toFixed(1) + ',' + Z(q[1]).toFixed(1)).join(' ');
  const grid = []; for (let x = Math.ceil(minX); x <= maxX; x++) grid.push(`<line x1="${X(x).toFixed(1)}" y1="${Z(minZ) - 10}" x2="${X(x).toFixed(1)}" y2="${Z(maxZ) + 10}"/>`); for (let z = Math.ceil(minZ); z <= maxZ; z++) grid.push(`<line x1="${X(minX) - 10}" y1="${Z(z).toFixed(1)}" x2="${X(maxX) + 10}" y2="${Z(z).toFixed(1)}"/>`);
  const salas = A.map((a, i) => `<polygon points="${pts(a.contorno)}" fill="${COLORES[i % COLORES.length]}" stroke="#1f2a37" stroke-width="3.5" stroke-linejoin="round"/>`).join('');
  const aberturas = A.map((a) => a.ventanas.map((p) => `<line x1="${X(p.a[0]).toFixed(1)}" y1="${Z(p.a[1]).toFixed(1)}" x2="${X(p.b[0]).toFixed(1)}" y2="${Z(p.b[1]).toFixed(1)}" stroke="#1565c0" stroke-width="8" stroke-linecap="round"/>`).join('')
    + a.puertas.map((p) => `<line x1="${X(p.a[0]).toFixed(1)}" y1="${Z(p.a[1]).toFixed(1)}" x2="${X(p.b[0]).toFixed(1)}" y2="${Z(p.b[1]).toFixed(1)}" stroke="${p.paso ? '#ef6c00' : '#2e7d32'}" stroke-width="8" stroke-linecap="round"${p.paso ? ' stroke-dasharray="12 8"' : ''}/>`).join('')).join('');
  // número de cada puerta, hacia adentro de su ambiente (para elegir las uniones)
  const nums = A.map((a) => { const c = a.contorno, cx = c.reduce((t, q) => t + q[0], 0) / c.length, cz = c.reduce((t, q) => t + q[1], 0) / c.length;
    return a.puertas.map((p) => { const mx = (p.a[0] + p.b[0]) / 2, mz = (p.a[1] + p.b[1]) / 2, vx = cx - mx, vz = cz - mz, L = Math.hypot(vx, vz) || 1, tx = X(mx) + vx / L * 16, tz = Z(mz) + vz / L * 16;
      return `<circle cx="${tx.toFixed(1)}" cy="${tz.toFixed(1)}" r="9" fill="${p.unida ? '#2e7d32' : '#fff'}" stroke="#2e7d32" stroke-width="1.5"/><text x="${tx.toFixed(1)}" y="${(tz + 4).toFixed(1)}" font-size="11" font-weight="800" text-anchor="middle" fill="${p.unida ? '#fff' : '#2e7d32'}">${p.n}</text>`; }).join(''); }).join('');
  const nombres = A.map((a) => {
    const c = a.contorno; let best = null;
    const bx = c.map((q) => q[0]), bz = c.map((q) => q[1]), x0 = Math.min(...bx), x1 = Math.max(...bx), z0 = Math.min(...bz), z1 = Math.max(...bz);
    for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const q = [x0 + (x1 - x0) * i / 12, z0 + (z1 - z0) * j / 12]; if (!dentro(q, c)) continue; const dmin = Math.min(...c.map((r, t) => { const s = c[(t + 1) % c.length], L = d(r, s) || 1, tt = Math.max(0, Math.min(1, ((q[0] - r[0]) * (s[0] - r[0]) + (q[1] - r[1]) * (s[1] - r[1])) / L / L)); return d(q, [r[0] + (s[0] - r[0]) * tt, r[1] + (s[1] - r[1]) * tt]); })); if (!best || dmin > best.dmin) best = { q, dmin }; }
    const q = best ? best.q : c[0], dims = metros(x1 - x0) + ' × ' + metros(z1 - z0);
    return `<text x="${X(q[0]).toFixed(1)}" y="${Z(q[1]).toFixed(1)}" font-size="16" font-weight="800" text-anchor="middle" fill="#1f2a37">${esc(a.nombre)}</text><text x="${X(q[0]).toFixed(1)}" y="${(Z(q[1]) + 18).toFixed(1)}" font-size="13" text-anchor="middle" fill="#5b6675">${f2(a.area)} m² · ${dims}</text>`;
  }).join('');
  const barra = `<g transform="translate(${mg},${alto - 34})"><line x1="0" y1="0" x2="${k.toFixed(1)}" y2="0" stroke="#1f2a37" stroke-width="3"/><line x1="0" y1="-6" x2="0" y2="6" stroke="#1f2a37" stroke-width="2"/><line x1="${k.toFixed(1)}" y1="-6" x2="${k.toFixed(1)}" y2="6" stroke="#1f2a37" stroke-width="2"/><text x="${(k / 2).toFixed(1)}" y="20" font-size="13" text-anchor="middle" fill="#1f2a37">1 m</text></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}" width="${ancho}" height="${alto}" font-family="system-ui,Segoe UI,Roboto,sans-serif">
<rect width="100%" height="100%" fill="#ffffff"/>
<text x="${mg}" y="40" font-size="24" font-weight="800" fill="#1f2a37">${esc(titulo)}</text>
<text x="${mg}" y="64" font-size="14" fill="#5b6675">Superficie total ${f2(conj.area)} m² (sin paredes) · ${A.length} ambientes${conj.sueltos.length ? ' · ' + conj.sueltos.length + ' sin unir (al costado)' : ''}</text>
<g stroke="#eef1f5" stroke-width="1">${grid.join('')}</g>
${salas}${aberturas}${numeros ? nums : ''}${nombres}${barra}
<text x="${ancho - mg}" y="${alto - 18}" font-size="12" text-anchor="end" fill="#8a94a3">Cinta Interior · The DOM Studio Web · thedomstudioweb.github.io</text>
</svg>`;
}
