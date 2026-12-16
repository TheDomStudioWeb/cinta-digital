/* Cinta Interior · Plano por esquinas (WebXR en Android con Chrome).
   Se apunta la mira a cada esquina, donde la pared se junta con el piso, y se toca «📍 Esquina»: entre dos esquinas la
   pared es recta. Para una pared curva se toca «〰️ Curva» y se sigue la base de la pared con la mira hasta la esquina
   siguiente: se graban los puntos intermedios y se calcula el radio. Cada lado se guarda tal como se vio al marcarlo.
   Al terminar devuelve { modo: 'esquinas', segs, vc, cerrar, aberturas } (en metros, vista de arriba: x, z). */

import { aplicarRecto } from './plano.js';

export async function iniciarTrazado({ THREE, onFin, onError, recto = false }) {
  const $ = (id) => document.getElementById(id);
  const capa = $('capaT');
  let sesion;
  try { sesion = await navigator.xr.requestSession('immersive-ar', { requiredFeatures: ['hit-test', 'local'], optionalFeatures: ['dom-overlay', 'anchors'], domOverlay: { root: capa } }); }
  catch (e) { onError('No se pudo abrir la cámara AR: ' + (e.message || e)); return; }
  capa.classList.add('on');

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(devicePixelRatio); renderer.setSize(innerWidth, innerHeight); renderer.xr.enabled = true;
  renderer.domElement.style.cssText = 'position:fixed;inset:0;z-index:-1'; document.body.appendChild(renderer.domElement);
  renderer.xr.setReferenceSpaceType('local');
  const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera();
  const matRet = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const reticula = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.04, 32).rotateX(-Math.PI / 2), matRet);
  reticula.matrixAutoUpdate = false; reticula.visible = false; escena.add(reticula);
  const matL = new THREE.LineBasicMaterial({ color: 0xf5b301 });
  const huella = new THREE.Line(new THREE.BufferGeometry(), matL); escena.add(huella);
  const viva3 = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.03, gapSize: 0.02 })); escena.add(viva3);
  const grupoEsq = new THREE.Group(); escena.add(grupoEsq);
  const geoEsq = new THREE.SphereGeometry(0.018, 14, 10), matEsq = new THREE.MeshBasicMaterial({ color: 0xf5b301 });

  let fuente, fuentePuntos = null;
  try {
    await renderer.xr.setSession(sesion);
    const visor = await sesion.requestReferenceSpace('viewer');
    try { fuente = await sesion.requestHitTestSource({ space: visor, entityTypes: ['plane'] }); } catch { fuente = await sesion.requestHitTestSource({ space: visor }); }
    try { fuentePuntos = await sesion.requestHitTestSource({ space: visor, entityTypes: ['point'] }); } catch { fuentePuntos = null; }
  } catch (e) {
    try { await sesion.end(); } catch {}
    renderer.domElement.remove(); renderer.dispose(); capa.classList.remove('on');
    onError('No se pudo iniciar el plano: ' + (e && e.message || e)); return;
  }

  // ── Estado ──
  const S = { esq: [], segs: [], aberturas: [], acciones: [], curva: null, pend: null, cerrar: false, vc: null, perdido: false, retomar: 0, rot: 0, base: 0, techo: false, alto: null, antep: null, modo: 'piso' };
  // rot: giro (radianes) que se aplica a todo lo medido después de retomar, para que siga alineado con lo anterior.
  // base: primera esquina medida en el marco actual de la cámara (las anteriores quedaron en el marco viejo).
  const rot = (q, a) => [q[0] * Math.cos(a) - q[1] * Math.sin(a), q[0] * Math.sin(a) + q[1] * Math.cos(a)];
  let fuenteMira = '', puntoVisto = null;
  let punto = null, piso = null, cam = null, rumbo = 0, viva = true, recorrido = 0, ultCam = null, listo = false, quieto = false;
  const alturas = [], hist = [], altos = [], ants = []; let altoVivo = null, antVivo = null;
  const mediana = (a) => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
  const d2 = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
  const fm = (v) => (v >= 1 ? v.toFixed(2).replace('.', ',') + ' m' : Math.round(v * 100) + ' cm');
  const estado = (t, n) => { $('tVivo').textContent = t; $('tNota').textContent = n || ''; };
  // Posición actual de una esquina: la de su ancla (corregida si la cámara reajustó el mapa) o la que se marcó
  const pos = (k) => { const e = S.esq[k]; return e.M ? [e.M[12], e.M[13], e.M[14]] : e.raw; };
  const ultima = () => pos(S.esq.length - 1);
  const largoTotal = () => S.segs.reduce((t, s) => t + Math.hypot(...s.v), 0);

  function botones() {
    const n = S.esq.length;
    $('tTecho').textContent = S.techo ? '✕ Cancelar techo' : S.alto ? '↕ Techo ' + S.alto.toFixed(2).replace('.', ',') : '↕ Techo';
    $('tTecho').classList.toggle('on', S.techo);
    $('tModo').textContent = S.modo === 'techo' ? '⬆ Mira: techo' : S.modo === 'mueble' ? '🗄 Mira: mueble' : '🎯 Mira: piso';
    $('tModo').classList.toggle('alt', S.modo !== 'piso');
    $('tTrazar').textContent = S.antep !== null ? '📍 Fijar antepecho' : S.techo ? '📍 Fijar alto' : !n ? '📍 Primera esquina' : S.retomar === 1 ? '📍 Retomar en la última esquina' : S.retomar === 2 ? '📍 Punto sobre la última pared' : S.curva ? '📍 Fin de la curva' : '📍 Esquina';
    $('tCurva').textContent = S.curva ? '✕ Cancelar curva' : '〰️ Curva';
    $('tCurva').classList.toggle('on', !!S.curva);
    $('tPuerta').textContent = S.pend && S.pend.tipo === 'puerta' ? 'Puerta: otro lado' : '🚪 Puerta';
    $('tPaso').textContent = S.pend && S.pend.tipo === 'paso' ? 'Paso: otro lado' : '🚶 Paso';
    $('tVentana').textContent = S.antep !== null ? 'Saltar antepecho' : S.pend && S.pend.tipo === 'ventana' ? 'Ventana: otro lado' : '🪟 Ventana';
    $('tCerrar').textContent = S.cerrar ? '✓ Cerrado' : '⟲ Cerrar';
  }
  const vib = (p) => { try { navigator.vibrate?.(p); } catch {} };
  let pedirAncla = -1;
  $('tTrazar').onclick = () => {
    if (S.antep !== null) { // antepecho de la ventana recién marcada
      if (antVivo === null) { estado('Antepecho · —', 'Apuntá al borde de abajo de la ventana, sobre la pared, despacio'); return; }
      const v = S.aberturas[S.antep]; if (v) v.ant = Math.max(0, Math.round(antVivo * 100) / 100);
      S.antep = null; ants.length = 0; vib([20, 30, 20]); botones(); return;
    }
    if (S.techo) { // alto de techo: se fija el valor que se viene midiendo
      if (altoVivo === null) { estado('Techo · —', 'Todavía no se ve el techo: apuntá a donde la pared toca el techo, despacio'); return; }
      S.alto = Math.round(altoVivo * 100) / 100; S.techo = false; altos.length = 0; vib([20, 30, 20]); botones(); return;
    }
    if (!listo || !punto || S.cerrar) return;
    const q = punto.slice();
    if (S.retomar === 1) { // después de perder la ubicación: 1) la última esquina se vuelve a tomar desde acá
      const e = S.esq[S.esq.length - 1]; e.raw = q; e.M = null; e.a = null; pedirAncla = S.esq.length - 1; S.base = S.esq.length - 1; S.retomado = true;
      const u = S.segs[S.segs.length - 1];
      S.retomar = u && u.tipo === 'recta' && Math.hypot(...u.v) >= 0.5 ? 2 : 0; // 2) si hay una pared recta antes, se recupera también el rumbo
      vib([20, 30, 20]); botones(); redibujar(); return;
    }
    if (S.retomar === 2) { // punto sobre la última pared: su dirección vista ahora contra la que se había medido da el giro
      const a = ultima(), obs = [a[0] - q[0], a[2] - q[2]];
      if (Math.hypot(...obs) < 0.3) { estado('Más lejos', 'Apuntá a un punto de la última pared a más de 30 cm de la esquina'); return; }
      const u = S.segs[S.segs.length - 1].v; let g = Math.atan2(u[1], u[0]) - Math.atan2(obs[1], obs[0]); g = Math.atan2(Math.sin(g), Math.cos(g));
      S.rot = g; S.retomar = 0; vib([20, 30, 20]); botones(); redibujar(); return;
    }
    if (S.esq.length) {
      const a = ultima(), v = rot([q[0] - a[0], q[2] - a[2]], S.rot);
      if (Math.hypot(...v) < 0.05) return; // doble toque en la misma esquina
      if (S.curva) { S.segs.push({ tipo: 'curva', v, m: S.curva.m }); S.curva = null; }
      else S.segs.push({ tipo: 'recta', v, ...(S.retomado && S.esq.length - 1 === S.base ? { r: 1 } : {}) }); // r: primera pared después de retomar
    }
    S.esq.push({ raw: q, a: null, M: null, f: fuenteMira || 'piso' }); pedirAncla = S.esq.length - 1;
    S.acciones.push('esq'); vib(20); botones(); redibujar();
  };
  $('tModo').onclick = () => {
    S.modo = S.modo === 'piso' ? 'mueble' : S.modo === 'mueble' ? 'techo' : 'piso';
    if (S.modo === 'techo' && !S.alto) { S.modo = 'piso'; estado('Primero el alto', 'Para marcar por el techo, fijá antes el alto con ↕ Techo'); }
    hist.length = 0; vib(15); botones();
  };
  $('tCurva').onclick = () => {
    if (S.cerrar) return;
    if (S.curva) { S.curva = null; botones(); return; } // cancelar
    if (!S.esq.length) { estado('Primero marcá una esquina', 'La curva empieza en la última esquina marcada'); return; }
    S.curva = { m: [] }; vib(15); botones();
  };
  const abertura = (tipo) => {
    if (!punto || !S.esq.length) return;
    const k = S.esq.length - 1, b0 = pos(k), off = rot([punto[0] - b0[0], punto[2] - b0[2]], S.rot);
    if (!S.pend || S.pend.tipo !== tipo) S.pend = { tipo, k, a: off };
    else {
      S.aberturas.push({ tipo, k: S.pend.k, a: S.pend.a, b: rot([punto[0] - pos(S.pend.k)[0], punto[2] - pos(S.pend.k)[2]], S.rot) }); S.acciones.push('abertura'); S.pend = null;
      if (tipo === 'ventana') { S.antep = S.aberturas.length - 1; ants.length = 0; antVivo = null; } // después: a qué altura empieza la ventana
    }
    vib(15); botones();
  };
  // ↕ Techo: se apunta a donde la pared se junta con el techo; la altura es la de esa línea menos la del piso
  $('tTecho').onclick = () => {
    if (S.techo) { S.techo = false; altos.length = 0; botones(); return; }
    if (!listo || piso === null) { estado('Primero ubicate', 'Mové el celular apuntando al piso hasta que diga «Listo»'); return; }
    S.techo = true; S.curva = null; S.pend = null; altos.length = 0; altoVivo = null; vib(15); botones();
  };
  $('tPuerta').onclick = () => abertura('puerta');
  $('tPaso').onclick = () => abertura('paso'); // vano sin puerta entre dos ambientes (living y cocina, acceso y cocina)
  $('tVentana').onclick = () => { if (S.antep !== null) { S.antep = null; ants.length = 0; vib(15); botones(); return; } abertura('ventana'); };
  $('tCerrar').onclick = () => {
    if (S.cerrar) { S.cerrar = false; S.vc = null; if (S.acciones[S.acciones.length - 1] === 'cerrar') S.acciones.pop(); const u = S.segs[S.segs.length - 1]; if (u && u.cierre) S.segs.pop(); botones(); redibujar(); return; }
    if (S.esq.length < 3 && !(S.esq.length >= 2 && S.curva)) { estado('Faltan esquinas', 'Marcá al menos 3 esquinas para cerrar el plano'); return; }
    const a = ultima(), b = pos(0), v = rot([b[0] - a[0], b[2] - a[2]], S.rot);
    if (S.curva) { S.segs.push({ tipo: 'curva', v, m: S.curva.m, cierre: true }); S.curva = null; S.vc = null; } // la última pared, curva, llega a la primera esquina
    else S.vc = S.retomado ? null : v; // si se perdió la ubicación en el camino, la primera esquina ya no es confiable: se cierra por geometría
    S.cerrar = true; S.acciones.push('cerrar'); vib([20, 40, 20]); botones(); redibujar();
  };
  $('tDeshacer').onclick = () => {
    if (S.antep !== null) { S.antep = null; ants.length = 0; botones(); return; }
    if (S.pend) { S.pend = null; botones(); return; }
    if (S.curva) { S.curva = null; botones(); return; }
    const a = S.acciones.pop();
    if (a === 'abertura') S.aberturas.pop();
    else if (a === 'cerrar') { S.cerrar = false; S.vc = null; const u = S.segs[S.segs.length - 1]; if (u && u.cierre) S.segs.pop(); }
    else if (a === 'esq') { S.esq.pop(); if (S.segs.length >= S.esq.length && S.esq.length) S.segs.pop(); if (!S.esq.length) S.segs.length = 0; }
    // Si se deshace hasta antes de donde se retomó, esas esquinas son de la ubicación vieja: hay que retomar de nuevo
    // en la última que queda (si no, las paredes nuevas salen giradas respecto de las viejas).
    if (a === 'esq' && S.base > 0 && S.esq.length && S.esq.length - 1 < S.base) { S.base = S.esq.length - 1; S.retomar = 1; S.curva = null; S.pend = null; }
    botones(); redibujar();
  };
  $('tSalir').onclick = () => { if (viva) terminar(); };
  botones();

  // ── Dibujo en la cámara: esquinas y paredes sobre el piso ──
  function redibujar() {
    grupoEsq.clear();
    const pts = [];
    S.esq.forEach((_, k) => { if (k < S.base) return; const q = pos(k); const s = new THREE.Mesh(geoEsq, matEsq); s.position.set(...q); grupoEsq.add(s); });
    // paredes: de cada esquina a la siguiente (las curvas con sus puntos)
    S.segs.forEach((s, i) => {
      if (i >= S.esq.length || i < S.base) return; const a = pos(i);
      pts.push(new THREE.Vector3(a[0], a[1] + 0.005, a[2]));
      (s.m || []).forEach((q) => pts.push(new THREE.Vector3(a[0] + q[0], a[1] + 0.005, a[2] + q[1])));
    });
    if (S.esq.length) { const u = S.cerrar ? pos(0) : ultima(); pts.push(new THREE.Vector3(u[0], u[1] + 0.005, u[2])); }
    huella.geometry.setFromPoints(pts);
  }

  // ── Minimapa (vista de arriba) ──
  const mini = $('tMini'), mx = mini.getContext('2d');
  function dibujarMini() {
    const W = mini.width = mini.clientWidth * devicePixelRatio, H = mini.height = mini.clientHeight * devicePixelRatio;
    mx.clearRect(0, 0, W, H); mx.fillStyle = 'rgba(14,17,22,.78)'; mx.fillRect(0, 0, W, H);
    // Todo se dibuja con lo guardado (lados ya corregidos de rumbo), empezando en la primera esquina
    const n = S.esq.length, V = [[0, 0]];
    // En replanteo el mapa se dibuja a 90°, igual que va a salir el plano: así una pérdida de ubicación no lo enreda
    let vs = S.segs.filter((s) => !s.cierre), dRec = 0;
    if (recto && vs.length) { const C = vs.map((s) => ({ tipo: s.tipo, v: s.v.slice(), m: (s.m || []).map((q) => q.slice()), ...(s.r ? { r: 1 } : {}) })); try { aplicarRecto(C); vs = C; dRec = C[C.length - 1].delta || 0; } catch {} }
    vs.forEach((s) => V.push([V[V.length - 1][0] + s.v[0], V[V.length - 1][1] + s.v[1]]));
    const ult = V[Math.min(V.length, n) - 1] || [0, 0], a0 = n ? ultima() : null;
    const rel = (q) => { const r = rot([q[0] - a0[0], q[1] - a0[2]], S.rot + dRec); return [ult[0] + r[0], ult[1] + r[1]]; };
    const vivo = n && punto && !S.retomar ? rel([punto[0], punto[2]]) : null, yo = n && cam ? rel(cam) : cam;
    const todos = V.slice(0, Math.max(1, n)).slice(); if (S.curva) S.curva.m.forEach((q) => todos.push([ult[0] + q[0], ult[1] + q[1]]));
    if (yo) todos.push(yo); if (vivo) todos.push(vivo); if (!n && punto) todos.push([punto[0], punto[2]]);
    if (!todos.length) return;
    const x0 = Math.min(...todos.map((p) => p[0])), x1 = Math.max(...todos.map((p) => p[0])), z0 = Math.min(...todos.map((p) => p[1])), z1 = Math.max(...todos.map((p) => p[1]));
    const lado = Math.max(x1 - x0, z1 - z0, 2), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, m = 14 * devicePixelRatio, k = (Math.min(W, H) - 2 * m) / lado;
    const X = (x) => W / 2 + (x - cx) * k, Z = (z) => H / 2 + (z - cz) * k;
    mx.lineJoin = mx.lineCap = 'round'; mx.strokeStyle = '#f5b301'; mx.lineWidth = 3 * devicePixelRatio;
    const linea = (a, mids, b) => { mx.beginPath(); mx.moveTo(X(a[0]), Z(a[1])); (mids || []).forEach((q) => mx.lineTo(X(a[0] + q[0]), Z(a[1] + q[1]))); if (b) mx.lineTo(X(b[0]), Z(b[1])); mx.stroke(); };
    S.segs.forEach((s, i) => { if (s.cierre) linea(V[i], s.m, V[0]); else if (i + 1 < V.length) linea(V[i], s.m, V[i + 1]); });
    if (S.cerrar && !S.segs.some((s) => s.cierre) && n) linea(ult, null, V[0]);
    if (S.curva && n) linea(ult, S.curva.m, vivo);
    else if (n && vivo && !S.cerrar) { mx.setLineDash([4 * devicePixelRatio, 4 * devicePixelRatio]); mx.strokeStyle = '#fff'; mx.lineWidth = 2 * devicePixelRatio; linea(ult, null, vivo); mx.setLineDash([]); }
    S.aberturas.forEach((a) => { const b0 = V[a.k]; if (!b0) return; mx.strokeStyle = a.tipo === 'puerta' ? '#3ecf8e' : a.tipo === 'paso' ? '#ff9800' : '#4aa3ff'; mx.lineWidth = 6 * devicePixelRatio; mx.beginPath(); mx.moveTo(X(b0[0] + a.a[0]), Z(b0[1] + a.a[1])); mx.lineTo(X(b0[0] + a.b[0]), Z(b0[1] + a.b[1])); mx.stroke(); });
    V.slice(0, n).forEach((q, i) => { mx.fillStyle = i ? '#f5b301' : '#3ecf8e'; mx.beginPath(); mx.arc(X(q[0]), Z(q[1]), (i === n - 1 ? 6 : 4) * devicePixelRatio, 0, 7); mx.fill(); });
    if (yo) { // vos, con la dirección hacia donde mirás
      const px = X(yo[0]), pz = Z(yo[1]), r = 6 * devicePixelRatio, ru = rumbo + (n ? S.rot + dRec : 0);
      mx.fillStyle = '#fff'; mx.beginPath(); mx.moveTo(px + Math.sin(ru) * r * 2, pz - Math.cos(ru) * r * 2); mx.lineTo(px + Math.sin(ru + 2.5) * r, pz - Math.cos(ru + 2.5) * r); mx.lineTo(px + Math.sin(ru - 2.5) * r, pz - Math.cos(ru - 2.5) * r); mx.closePath(); mx.fill();
    }
    if (vivo) { mx.strokeStyle = '#fff'; mx.lineWidth = 2 * devicePixelRatio; mx.beginPath(); mx.arc(X(vivo[0]), Z(vivo[1]), 4 * devicePixelRatio, 0, 7); mx.stroke(); }
    mx.fillStyle = '#e8edf3'; mx.fillRect(m, H - m, k, 2 * devicePixelRatio); mx.font = `${10 * devicePixelRatio}px system-ui`; mx.fillText('1 m', m, H - m - 4 * devicePixelRatio);
  }
  let ultMini = 0;

  renderer.setAnimationLoop((t, frame) => {
    if (!frame || !viva) return;
    const ref = renderer.xr.getReferenceSpace(), vp = frame.getViewerPose(ref);
    if (!vp || vp.emulatedPosition) {
      if (!S.perdido) S.perdidas = (S.perdidas || 0) + 1;
      S.perdido = true; quieto = false; hist.length = 0;
      // Al perder la ubicación, el celular puede reubicarse corrido o girado: hay que volver a tomar la última esquina
      if (S.esq.length && !S.cerrar && !S.retomar) { S.retomar = 1; S.curva = null; S.pend = null; botones(); }
      estado('Se perdió la ubicación', 'Volvé a la última esquina marcada, con la cámara destapada'); renderer.render(escena, camara); return;
    }
    S.perdido = false;
    // Anclas de las esquinas: si la cámara reajusta su mapa, la esquina se corrige (un salto de más de 30 cm se ignora)
    let movio = false;
    S.esq.forEach((e) => {
      if (!e.a) return; let ps; try { ps = frame.getPose(e.a.anchorSpace, ref); } catch { ps = null; } if (!ps) return;
      const M = ps.transform.matrix, prev = e.M ? [e.M[12], e.M[13], e.M[14]] : e.raw, sal = Math.hypot(M[12] - prev[0], M[13] - prev[1], M[14] - prev[2]);
      if (sal > 0.002 && sal < 0.3) { e.M = Array.from(M); movio = true; }
    });
    if (movio) redibujar();

    const M = vp.transform.matrix; cam = [M[12], M[14]]; rumbo = Math.atan2(-M[8], M[10]);
    if (ultCam) { const dm = Math.hypot(M[12] - ultCam[0], M[13] - ultCam[1], M[14] - ultCam[2]); if (dm < 0.2) recorrido += dm; } ultCam = [M[12], M[13], M[14]];

    // El piso: la superficie horizontal más baja, a plomo y a la altura mediana de lo visto
    const hits = frame.getHitTestResults(fuente), hitsP = fuentePuntos ? frame.getHitTestResults(fuentePuntos) : [];
    if (hits.length) {
      const H = hits[0].getPose(ref).transform.matrix;
      if (Math.abs(H[5]) > 0.94) {
        const y = H[13];
        if (piso !== null && y < piso - 0.15) alturas.length = 0;
        if (piso === null || y < piso + 0.15 || !alturas.length) { alturas.push(y); if (alturas.length > 60) alturas.shift(); piso = mediana(alturas); }
      }
    }
    listo = listo || (piso !== null && recorrido > 0.3);
    // ↕ Techo: el punto donde la mira toca la pared (plano vertical) o el techo (plano horizontal mirando hacia abajo)
    // Antepecho: altura del borde de abajo de la ventana (sobre la pared); una vidriera hasta el piso da 0
    if (S.antep !== null && piso !== null) {
      let y = null;
      for (const h of hits) { const H = h.getPose(ref).transform.matrix; if (Math.abs(H[5]) < 0.35 || (H[5] > 0.94 && Math.abs(H[13] - piso) < 0.05)) { y = H[13]; break; } }
      if (y === null && hitsP.length) y = hitsP[0].getPose(ref).transform.position.y;
      const a = y === null ? null : y - piso;
      if (a !== null && a > -0.05 && a < 1.8) { ants.push(Math.max(0, a)); if (ants.length > 15) ants.shift(); }
      antVivo = ants.length >= 5 ? mediana(ants) : null;
    }
    if (S.techo && piso !== null) {
      let y = null;
      // Primero, por geometría: la línea de la cámara cortada con las paredes ya marcadas (verticales, entre dos esquinas).
      // No necesita que la cámara «vea» el techo: se puede apuntar a la línea de arriba de la pared de enfrente desde lejos,
      // sin levantar tanto el celular (mirar al techo liso hace perder la ubicación).
      const o = [M[12], M[13], M[14]], dd = [-M[8], -M[9], -M[10]]; let mejor = null;
      for (let k = Math.max(S.base, 1); k < S.esq.length; k++) {
        const a = pos(k - 1), b = pos(k), ux = b[0] - a[0], uz = b[2] - a[2], L = Math.hypot(ux, uz); if (L < 0.4) continue;
        const nx = -uz / L, nz = ux / L, den = nx * dd[0] + nz * dd[2]; if (Math.abs(den) < 0.15) continue;
        const tt = (nx * (a[0] - o[0]) + nz * (a[2] - o[2])) / den; if (tt < 0.5 || tt > 12) continue;
        const q = [o[0] + dd[0] * tt, o[1] + dd[1] * tt, o[2] + dd[2] * tt], s = ((q[0] - a[0]) * ux + (q[2] - a[2]) * uz) / (L * L);
        if (s < 0.05 || s > 0.95) continue;
        if (!mejor || tt < mejor.tt) mejor = { tt, y: q[1] };
      }
      if (mejor) y = mejor.y;
      if (y === null) for (const h of hits) { const H = h.getPose(ref).transform.matrix; if (Math.abs(H[5]) < 0.35 || H[5] < -0.9) { y = H[13]; break; } }
      if (y === null && hitsP.length) y = hitsP[0].getPose(ref).transform.position.y;
      const a = y === null ? null : y - piso;
      if (a !== null && a > 1.8 && a < 6) { altos.push(a); if (altos.length > 20) altos.shift(); }
      altoVivo = altos.length >= 5 ? mediana(altos) : null;
    }
    // La mira siempre sobre el piso: la línea de la cámara cortada con el plano del piso. Así se marca la esquina justo
    // donde la pared toca el piso, aunque haya un mueble o un zócalo, y la mira no salta a una mesa.
    punto = null; let sobrePiso = false; fuenteMira = ''; puntoVisto = null;
    if (piso !== null) {
      const o = [M[12], M[13], M[14]], dd = [-M[8], -M[9], -M[10]];
      if (dd[1] < -0.12) { const tt = (piso - o[1]) / dd[1]; if (tt > 0.15 && tt < 10) { punto = [o[0] + dd[0] * tt, piso, o[2] + dd[2] * tt]; sobrePiso = true; } }
      if (S.modo === 'techo' && S.alto && !S.techo && S.antep === null) {
        // Por el techo: la línea de la cámara cortada con el plano del techo (piso + alto), bajada a plomo al piso.
        punto = null; sobrePiso = false;
        if (dd[1] > 0.08) { const yT = piso + S.alto, tt = (yT - o[1]) / dd[1]; if (tt > 0.3 && tt < 10) { punto = [o[0] + dd[0] * tt, piso, o[2] + dd[2] * tt]; sobrePiso = true; fuenteMira = 'techo'; puntoVisto = [punto[0], yT - 0.01, punto[2]]; } }
      } else if (S.modo === 'mueble' && !S.techo && S.antep === null) {
        // Sobre un mueble: solo el punto que la cámara toca de verdad (mesada o pared por encima del mueble), bajado a plomo.
        // No se usa el piso: si no hay superficie, no hay mira (mejor nada que una esquina inventada).
        punto = null; sobrePiso = false;
        if (hits.length) {
          const H = hits[0].getPose(ref).transform.matrix, hp = [H[12], H[13], H[14]];
          const pared = Math.abs(H[5]) < 0.35 && hp[1] > piso + 0.6, mesada = H[5] > 0.9 && hp[1] > piso + 0.4 && hp[1] < piso + 1.4;
          if (pared || mesada) { punto = [hp[0], piso, hp[2]]; sobrePiso = true; fuenteMira = pared ? 'pared' : 'mesada'; puntoVisto = hp; }
        }
        // Si todavía no detectó la mesada como superficie, sirve un punto suelto (textura) que esté a la altura de un mueble
        if (!punto && hitsP.length) {
          const q = hitsP[0].getPose(ref).transform.position;
          if (q.y > piso + 0.4 && q.y < piso + 2.2 && Math.hypot(q.x - o[0], q.y - o[1], q.z - o[2]) < 5) { punto = [q.x, piso, q.z]; sobrePiso = true; fuenteMira = 'mesada'; puntoVisto = [q.x, q.y, q.z]; }
        }
      }
    }
    const modoEsp = (S.modo === 'techo' && S.alto || S.modo === 'mueble') && !S.techo && S.antep === null;
    if (modoEsp) { /* en mueble o techo no hay mira de repuesto: solo el punto bajado a plomo */ }
    else if (!punto && hits.length) { const p = hits[0].getPose(ref).transform.position; punto = [p.x, p.y, p.z]; }
    else if (!punto && hitsP.length) { const p = hitsP[0].getPose(ref).transform.position; punto = [p.x, p.y, p.z]; }
    // Mano firme: promedio del último tercio de segundo si el vaivén es menor a 5 mm
    if (punto) {
      const u = hist[hist.length - 1]; if (u && d2(u.q, punto) > 0.03) hist.length = 0;
      hist.push({ t, q: punto.slice() }); while (hist.length && t - hist[0].t > 350) hist.shift();
      const pr = [0, 1, 2].map((c) => hist.reduce((s, h) => s + h.q[c], 0) / hist.length);
      quieto = hist.length >= 6 && hist.every((h) => d2(h.q, pr) < 0.005); if (quieto) punto = pr;
      reticula.visible = true; reticula.matrix.identity(); if (puntoVisto) { if (fuenteMira === 'techo') reticula.matrix.makeRotationX(Math.PI); else if (fuenteMira === 'pared') reticula.matrix.makeRotationX(Math.PI / 2); reticula.matrix.setPosition(puntoVisto[0], puntoVisto[1], puntoVisto[2]); } else reticula.matrix.setPosition(punto[0], punto[1] + 0.003, punto[2]);
      matRet.color.set(quieto ? 0x3ddc84 : 0xffffff);
    } else { hist.length = 0; quieto = false; reticula.visible = false; }
    $('tMira').className = !punto ? 'sin' : quieto && listo ? 'ok' : sobrePiso ? '' : 'est';

    // Curva en curso: un punto cada 3 cm, respecto de la esquina donde empezó
    if (S.curva && punto && S.esq.length) {
      const a = ultima(), off = rot([punto[0] - a[0], punto[2] - a[2]], S.rot), u = S.curva.m[S.curva.m.length - 1];
      if (!u || Math.hypot(off[0] - u[0], off[1] - u[1]) >= 0.03) { if (!u || Math.hypot(off[0] - u[0], off[1] - u[1]) < 0.6) S.curva.m.push(off); }
    }
    // Línea viva desde la última esquina hasta la mira
    if (S.esq.length && punto && !S.cerrar && !S.curva) { const a = ultima(); viva3.visible = true; viva3.geometry.setFromPoints([new THREE.Vector3(a[0], a[1] + 0.005, a[2]), new THREE.Vector3(punto[0], punto[1] + 0.005, punto[2])]); viva3.computeLineDistances(); }
    else viva3.visible = false;

    // Crear el ancla de la esquina recién marcada
    if (pedirAncla >= 0) {
      const e = S.esq[pedirAncla]; pedirAncla = -1;
      try { frame.createAnchor?.(new XRRigidTransform({ x: e.raw[0], y: e.raw[1], z: e.raw[2] }), ref)?.then((a) => { if (viva && S.esq.includes(e)) e.a = a; }).catch(() => {}); } catch {}
    }

    // Mensajes
    const n = S.esq.length;
    if (S.antep !== null) estado('Antepecho · ' + (antVivo === null ? '—' : fm(antVivo)), antVivo === null ? 'Apuntá al borde de abajo de la ventana, sobre la pared (o al piso si llega hasta abajo)' : 'Si el número se queda quieto, tocá 📍 Fijar antepecho. Si no hace falta, «Saltar antepecho»');
    else if (S.techo) estado('Techo · ' + (altoVivo === null ? '—' : fm(altoVivo)), altoVivo === null ? (S.esq.length - S.base >= 2 ? 'Alejate de la última pared marcada y apuntá a su línea de arriba (donde toca el techo), sin mirar el techo' : 'Marcá primero dos esquinas: el alto se mide sobre esa pared, apuntando a su línea de arriba') : 'Si el número se queda quieto, tocá 📍 Fijar alto');
    else if (!listo) estado('Ubicándose… ' + Math.min(99, Math.round(recorrido / 0.3 * 100)) + ' %', 'Mové el celular de lado a lado apuntando al piso');
    else if (S.retomar === 1) estado('Retomar · paso 1 de 2', 'Se perdió la ubicación. Apuntá a la última esquina que marcaste (punto amarillo del mapa) y tocá 📍');
    else if (S.retomar === 2) estado('Retomar · paso 2 de 2', 'Ahora apuntá a la base de la última pared, lo más lejos posible de esa esquina (hacia la anterior), y tocá 📍. Así se recupera el rumbo');
    else if (S.pend) estado(S.pend.tipo === 'puerta' ? 'Puerta' : S.pend.tipo === 'paso' ? 'Paso' : 'Ventana', 'Apuntá al otro lado y tocá de nuevo');
    else if (S.cerrar) estado('Plano cerrado · ' + fm(largoTotal() + (S.vc ? Math.hypot(...S.vc) : 0)), 'Tocá Terminar para ver el plano con sus medidas');
    else if (!n) estado(punto ? 'Listo' : 'Buscando el piso…', punto ? (fuenteMira === 'techo' ? 'Mira en el techo: apuntá a la esquina de arriba, donde las paredes tocan el techo, y tocá 📍 Primera esquina' : 'Apuntá a una esquina, donde la pared toca el piso (o, con el alto fijado, donde toca el techo), y tocá 📍 Primera esquina') : 'Mové el celular apuntando al piso');
    else if (S.curva) { let L = 0; const mm = S.curva.m; for (let i = 1; i < mm.length; i++) L += Math.hypot(mm[i][0] - mm[i - 1][0], mm[i][1] - mm[i - 1][1]); estado('Curva · ' + fm(L), 'Seguí la base de la pared curva con la mira y tocá 📍 al llegar a la esquina'); }
    else if (punto) { const a = ultima(); estado('Pared ' + n + ' · ' + fm(d2(a, punto)), (quieto ? 'firme ✓ · ' : '') + (fuenteMira === 'techo' ? 'Mira en el techo (se baja a plomo al piso) · ' : fuenteMira === 'mesada' ? 'Mira sobre la mesada (se baja a plomo al piso) · ' : fuenteMira === 'pared' ? 'Mira sobre la pared (se baja a plomo al piso) · ' : '') + 'Apuntá a la próxima esquina y tocá 📍. Si la pared es curva, tocá 〰️ Curva antes de recorrerla'); }
    else estado('—', S.modo === 'mueble' ? 'Mira: mueble · apuntá a la mesada o a la pared por encima del mueble' : S.modo === 'techo' ? 'Mira: techo · apuntá al rincón donde las paredes tocan el techo' : 'Apuntá al piso');

    renderer.render(escena, camara);
    if (t - ultMini > 120) { ultMini = t; dibujarMini(); }
  });

  // Resultado: se calcula antes de cerrar la cámara, con las esquinas corregidas por sus anclas
  let entregado = false;
  function entregar() {
    if (entregado) return; entregado = true;
    const segs = S.segs.filter((s) => !s.cierre).map((s) => ({ tipo: s.tipo, v: s.v, ...(s.r ? { r: 1 } : {}), ...(s.tipo === 'curva' ? { m: s.m } : {}) }));
    const cierreCurvo = S.segs.find((s) => s.cierre);
    if (cierreCurvo) segs.push({ tipo: 'curva', v: cierreCurvo.v, m: cierreCurvo.m });
    onFin({ modo: 'esquinas', segs, vc: cierreCurvo ? null : S.vc, cerrar: S.cerrar && !cierreCurvo, cierreCurvo: !!cierreCurvo, aberturas: S.aberturas, fuentes: S.esq.map((e) => e.f || 'piso'), perdidas: S.perdidas || 0, ...(S.alto ? { alto: S.alto } : {}) });
  }
  function terminar() { viva = false; renderer.setAnimationLoop(null); entregar(); try { sesion.end(); } catch {} }
  sesion.addEventListener('end', () => {
    viva = false; renderer.setAnimationLoop(null); capa.classList.remove('on'); entregar();
    setTimeout(() => { try { renderer.domElement.remove(); renderer.dispose(); } catch {} }, 0);
  });
}
