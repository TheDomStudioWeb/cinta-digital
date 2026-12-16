/* Cinta Interior · exportar a DXF (el formato de intercambio de AutoCAD y de casi todos los programas de planos).
   DXF R12 en texto, el más compatible. Unidades: metros (1 unidad = 1 m). Capas: MUROS, PUERTAS, VENTANAS, TEXTOS.
   El eje Y del DXF va «hacia arriba», al revés que la pantalla: se usa y = -z para que se vea igual que el SVG.
   The DOM Studio Web */
const n = (x) => (Math.round(x * 10000) / 10000).toString();
const f2 = (x) => x.toFixed(2).replace('.', ',');
// letras con tilde y ñ con el código que entiende AutoCAD (\U+00F1), así el archivo queda en ASCII puro
const limpiar = (s) => String(s).normalize('NFC').replace(/[^\x20-\x7E]/g, (c) => '\\U+' + c.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0'));

function documento(entidades) {
  const capa = (nombre, color) => ['0', 'LAYER', '2', nombre, '70', '0', '62', String(color), '6', 'CONTINUOUS'];
  return [
    '0', 'SECTION', '2', 'HEADER', '9', '$ACADVER', '1', 'AC1009', '9', '$INSUNITS', '70', '6', '0', 'ENDSEC',
    '0', 'SECTION', '2', 'TABLES', '0', 'TABLE', '2', 'LAYER', '70', '5',
    ...capa('0', 7), ...capa('MUROS', 7), ...capa('PUERTAS', 3), ...capa('PASOS', 30), ...capa('VENTANAS', 5), ...capa('TEXTOS', 8),
    '0', 'ENDTAB', '0', 'ENDSEC',
    '0', 'SECTION', '2', 'ENTITIES', ...entidades, '0', 'ENDSEC', '0', 'EOF'
  ].join('\r\n') + '\r\n';
}
const linea = (capa, a, b) => ['0', 'LINE', '8', capa, '10', n(a[0]), '20', n(-a[1]), '30', '0', '11', n(b[0]), '21', n(-b[1]), '31', '0'];
const texto = (q, t, alto = 0.15, centrado = true) => ['0', 'TEXT', '8', 'TEXTOS', '10', n(q[0]), '20', n(-q[1]), '30', '0', '40', n(alto), '1', limpiar(t),
  ...(centrado ? ['72', '1', '73', '2', '11', n(q[0]), '21', n(-q[1]), '31', '0'] : [])];
const contorno = (capa, c, cerrado) => { const e = []; for (let i = 0; i < c.length - (cerrado ? 0 : 1); i++) e.push(...linea(capa, c[i], c[(i + 1) % c.length])); return e; };
const centro = (c) => [c.reduce((t, q) => t + q[0], 0) / c.length, c.reduce((t, q) => t + q[1], 0) / c.length];

/* Plano de un ambiente: paredes rectas exactas, curvas como tramos cortos, puertas, ventanas y medidas */
export function dxfPlano(plano, aberturas = [], titulo = 'Plano') {
  const e = [];
  plano.piezas.forEach((pz) => {
    if (pz.tipo === 'recta') { e.push(...linea('MUROS', pz.desde, pz.hasta)); const m = [(pz.desde[0] + pz.hasta[0]) / 2, (pz.desde[1] + pz.hasta[1]) / 2]; e.push(...texto(m, f2(pz.largo) + ' m', 0.1)); }
    else { const P = pz.puntos || [pz.desde, pz.hasta]; for (let i = 1; i < P.length; i++) e.push(...linea('MUROS', P[i - 1], P[i])); }
  });
  aberturas.forEach((a) => e.push(...linea(a.tipo === 'puerta' ? 'PUERTAS' : a.tipo === 'paso' ? 'PASOS' : 'VENTANAS', a.a, a.b)));
  const c = centro(plano.contorno), zs = plano.contorno.map((q) => q[1]);
  e.push(...texto([c[0], Math.min(...zs) - 0.5], titulo + (plano.cerrado ? ' - ' + f2(plano.area) + ' m2' : ''), 0.2));
  return documento(e);
}

/* Plano completo: cada ambiente con su nombre, superficie y medidas */
export function dxfConjunto(conj, { titulo = 'Plano completo', giro = 0 } = {}) {
  const g = giro * Math.PI / 2, R = (q) => [q[0] * Math.cos(g) - q[1] * Math.sin(g), q[0] * Math.sin(g) + q[1] * Math.cos(g)];
  const e = [];
  conj.ambientes.forEach((a) => {
    const C = a.contorno.map(R);
    e.push(...contorno('MUROS', C, true));
    a.puertas.forEach((p) => e.push(...linea(p.paso ? 'PASOS' : 'PUERTAS', R(p.a), R(p.b))));
    a.ventanas.forEach((p) => e.push(...linea('VENTANAS', R(p.a), R(p.b))));
    const xs = C.map((q) => q[0]), zs = C.map((q) => q[1]), c = centro(C);
    e.push(...texto(c, a.nombre, 0.18));
    e.push(...texto([c[0], c[1] + 0.28], f2(a.area) + ' m2 - ' + f2(Math.max(...xs) - Math.min(...xs)) + ' x ' + f2(Math.max(...zs) - Math.min(...zs)) + ' m', 0.11));
  });
  const T = conj.ambientes.flatMap((a) => a.contorno.map(R)), x0 = Math.min(...T.map((q) => q[0])), z0 = Math.min(...T.map((q) => q[1]));
  e.push(...texto([x0, z0 - 0.6], titulo + ' - superficie total ' + f2(conj.area) + ' m2 (sin paredes)', 0.22, false));
  e.push(...texto([x0, z0 - 0.3], 'Cinta Interior - The DOM Studio Web - unidades en metros', 0.1, false));
  return documento(e);
}
