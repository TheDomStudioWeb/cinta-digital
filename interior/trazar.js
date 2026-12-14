/* Cinta Interior · Trazar plano caminando (WebXR en Android con Chrome).
   Se apunta la mira a la base de la pared (donde se junta con el piso) y se camina siguiéndola: la app toma un punto cada 3 cm
   y dibuja el plano visto desde arriba en un minimapa. Al terminar devuelve { tramos, aberturas, cerrar } en metros (x, z). */

export async function iniciarTrazado({ THREE, onFin, onError }) {
  const $ = (id) => document.getElementById(id);
  const capa = $('capaT');
  let sesion;
  try { sesion = await navigator.xr.requestSession('immersive-ar', { requiredFeatures: ['hit-test', 'local'], optionalFeatures: ['dom-overlay'], domOverlay: { root: capa } }); }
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
  // Huella del trazo sobre el piso (se ve en la cámara)
  const huella = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xf5b301 })); escena.add(huella);

  let fuente;
  try {
    await renderer.xr.setSession(sesion);
    const visor = await sesion.requestReferenceSpace('viewer');
    try { fuente = await sesion.requestHitTestSource({ space: visor, entityTypes: ['plane', 'point'] }); }
    catch { fuente = await sesion.requestHitTestSource({ space: visor }); }
  } catch (e) {
    try { await sesion.end(); } catch {}
    renderer.domElement.remove(); renderer.dispose(); capa.classList.remove('on');
    onError('No se pudo iniciar el trazado: ' + (e && e.message || e)); return;
  }

  // ── Estado ──
  const S = { tramos: [], tramos3: [], aberturas: [], acciones: [], trazando: false, cerrar: false, pend: null, perdido: false };
  let punto = null, punto3 = null, plano = null, ultMatriz = null, cam = null, rumbo = 0, saltos = 0;
  const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const largoTotal = () => S.tramos.reduce((t, tr) => { for (let i = 1; i < tr.length; i++) t += d2(tr[i - 1], tr[i]); return t; }, 0);
  const fm = (v) => (v >= 1 ? v.toFixed(2).replace('.', ',') + ' m' : Math.round(v * 100) + ' cm');
  const estado = (t, n) => { $('tVivo').textContent = t; $('tNota').textContent = n || ''; };

  function botones() {
    $('tTrazar').textContent = S.trazando ? '⏸ Pausar' : S.tramos.length ? '● Seguir trazando' : '● Empezar a trazar';
    $('tTrazar').className = S.trazando ? 'bPausa' : 'bP';
    $('tPuerta').textContent = S.pend && S.pend.tipo === 'puerta' ? 'Puerta: otro lado' : '🚪 Puerta';
    $('tVentana').textContent = S.pend && S.pend.tipo === 'ventana' ? 'Ventana: otro lado' : '🪟 Ventana';
    $('tCerrar').textContent = S.cerrar ? '✓ Cerrado' : '⟲ Cerrar plano';
  }
  $('tTrazar').onclick = () => {
    if (S.perdido) return;
    S.trazando = !S.trazando;
    if (S.trazando) { S.tramos.push([]); S.tramos3.push([]); S.acciones.push('tramo'); S.cerrar = false; }
    else { const u = S.tramos.length - 1; if (u >= 0 && S.tramos[u].length < 2) { S.tramos.pop(); S.tramos3.pop(); S.acciones.pop(); } }
    try { navigator.vibrate?.(20); } catch {} botones();
  };
  const abertura = (tipo) => {
    if (!punto) return;
    if (!S.pend || S.pend.tipo !== tipo) { S.pend = { tipo, a: punto.slice() }; }
    else { S.aberturas.push({ tipo, a: S.pend.a, b: punto.slice() }); S.acciones.push('abertura'); S.pend = null; }
    try { navigator.vibrate?.(15); } catch {} botones();
  };
  $('tPuerta').onclick = () => abertura('puerta');
  $('tVentana').onclick = () => abertura('ventana');
  $('tCerrar').onclick = () => { if (!S.tramos.length) return; S.trazando = false; S.cerrar = !S.cerrar; botones(); };
  $('tDeshacer').onclick = () => {
    if (S.pend) { S.pend = null; botones(); return; }
    S.trazando = false; const a = S.acciones.pop();
    if (a === 'abertura') S.aberturas.pop(); else if (a === 'tramo') { S.tramos.pop(); S.tramos3.pop(); }
    S.cerrar = false; botones();
  };
  $('tSalir').onclick = () => sesion.end();
  botones();

  // ── Minimapa (vista de arriba) ──
  const mini = $('tMini'), mx = mini.getContext('2d');
  function dibujarMini() {
    const W = mini.width = mini.clientWidth * devicePixelRatio, H = mini.height = mini.clientHeight * devicePixelRatio;
    mx.clearRect(0, 0, W, H); mx.fillStyle = 'rgba(14,17,22,.78)'; mx.fillRect(0, 0, W, H);
    const todos = S.tramos.flat().concat(S.aberturas.flatMap((a) => [a.a, a.b])); if (cam) todos.push(cam); if (punto) todos.push(punto);
    if (!todos.length) return;
    let x0 = Math.min(...todos.map((p) => p[0])), x1 = Math.max(...todos.map((p) => p[0])), z0 = Math.min(...todos.map((p) => p[1])), z1 = Math.max(...todos.map((p) => p[1]));
    const lado = Math.max(x1 - x0, z1 - z0, 2), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, m = 14 * devicePixelRatio, k = (Math.min(W, H) - 2 * m) / lado;
    const X = (x) => W / 2 + (x - cx) * k, Z = (z) => H / 2 + (z - cz) * k;
    mx.lineJoin = mx.lineCap = 'round';
    S.tramos.forEach((tr, i) => {
      if (tr.length < 2) return; mx.strokeStyle = '#f5b301'; mx.lineWidth = 3 * devicePixelRatio; mx.beginPath();
      tr.forEach((p, j) => (j ? mx.lineTo(X(p[0]), Z(p[1])) : mx.moveTo(X(p[0]), Z(p[1])))); mx.stroke();
    });
    if (S.cerrar && S.tramos.length) { const a = S.tramos[S.tramos.length - 1], b = S.tramos[0]; if (a.length && b.length) { mx.setLineDash([4, 4]); mx.beginPath(); mx.moveTo(X(a[a.length - 1][0]), Z(a[a.length - 1][1])); mx.lineTo(X(b[0][0]), Z(b[0][1])); mx.stroke(); mx.setLineDash([]); } }
    S.aberturas.forEach((a) => { mx.strokeStyle = a.tipo === 'puerta' ? '#3ecf8e' : '#4aa3ff'; mx.lineWidth = 6 * devicePixelRatio; mx.beginPath(); mx.moveTo(X(a.a[0]), Z(a.a[1])); mx.lineTo(X(a.b[0]), Z(a.b[1])); mx.stroke(); });
    if (cam) { // vos, con la dirección hacia donde mirás
      const px = X(cam[0]), pz = Z(cam[1]), r = 6 * devicePixelRatio;
      mx.fillStyle = '#fff'; mx.beginPath(); mx.moveTo(px + Math.sin(rumbo) * r * 2, pz - Math.cos(rumbo) * r * 2); mx.lineTo(px + Math.sin(rumbo + 2.5) * r, pz - Math.cos(rumbo + 2.5) * r); mx.lineTo(px + Math.sin(rumbo - 2.5) * r, pz - Math.cos(rumbo - 2.5) * r); mx.closePath(); mx.fill();
    }
    if (punto) { mx.strokeStyle = '#fff'; mx.lineWidth = 2 * devicePixelRatio; mx.beginPath(); mx.arc(X(punto[0]), Z(punto[1]), 4 * devicePixelRatio, 0, 7); mx.stroke(); }
    // escala de 1 m
    mx.fillStyle = '#e8edf3'; mx.fillRect(m, H - m, k, 2 * devicePixelRatio); mx.font = `${10 * devicePixelRatio}px system-ui`; mx.fillText('1 m', m, H - m - 4 * devicePixelRatio);
  }
  let ultMini = 0;

  renderer.setAnimationLoop((t, frame) => {
    if (!frame) return;
    const ref = renderer.xr.getReferenceSpace(), vp = frame.getViewerPose(ref);
    // Ubicación del teléfono: si se pierde (cámara tapada, movimiento brusco), se pausa
    if (!vp || vp.emulatedPosition) {
      if (!S.perdido) { S.perdido = true; if (S.trazando) { S.trazando = false; botones(); } }
      estado('Se perdió la ubicación', 'Volvé despacio a donde dejaste de trazar, con la cámara destapada'); renderer.render(escena, camara); return;
    }
    if (S.perdido) { S.perdido = false; }
    const M = vp.transform.matrix; cam = [M[12], M[14]]; rumbo = Math.atan2(-M[8], M[10]); // hacia donde apunta la cámara, visto de arriba
    const hits = frame.getHitTestResults(fuente); let estimado = false;
    if (hits.length) {
      const pose = hits[0].getPose(ref), H = pose.transform.matrix, p = pose.transform.position;
      punto3 = [p.x, p.y, p.z]; punto = [p.x, p.z]; ultMatriz = Array.from(H);
      if (Math.abs(H[5]) > 0.85) plano = { p: punto3.slice(), n: [H[4], H[5], H[6]] }; // se recuerda el piso
      reticula.visible = true; reticula.matrix.fromArray(H); matRet.color.set(0xffffff);
    } else if (plano) { // piso liso: se sigue sobre el piso recordado
      const o = [M[12], M[13], M[14]], dd = [-M[8], -M[9], -M[10]], n = plano.n, den = n[0] * dd[0] + n[1] * dd[1] + n[2] * dd[2];
      const tt = Math.abs(den) > 0.15 ? (n[0] * (plano.p[0] - o[0]) + n[1] * (plano.p[1] - o[1]) + n[2] * (plano.p[2] - o[2])) / den : -1;
      if (tt > 0.15 && tt < 8) { punto3 = [o[0] + dd[0] * tt, o[1] + dd[1] * tt, o[2] + dd[2] * tt]; punto = [punto3[0], punto3[2]]; estimado = true; reticula.visible = true; if (ultMatriz) { reticula.matrix.fromArray(ultMatriz); reticula.matrix.setPosition(...punto3); } matRet.color.set(0xf5b301); }
      else { punto = punto3 = null; reticula.visible = false; }
    } else { punto = punto3 = null; reticula.visible = false; }
    $('tMira').className = punto ? (estimado ? 'est' : '') : 'sin';

    // Grabar: un punto cada 3 cm; saltos de más de 60 cm se descartan (mira que «saltó» a otra superficie)
    if (S.trazando && punto) {
      const tr = S.tramos[S.tramos.length - 1], tr3 = S.tramos3[S.tramos3.length - 1], ult = tr[tr.length - 1];
      if (!ult) { tr.push(punto.slice()); tr3.push(punto3.slice()); }
      else { const dd = d2(ult, punto); if (dd > 0.6) saltos++; else if (dd >= 0.03) { tr.push(punto.slice()); tr3.push(punto3.slice()); saltos = 0; } }
      if (tr3.length > 1) huella.geometry.setFromPoints(S.tramos3.flat().map((q) => new THREE.Vector3(q[0], q[1] + 0.005, q[2])));
    }
    if (S.trazando) estado('Trazando · ' + fm(largoTotal()), saltos > 10 ? 'La mira saltó lejos: volvé a apuntar a la base de la pared, cerca de donde venías' : punto ? (estimado ? 'Piso liso: sigo sobre el piso recordado' : 'Caminá despacio siguiendo la base de la pared') : 'Apuntá a la base de la pared');
    else if (S.cerrar) estado('Plano cerrado · ' + fm(largoTotal()), 'Tocá Terminar para ver el plano con sus medidas');
    else estado(S.tramos.length ? 'En pausa · ' + fm(largoTotal()) : (punto ? 'Listo' : 'Buscando el piso…'), S.pend ? 'Apuntá al otro lado de la ' + S.pend.tipo + ' y tocá de nuevo' : punto ? 'Apuntá a la base de la pared (donde se junta con el piso) y tocá Empezar' : 'Mové el celular despacio apuntando al piso');

    renderer.render(escena, camara);
    if (t - ultMini > 120) { ultMini = t; dibujarMini(); }
  });

  sesion.addEventListener('end', () => {
    renderer.setAnimationLoop(null); fuente && fuente.cancel?.(); renderer.domElement.remove(); renderer.dispose(); capa.classList.remove('on');
    onFin({ tramos: S.tramos.filter((t) => t.length > 1), aberturas: S.aberturas, cerrar: S.cerrar });
  });
}
