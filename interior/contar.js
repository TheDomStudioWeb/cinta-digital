/* Cinta Interior · Contador de objetos en una foto (clavos, tornillos, fósforos, y después materiales).
   Sin servicios externos: todo se calcula en el celular.
   1) Fondo: se estima el fondo de cada zona con un desenfoque grande, así una sombra o una luz despareja no molestan.
   2) Objetos: lo que se separa del fondo (más oscuro o más claro) con un umbral automático (Otsu) ajustable.
   3) Se agrupan los píxeles que se tocan (componentes conectados) y se limpia el ruido.
   4) Tamaño de un objeto: el mediano, o el del ejemplo que toque la persona. Un grupo del doble de tamaño cuenta 2
      (objetos que se tocan o se enciman).
   The DOM Studio Web */

// Imagen → datos de trabajo (lado mayor limitado para que sea rápido en el celular)
export function preparar(img, max = 1400) {
  const e = Math.min(1, max / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
  const W = Math.round((img.naturalWidth || img.width) * e), H = Math.round((img.naturalHeight || img.height) * e);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(img, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data, gris = new Float32Array(W * H), sat = new Float32Array(W * H);
  for (let i = 0, j = 0; i < d.length; i += 4, j++) {
    const r = d[i], gg = d[i + 1], b = d[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
    gris[j] = 0.299 * r + 0.587 * gg + 0.114 * b; sat[j] = mx - mn;
  }
  return { W, H, gris, sat, canvas: c };
}

// Desenfoque de caja con imagen integral (radio r), O(n)
function desenfoque(a, W, H, r) {
  const I = new Float64Array((W + 1) * (H + 1));
  for (let y = 0; y < H; y++) { let s = 0; for (let x = 0; x < W; x++) { s += a[y * W + x]; I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + s; } }
  const o = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const y0 = Math.max(0, y - r), y1 = Math.min(H, y + r + 1);
    for (let x = 0; x < W; x++) {
      const x0 = Math.max(0, x - r), x1 = Math.min(W, x + r + 1);
      o[y * W + x] = (I[y1 * (W + 1) + x1] - I[y0 * (W + 1) + x1] - I[y1 * (W + 1) + x0] + I[y0 * (W + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    }
  }
  return o;
}
function otsu(v, n) {
  const h = new Float64Array(256); let tot = 0;
  for (let i = 0; i < n; i++) { const k = Math.max(0, Math.min(255, v[i] | 0)); h[k]++; tot++; }
  let sum = 0; for (let i = 0; i < 256; i++) sum += i * h[i];
  let sB = 0, wB = 0, best = 0, t = 20;
  for (let i = 0; i < 256; i++) { wB += h[i]; if (!wB) continue; const wF = tot - wB; if (!wF) break; sB += i * h[i]; const mB = sB / wB, mF = (sum - sB) / wF, b = wB * wF * (mB - mF) ** 2; if (b > best) { best = b; t = i; } }
  return t;
}

/* Detecta los objetos. opciones: sensibilidad (0,5 a 1,5; más alto = más sensible), unidad (área de un objeto, en px) */
export function detectar(P, { sensibilidad = 1, unidad = null } = {}) {
  const { W, H, gris, sat } = P, n = W * H;
  // el fondo se estima con un desenfoque de 1/12 del lado menor: los objetos chicos desaparecen y queda la luz del fondo
  const r = Math.max(8, Math.round(Math.min(W, H) / 12));
  const fondo = desenfoque(gris, W, H, r), fondoS = desenfoque(sat, W, H, r);
  const dif = new Float32Array(n);
  for (let i = 0; i < n; i++) dif[i] = Math.min(255, Math.abs(gris[i] - fondo[i]) + 0.6 * Math.max(0, sat[i] - fondoS[i]));
  // umbral: por encima del ruido del fondo (mediana + 6 desvíos robustos), y nunca más alto que el de Otsu (que con objetos
  // de dos colores, como un fósforo con cabeza roja, separaría la cabeza del palito)
  const mu = new Float32Array(Math.min(n, 60000)); for (let i = 0; i < mu.length; i++) mu[i] = dif[Math.floor(i * n / mu.length)];
  mu.sort(); const med = mu[mu.length >> 1], dev = mu.map((v) => Math.abs(v - med)).sort((a, b) => a - b)[mu.length >> 1] * 1.4826;
  const t = Math.max(10, Math.min(otsu(dif, n), med + 6 * Math.max(dev, 1.5)) / sensibilidad);
  let m = new Uint8Array(n); for (let i = 0; i < n; i++) m[i] = dif[i] > t ? 1 : 0;
  // limpieza: apertura 3×3 (saca puntitos) y cierre (une bordes cortados)
  const erode = (a) => { const o = new Uint8Array(n); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; o[i] = a[i] && a[i - 1] && a[i + 1] && a[i - W] && a[i + W] ? 1 : 0; } return o; };
  const dilate = (a) => { const o = new Uint8Array(n); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; o[i] = a[i] || a[i - 1] || a[i + 1] || a[i - W] || a[i + W] ? 1 : 0; } return o; };
  m = dilate(erode(m)); m = erode(dilate(m));
  // componentes conectados (8 vecinos) con unión-búsqueda
  const lab = new Int32Array(n).fill(-1), par = []; const raiz = (k) => { while (par[k] !== k) { par[k] = par[par[k]]; k = par[k]; } return k; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (!m[i]) continue;
    const vec = [x > 0 ? lab[i - 1] : -1, y > 0 ? lab[i - W] : -1, y > 0 && x > 0 ? lab[i - W - 1] : -1, y > 0 && x < W - 1 ? lab[i - W + 1] : -1].filter((v) => v >= 0);
    if (!vec.length) { lab[i] = par.length; par.push(par.length); continue; }
    let r0 = raiz(vec[0]); vec.forEach((v) => { const rv = raiz(v); if (rv !== r0) { par[Math.max(rv, r0)] = Math.min(rv, r0); r0 = Math.min(rv, r0); } }); lab[i] = r0;
  }
  const C = new Map();
  for (let i = 0; i < n; i++) {
    if (lab[i] < 0) continue; const k = raiz(lab[i]); lab[i] = k;
    let c = C.get(k); if (!c) { c = { id: k, area: 0, sx: 0, sy: 0, x0: 1e9, y0: 1e9, x1: -1, y1: -1 }; C.set(k, c); }
    const x = i % W, y = (i - x) / W; c.area++; c.sx += x; c.sy += y; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
  }
  let comps = [...C.values()].map((c) => ({ id: c.id, area: c.area, x: c.sx / c.area, y: c.sy / c.area, x0: c.x0, y0: c.y0, x1: c.x1, y1: c.y1 }));
  // fuera: lo que toca el borde de la foto y es enorme (mesa, sombra de la persona) y el ruido muy chico
  const minimo = Math.max(12, n * 0.00002);
  comps = comps.filter((c) => c.area >= minimo && c.area < n * 0.25);
  // tamaño de un objeto: el del ejemplo, o el mediano de los que no son ni ruido ni grupos
  const areas = comps.map((c) => c.area).sort((a, b) => a - b);
  let u = unidad;
  if (!u && areas.length) { const med = areas[areas.length >> 1]; const sanos = areas.filter((a) => a > med * 0.4 && a < med * 1.6); u = sanos.length ? sanos[sanos.length >> 1] : med; }
  comps = comps.filter((c) => !u || c.area >= u * 0.3); // migajas: menos de un tercio de un objeto
  comps.forEach((c) => { c.k = u ? Math.max(1, Math.round(c.area / u - 0.15)) : 1; });
  return { comps, unidad: u, umbral: t, mascara: m, lab, W, H };
}

// Componente debajo de un punto (o el más cercano a menos de 'radio' píxeles)
export function tocado(R, x, y, radio = 18) {
  const i = Math.round(y) * R.W + Math.round(x), k = R.lab[i];
  let c = R.comps.find((q) => q.id === k);
  if (!c) { let best = null; R.comps.forEach((q) => { const dd = Math.hypot(q.x - x, q.y - y); if (dd < radio && (!best || dd < best.d)) best = { q, d: dd }; }); c = best && best.q; }
  return c || null;
}
