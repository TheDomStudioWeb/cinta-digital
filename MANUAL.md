# Cinta Digital — manual interno

App web de The DOM Studio Web para medir lados de un terreno caminando con el celular.
Dirección: https://thedomstudioweb.github.io/cinta-digital/

## Qué mide
- **Distancia de cada lado por GPS**: línea recta entre una esquina y la siguiente.
- **Distancia por pasos**: cuenta pasos con el acelerómetro y los multiplica por el largo de paso configurado (por defecto 0,70 m).
- **Desnivel**: diferencia de altura GPS entre esquinas y respecto del punto de inicio.
- **Perímetro total** (GPS y pasos), **área aproximada** y **desnivel máximo**.

## Cómo se usa
1. Pararse en una esquina, tocar **Iniciar** y esperar a que el GPS marque ±10 m o menos (se guarda la esquina 1).
2. Caminar en línea recta hasta la siguiente esquina y tocar **Marcar esquina**.
3. Si dentro de un lado el terreno baja o sube (canal, pozo, loma), tocar **Punto intermedio** en ese lugar: no corta el lado, guarda la altura y a cuántos metros está. Cada 5 m se guarda un punto automático. En la tabla cada lado muestra su perfil (punto más bajo y más alto).
4. Repetir en cada esquina. Al volver al inicio, tocar **Cerrar al inicio**.
5. **Exportar CSV** descarga lados, coordenadas de esquinas y área para abrir en Excel.
- **Deshacer** borra el último lado. **Borrar todo** reinicia la medición.
- Los datos quedan guardados en el teléfono aunque se cierre la página.

## En la computadora
Con pantallas de 1000 px o más de ancho, la app cambia de forma (en el celular sigue igual). Medir se mide siempre con el celular; la computadora sirve para ver, corregir, imprimir y exportar.
1. En el celular, tocar **Guardar medición** y pasarse el archivo (WhatsApp, mail, Drive).
2. En la computadora, abrir la misma dirección y **soltar el archivo** sobre la página, o usar **Abrir medición**.
- **Terreno:** la planta ocupa la pantalla, con la medida de cada lado, el norte y la escala. Debajo están el perfil de alturas, la superficie y el perímetro. Al pasar el mouse por un lado se marca en el plano, en la tabla y en el perfil. **Ver un ejemplo** aparece cuando no hay nada cargado (**Borrar todo** lo saca).
- **Barra de arriba:** Terreno, Mapa, 3D, Informe e Interior, siempre a mano. En el mapa hay una lista de lados que se marcan al pasar el mouse.
- **Interior:** el plano queda grande y al costado se corrigen paredes y ángulos sin perderlo de vista. También se pueden soltar planos (varios juntos arman el plano completo) y fotos, para medir o contar.
- **Nivel** y la medición con cámara no funcionan en la computadora: usan los sensores del teléfono.

## Vista 3D
El botón **Ver en 3D** dibuja el terreno medido: contorno, superficie coloreada por altura, esquinas numeradas y puntos intermedios. Se puede girar, hacer zoom y exagerar la altura ×5 para ver mejor los desniveles.

## Mapa satelital
El botón **Mapa** muestra el terreno sobre foto satelital (también calles o híbrido), con las esquinas numeradas y los puntos intermedios. Al tocar una esquina se ven su altura, coordenadas y el largo del lado siguiente.

## Informe PDF
El botón **Informe** arma un informe con la marca de The DOM Studio Web: resumen (área, hectáreas, perímetro, desnivel), planta con medidas, perfil de elevación, tabla de lados (GPS contra pasos) y coordenadas. Con **Guardar PDF** se descarga o se imprime.

## Guardar y abrir mediciones
**Guardar medición** descarga la medición en un archivo .json con el nombre que se elija. **Abrir medición** carga ese archivo en la página (en el mismo teléfono o en otro dispositivo) y reemplaza la medición actual; después el mapa, el 3D y el informe se arman con esos datos.

## Calibrar el paso
Marcar 9 m con la cinta (3 tramos de 3 m), caminarlos normal y contar pasos. Largo = 9 ÷ pasos. Cargarlo en Ajustes.

## Precisión
- GPS: 3 a 10 m por punto; sirve para lados de 30 a 100 m. Comparar con los pasos da control.
- Altura por GPS: ±5 a 15 m. Es orientativa; para los pilares confirmar con manguera de nivel.
- Mantiene la pantalla encendida mientras mide (si el navegador lo permite).

## Cinta Interior (medir con la cámara)
- **Qué es:** la parte de Cinta Digital para medir adentro: muebles, paredes, ventanas, techos y ambientes. Se abre con el botón verde «📐 Cinta Interior» o en la dirección …/cinta-digital/interior/.
- **Cámara AR (Android con Chrome):** tocar «Empezar a medir», mover el celular despacio hasta que la mira se ponga blanca, apuntar al primer extremo y tocar «+ Punto». La medida desde el último punto se ve en vivo. Cada punto nuevo suma un lado; «Cerrar figura» une el último con el primero y calcula perímetro y área; «Nueva» empieza otra medida; «Deshacer» borra el último punto. Al terminar quedan todas en una tabla para copiar o guardar.
- **Foto con referencia (cualquier teléfono, también iPhone):** elegir la referencia (tarjeta 8,56 cm, hoja A4 29,7 o 21 cm, u otra medida), sacar la foto bien de frente con la referencia apoyada sobre lo que se mide, marcar los dos extremos de la referencia y después, de a dos puntos, lo que se quiera medir. Para marcar: apoyar el dedo y arrastrar; la lupa muestra dónde cae el punto. Se puede copiar el resultado o guardar la foto con las medidas dibujadas.
- **Preguntas frecuentes:**
  - *«No me deja usar la cámara AR»:* el teléfono o el navegador no la soporta (en iPhone no existe en el navegador). Usar Foto con referencia.
  - *«En la pared lisa la mira queda roja»:* la cámara necesita detalles. Apuntar primero a un borde, un enchufe, un cuadro o un trocito de cinta pegado (mira **blanca**); al pasar a la parte lisa, la app recuerda esa superficie y la mira queda **amarilla** (medida aproximada). En **rojo** no hay superficie: no marcar ahí. También molestan el vidrio y el sol directo.
  - *«¿Qué tan precisa es?»:* en distancias cortas el error suele ser de 1 a 2 cm; en las largas crece. Para carpintería o aberturas a medida, confirmar con cinta.
  - *«La medida de la foto no da»:* la foto tiene que estar de frente y la referencia sobre el mismo plano que lo que se mide.
- Desarrollado por The DOM Studio Web.

## Cinta Interior · Plano (dibujar el plano caminando)
- **Qué es:** la pestaña «🗺️ Plano» de Cinta Interior. Dibuja el plano de un ambiente siguiendo sus paredes con la cámara, también si son **curvas**. Al terminar da la superficie, el perímetro, el largo de cada pared recta y el **radio y el largo de cada curva**.
- **Cómo se usa (Android con Chrome):**
  1. Tocar «▶ Empezar a recorrer» y mover el celular apuntando al piso hasta que la mira se ponga blanca.
  2. Apuntar la mira a la **base de la pared** (donde se junta con el piso) y tocar «● Empezar a trazar».
  3. Caminar despacio siguiendo la pared con la mira. Arriba a la derecha se va dibujando el plano visto desde arriba, con una flecha que muestra dónde estás y hacia dónde mirás.
  4. Para esquivar un mueble: «⏸ Pausar», acomodarse y «● Seguir trazando» desde donde quedó.
  5. Puertas y ventanas: apuntar a un lado, tocar «🚪 Puerta» (o «🪟 Ventana»), apuntar al otro lado y tocar de nuevo.
  6. Al volver al punto de partida: «⟲ Cerrar plano» y después «✕ Terminar».
- **El resultado:** el plano limpio (rectas y arcos verdaderos) con el recorrido real punteado debajo, las medidas de cada pared y curva, perímetro y superficie. Se puede bajar como **SVG** (para editar o imprimir), como **imagen**, **guardar** el recorrido para abrirlo después con «📂 Abrir guardado», o **copiar las medidas**.
- **Ver un ejemplo:** muestra un ambiente simulado de 5 × 4 m con una pared curva de radio 3 m, para ver cómo queda el resultado sin recorrer nada (sirve también desde una computadora o un iPhone).
- **Cómo calcula:** detecta las esquinas (giro de más de 15°); entre esquina y esquina prueba una recta y un arco, y si no ajustan dentro de 1,5 cm parte el tramo y vuelve a probar. Las rectas se cortan entre sí para que el largo llegue justo a la esquina, y donde una recta empalma tangente con una curva calcula el punto exacto de tangencia. Al cerrar, la diferencia entre el final y el comienzo se reparte en todo el recorrido, como al cerrar una poligonal.
- **Preguntas frecuentes:**
  - *«Dice que se perdió la ubicación»:* la cámara se tapó o el movimiento fue brusco. Volver despacio a donde se dejó de trazar y seguir.
  - *«La mira saltó lejos»:* apuntó a otra superficie (un mueble, el otro lado del cuarto). Volver a apuntar a la base de la pared cerca de donde venía; los saltos de más de 60 cm se descartan solos.
  - *«¿Qué tan preciso es?»:* en las pruebas con datos simulados, con 2 cm de temblor de mano, las paredes salen al centímetro y los radios con error de 1 a 4 %. En un recorrido real se suma un error chico de la cámara (1 a 2 % en recorridos largos); cerrar el plano en el punto de partida lo corrige bastante.
  - *«En iPhone no anda»:* el recorrido necesita realidad aumentada en el navegador, que solo tiene Android con Chrome. En iPhone se puede ver el ejemplo y abrir recorridos guardados.
- Desarrollado por The DOM Studio Web.

## Cinta Interior · Medir (cambios del 14/12/2026)
- **Antes de marcar:** mover el celular de lado a lado unos segundos apuntando a lo que se va a medir. Mientras dice «Ubicándose…» el botón + Punto está apagado: así se evita marcar antes de que la cámara calcule bien las distancias (eso daba medidas cualquiera).
- **📌 Misma superficie (activado por defecto):** todos los puntos de una medida quedan sobre la superficie del primero. En una mesa, aunque la mira pase el borde y apunte al piso, el punto sigue sobre la mesa. Para medir alturas (del piso al techo) hay que desactivarlo.
- **Cerrar figura:** une el último punto con el primero y en los resultados aparece el **dibujo de la figura** con la medida de cada lado, los ángulos de las esquinas (para ver si está a escuadra), el perímetro y el área. Cada dibujo se baja como **SVG** o como **imagen**.
- **🗑 Borrar todo:** borra todo lo medido para empezar de cero. Hay que tocarlo dos veces (el primer toque pregunta «¿Borrar todo?»).
- **📂 Abrir medición guardada:** vuelve a abrir un archivo guardado con «💾 Guardar», con sus dibujos.
- *«Midió una mesa de 60 cm como 1 m»:* pasaba porque en la esquina la mira se escapaba al piso, o se marcó antes de que el celular se ubicara. Con «Misma superficie» y la espera de «Ubicándose…» quedó resuelto; conviene empezar el primer punto con la mira bien apoyada sobre la mesa.
- **📏 Corregir con una medida conocida (14/12/2026):** debajo de cada dibujo. Se elige un lado, se escribe cuánto mide de verdad y la app ajusta esa medida (y, si queda tildado, todas las de la sesión). Sirve cuando la superficie es oscura y brillante: los reflejos hacen que todo salga hasta un 15 % más grande. Referencias útiles: hoja A4 (29,7 × 21 cm), tarjeta (8,56 cm), una baldosa. «Quitar corrección» vuelve a la medida original.
- **Ubicándose… %:** antes de poder marcar hay que mover el celular unos 30 cm en total (de lado a lado). Con poco movimiento la cámara calcula mal la escala.
- **Anclas (14/12/2026):** cada punto marcado queda «anclado» al lugar real. Mientras uno camina, la cámara va corrigiendo su mapa del ambiente y los puntos se corrigen con él, así no se corren de la esquina marcada (antes quedaban en la coordenada vieja y la figura se deformaba). Las medidas en pantalla y en la tabla se actualizan solas si la cámara ajusta algo.
- **Lados congelados (14/12/2026):** cada lado se guarda con la medida que se vio en pantalla al tocar + Punto. Si después la cámara reacomoda su mapa mientras uno camina, lo ya medido no cambia. El lado que cierra la figura se toma al tocar «Cerrar figura», y la pequeña diferencia de cierre se reparte entre las esquinas para dibujarla. Los puntos siguen anclados solo para que se vean en su lugar en la pantalla; si un ancla salta más de 5 cm, el salto se ignora.
- **Para marcar esquinas con precisión (14/12/2026):**
  - La mira tiene una **cruz fina** para apuntar justo a la esquina. Cuando la mano está firme se pone **verde** y aparece «firme ✓»: el punto que se marca es el promedio del último tercio de segundo, sin el temblor de la mano. Conviene esperar el verde antes de tocar + Punto.
  - **📐 Escuadra (activada):** si un lado forma casi 90° con el anterior (o sigue casi derecho), la app lo endereza exacto y muestra «⟂ a escuadra». Ideal para muebles y ambientes rectos. Para figuras con ángulos raros, desactivarla.
  - Las mesas y pisos se toman perfectamente horizontales y las paredes perfectamente verticales: un plano apenas inclinado acortaba los lados que van «hacia adelante».

## Plano caminando · estabilidad (14/12/2026)
- **Ubicándose… %:** antes de poder trazar hay que mover el celular de lado a lado apuntando al piso (unos 30 cm en total). Sin eso la cámara calcula mal la escala.
- **Piso a plomo:** el piso se toma perfectamente horizontal y a la altura mediana de lo que se vio, y siempre es la superficie más baja (una mesa o una cama no se confunden con el piso).
- **Anclas a lo largo del recorrido:** cada 50 cm se deja un ancla. Si mientras caminás la cámara corrige su mapa (por ejemplo al volver al punto de partida), el recorrido se corrige con ella. Si esa corrección cambiara el largo total en más de un 10 %, se descarta y se usa el recorrido tal como se grabó.
- **📐 Escuadra en el plano:** en el resultado hay una casilla tildada. Las paredes rectas que están a menos de 6° de la dirección principal (o de su perpendicular) se enderezan exactas a 90°. Las curvas y las paredes en ángulo de verdad (45°, ochavas) no se tocan. Destildándola se ve el plano tal como se trazó.
- **Terminar** ya no hace caer la página: primero se calcula el plano y después se cierra la cámara.

## Plano por esquinas (reemplaza al trazo a mano alzada, 14/12/2026)
- **Por qué cambió:** al seguir la pared con la mira, el plano tomaba cada temblor de la mano y cada mueble como si fuera parte de la pared (salían decenas de paredes y curvas chiquitas). Ahora el usuario dice qué es recta y qué es curva.
- **Cómo se usa:**
  1. «▶ Empezar» y mover el celular de lado a lado apuntando al piso hasta «Listo».
  2. Apuntar a una esquina, donde la pared toca el piso, esperar la mira verde y tocar **📍 Primera esquina**.
  3. Ir a la próxima esquina y tocar **📍 Esquina**. Entre dos esquinas la pared es recta. Se puede caminar como sea entre una y otra.
  4. **Pared curva:** en la esquina donde empieza, tocar **〰️ Curva**, recorrer la base de la pared con la mira y tocar **📍** donde termina. La app calcula el radio. «✕ Cancelar curva» la descarta.
  5. Puertas y ventanas: un toque en cada lado.
  6. **⟲ Cerrar plano** une la última esquina con la primera (si había una curva en curso, la cierra curva) y **Terminar**.
- **La mira va siempre sobre el piso:** se marca donde la pared toca el piso aunque haya un mueble o un zócalo adelante; no salta a mesas ni camas.
- Cada pared se guarda con la medida que se vio al marcarla; las esquinas tienen anclas; al cerrar, la pequeña diferencia se reparte; 📐 Escuadra endereza a 90° las paredes casi a escuadra.
- Los planos guardados con la versión anterior se siguen pudiendo abrir.
- **Escuadra encadenada (14/12/2026):** al recorrer varios ambientes la cámara va desviando el rumbo de a poco (unos grados por pared), y un departamento rectangular salía torcido. Ahora la escuadra mira el giro entre cada pared y la anterior: si está a menos de 12° de 90° (o de seguir derecho) lo deja exacto. Así se anula la desviación acumulada. Las paredes en ángulo de verdad (45°, ochavas) quedan como se midieron.
- **Retomar en dos pasos (15/12/2026):** si se pierde la ubicación (pasillo oscuro, cámara tapada, movimiento rápido), el celular puede reubicarse corrido y además **girado** (en una prueba real quedó girado unos 45°, y desde ahí todo el plano salió torcido). La app lo avisa y pide: 1) apuntar a la última esquina marcada y tocar 📍; 2) apuntar a la base de la última pared, lo más lejos posible de esa esquina, y tocar 📍. Con eso recupera la posición y el rumbo, y lo que se mide después queda alineado con lo anterior. Si la última pared era curva o muy corta, solo se recupera la posición. Si hubo que retomar, el plano se cierra por geometría al final.
- **El minimapa** se dibuja con las medidas ya guardadas (corregidas), así se ve el plano real mientras se recorre.
- Consejo para un departamento entero: recorrerlo sin apuro, con luz, y en lo posible medir cada ambiente por separado (un plano por ambiente) si hay pasillos o puertas angostas.

## Cambios del 15/12/2026 (pruebas en oficina y mesa de reunión)
- **Cartel de altura en Medir:** debajo de la medida en vivo dice sobre qué está la mira: «sobre el piso», «a 74 cm del piso» o «pared». El piso es la superficie horizontal más baja que vio la cámara. También queda anotado en cada medida (tabla, dibujo y archivo).
- **Por qué falló la mesa de 1,60 × 0,90:** los puntos quedaron a 1,22 m debajo del celular, es decir sobre el **piso**, no sobre la mesa. La madera lisa y pareja no le da detalles a la cámara, no detecta la mesa y la mira la atraviesa hasta el piso. Por eso la forma salió deformada y los puntos parecían «correrse» al moverse (se ven sobre el piso, debajo de la mesa). Solución: si apuntando a una mesa el cartel dice «sobre el piso», apoyar hojas, una revista o un repasador arriba y moverse un poco hasta que diga la altura de la mesa.
- **Plano: puertas y ventanas sobre su pared.** Se marcan desde una esquina, pero la escuadra puede girar las paredes; ahora cada abertura se apoya sobre la pared recta más cercana y ya no queda corrida ni torcida.
- **Esquinas de mesas (ajuste de la misma tarde):** la superficie que detecta la cámara termina unos centímetros antes del canto, y justo en la esquina la mira se caía al piso. Ahora, si la mira venía sobre una superficie más alta (la mesa) y de golpe cae más abajo, se queda sobre la mesa hasta el canto durante 1,5 s (el cartel dice «borde de la superficie»). Se marca la esquina exacta llevando la mira desde adentro de la mesa hacia el borde. Si la mira se queda más tiempo sobre el piso, pasa al piso.
- **Cartel «sobre el piso» corregido:** si la cámara nunca vio el piso, la superficie más baja puede ser la mesa; ahora solo dice «sobre el piso» si esa superficie está a más de 1 m debajo del celular.
- **Plano derecho:** el plano terminado se gira solo para que las paredes queden horizontales y verticales, como un plano de arquitecto (antes salía en diagonal según hacia dónde mirabas al empezar). Se toma la dirección que siguen la mayoría de las paredes rectas, así una pared en ángulo o una curva no tuercen el resto. Superficie, perímetro y medidas no cambian.

## Plano completo: varios ambientes unidos por sus puertas (15/12/2026)
- **Para qué:** armar el plano de una casa u oficina entera midiendo cada ambiente por separado. Se abre en la pestaña Plano con «🏠 Plano completo».
- **Cómo:** 1) medí cada ambiente con 📍 Esquinas, **marcando sus puertas** (sobre todo las que comunican con otro ambiente) y cerrándolo; 2) al terminar, escribí el nombre («Cocina») y tocá «➕ Sumar al plano completo», o sumá planos guardados con «📂 Sumar planos guardados» (se pueden elegir varios archivos juntos; el nombre sale del archivo); 3) tocá «✨ Armar solo».
- **Cómo arma:** una puerta compartida es el mismo hueco visto desde los dos lados. El ambiente con más puertas (por ejemplo, el pasillo) queda en el centro y los demás se apoyan por sus puertas, del otro lado de la pared (15 cm). Prueba las combinaciones y elige la que no pisa ambientes, con puertas de ancho parecido y la más compacta. Cada ambiente se endereza respecto del central girando sobre su propia puerta, para que el error de una puerta angosta no se arrastre.
- **Corregir:** en «Uniones», cada ambiente dice por qué puerta se une y con cuál. Si una puerta no corresponde, se elige la correcta en la lista. Los números verdes del dibujo son las puertas de cada ambiente; rellenos, las ya unidas. Si dos ambientes se pisan, avisa.
- **Resultado:** superficie de cada ambiente con sus medidas (ancho × largo) y la total, sin paredes. Se gira de a 90° con «↻ Girar» y se baja en SVG (se abre en AutoCAD y otros programas de planos), imagen o JSON. Lo armado queda guardado en el celular hasta tocar «Borrar todo».
- **Prueba real:** oficina con 3 oficinas, pasillo, antebaño y baño (6 ambientes, 40,69 m²). El armado automático acertó la distribución.
- **DXF para AutoCAD (15/12/2026):** botón «📐 DXF (AutoCAD)» en el plano de un ambiente y en el plano completo. Es el formato de intercambio que abren AutoCAD y casi todos los programas de planos (AutoCAD no importa SVG directamente). Unidades en metros (1 unidad = 1 m, escala 1:1). Capas separadas: MUROS, PUERTAS (verde), VENTANAS (azul) y TEXTOS (nombre, superficie y medidas de cada ambiente). Las tildes y la ñ se guardan con el código que entiende AutoCAD.
- **Abrir en Planos 3D (15/12/2026):** botón «🏠 Abrir en Planos 3D» en el plano de un ambiente y en el plano completo. Abre la versión FINANCO de Planos 3D (thedomstudioweb.github.io/financo-planos, con su PIN) con el plano cargado como modelo «Medido con Cinta»: maqueta 3D, recorrido, muebles, pisos, techo y exportaciones. Cinta mide la cara interior de las paredes; para Planos 3D cada pared se corre 7,5 cm hacia afuera (paredes de 15 cm por su eje), las paredes compartidas entre ambientes quedan en una sola, y las puertas y ventanas van donde se marcaron. El plano viaja por el almacenamiento del celular (las dos apps están en la misma dirección), así que hay que abrirlo en el mismo celular y navegador. Una medición nueva reemplaza a la anterior.
- **Alto de techo (15/12/2026):** en el plano por esquinas, el botón «↕ Techo» mide el alto del ambiente: se apunta a la línea donde la pared se junta con el techo, el número se estabiliza (mediana de las últimas lecturas, entre 1,80 y 6 m) y se toca «📍 Fijar alto». Se puede tocar en cualquier momento del recorrido. El alto queda en el plano (y en su archivo), se puede corregir a mano en «↕ Alto de techo», y en el plano completo se usa el escrito o, si no hay, el mediano de los ambientes que lo midieron. Llega a Planos 3D como alto de las paredes (si no se midió, 2,60 m).
- **Abrir archivos desde cualquier botón (15/12/2026):** «📂 Abrir medición guardada» (Medir) y «📂 Abrir guardado» (Plano) aceptan cualquier archivo de Cinta Interior y lo llevan a su lugar: una medición va a Medir, un plano va a Plano, **varios planos juntos** se suman al plano completo y se unen solos por sus puertas, y un plano completo se abre en el plano completo. Se pueden elegir varios archivos a la vez. Si se abre un archivo de Cinta Interior en Cinta Digital (la de terreno), ofrece pasar a Cinta Interior.
- **Antepecho de las ventanas (15/12/2026):** al marcar una ventana (un lado y el otro), la app pide apuntar al borde de abajo de la ventana, sobre la pared, y tocar «📍 Fijar antepecho» (o «Saltar antepecho»). Una vidriera que llega al piso da 0. El antepecho aparece en el dibujo («Ventana 2,01 m · antepecho 95 cm») y pasa a Planos 3D: ahí todas las aberturas llegan hasta 2,15 m, así que la ventana sale con alto = 2,15 − antepecho.
- **⬇ Para Planos 3D (15/12/2026):** baja el plano ya traducido para Planos 3D (paredes por su eje, aberturas con antepecho, ambientes y alto). Se abre en **DOMino Inmobiliaria** (editor de planos → menú → «Plano medido» → «Abrir plano medido con Cinta») o en la versión FINANCO desde otro celular. «🏠 Abrir en Planos 3D» sigue siendo el camino directo a la versión FINANCO en el mismo celular.
- **Cuándo se mide el techo y las ventanas:** todo en la misma recorrida del plano, sin pasos aparte. El antepecho se pide apenas se marca cada ventana; el techo se mide con «↕ Techo» en cualquier momento (alcanza con una vez por ambiente).
- **Techo sin perder la ubicación (ajuste del 15/12/2026):** en la prueba, al levantar el celular hacia el techo se perdía la ubicación (el techo liso no tiene detalles que la cámara pueda seguir). Ahora el alto se calcula sobre las paredes ya marcadas: la línea de la cámara se corta con el plano vertical de la pared entre dos esquinas. Se mide después de marcar al menos dos esquinas, alejándose 2 o 3 m de esa pared y apuntando a su línea de arriba, sin mirar el techo. Si no hay paredes marcadas, se usa la detección de la cámara como antes.
- **Ventanas:** se mide solo el antepecho (dónde empieza la ventana). En Planos 3D todas las aberturas terminan a 2,15 m, así que el alto de la ventana sale de ahí.

## Nivel e inclinómetro (15/12/2026)
- Pestaña **🫧 Nivel** de Cinta Interior. Usa el acelerómetro del celular (sin cámara).
- **Acostado** (boca arriba sobre una mesa, piso o estante): nivel de burbuja; la burbuja se pone verde a menos de 0,5°. Muestra el desnivel total, izquierda-derecha y adelante-atrás, y la pendiente en %.
- **De canto** (un costado largo apoyado contra un borde, pared o marco): da el ángulo respecto de la horizontal o de la vertical (plomada), la pendiente en % y los milímetros por metro.
- **Fijar valor** congela la lectura para anotarla. **Calibrar**: apoyado en una superficie que se sabe a nivel, deja esa posición como 0° (queda guardado en el celular). En iPhone pide permiso para los sensores.

## Regla dibujada en Medir (15/12/2026)
- Cada lado medido muestra marcas de regla sobre la cámara, como una cinta: cada 1 cm en lados de hasta 1,5 m (cada 5 cm en los más largos), marcas medianas cada 10 cm y grandes cada metro. Las marcas quedan apoyadas sobre la superficie medida (en una pared, sobre la pared). También en la línea viva mientras se mide.
- **Regla como cinta (ajuste del 15/12/2026):** las marcas solas se veían poco; ahora cada lado medido se dibuja como una cinta amarilla de 2,5 cm apoyada sobre la superficie, con las marcas oscuras encima, siempre visible por delante de lo que hay atrás.

## Contador de objetos (15/12/2026)
- Pestaña **🔢 Contar** de Cinta Interior. Cuenta objetos en una foto: primero cosas cotidianas (clavos, tornillos, fósforos), después materiales.
- **Cómo:** objetos sobre una superficie lisa de otro color (hoja blanca para metal, algo oscuro para cosas claras), separados lo más posible; foto desde arriba, buena luz, sin la sombra propia. La app marca cada objeto con un número.
- **Cómo cuenta:** estima el fondo de cada zona (aguanta luz despareja), separa lo que se distingue del fondo por encima del ruido de la foto, agrupa lo que se toca y toma como tamaño de uno el del objeto mediano. Un grupo del doble de tamaño cuenta 2 (marcado en naranja «×2»). Todo se calcula en el celular.
- **Revisar:** tocar un objeto marcado de más lo saca (o le resta uno si es un grupo); tocar donde falta uno lo suma (azul). «↶ Deshacer», «Volver a contar» y **Sensibilidad** (más alta = encuentra objetos más tenues). «👆 Ejemplo» y después un objeto suelto fija el tamaño de uno, para que los grupos se cuenten bien.
- **Salida:** imagen con el conteo y los números (con la firma de The DOM) y copiar el total.
- **Precisión:** en fotos de prueba simuladas (fósforos sueltos y cruzados, clavos, tornillos sobre fondo oscuro) contó exacto. En fotos reales falta probar: lo que más baja la precisión son objetos amontonados unos sobre otros, brillos del metal y sombras fuertes. Para materiales (caños, bolsas, ladrillos apilados) hará falta otra técnica.

## App instalable (PWA) (15/12/2026)
- Cinta (Digital e Interior) se instala como app en el celular: ícono propio (cinta métrica amarilla sobre negro), se abre a pantalla completa y anda **sin conexión** (menos el mapa satelital, que necesita internet).
- **Android (Chrome):** aparece el botón «📲 Instalar Cinta en el celular» arriba (o en el menú ⋮ → «Instalar app»). **iPhone (Safari):** Compartir → «Agregar a inicio» (la app lo explica).
- **Accesos directos:** manteniendo apretado el ícono aparecen Medir, Plano, Contar y Nivel.
- Funciona sin conexión porque guarda las páginas, el código y las librerías (three.js, Leaflet, fuentes) la primera vez. Con conexión siempre carga lo último publicado; no hace falta reinstalar al actualizar.
- Archivos: manifest.webmanifest, sw.js e icons/ en la raíz del repo.
- **Contar eligiendo el objeto (ajuste del 15/12/2026):** en una foto real (llaves sobre una mesa de madera) contaba la veta de la madera y daba miles. Ahora: 1) se saca la foto; 2) **se toca uno de los objetos que se quieren contar** (queda recuadrado en azul); 3) se cuentan solo los parecidos en color, tamaño (al menos la mitad) y forma (alargado o redondo). Además, antes de comparar se suaviza la foto para que la veta o la trama de una tela no cuenten. «👆 Elegir otro objeto» permite contar otra cosa de la misma foto; «Contar todo» sigue disponible para fondos lisos. La imagen del conteo lleva el total arriba y la firma abajo, en dos renglones. Limitación: objetos que se tocan entre sí (llaves en un llavero) forman un solo grupo; para contarlos bien hay que separarlos.
- **Esquinas tapadas por muebles (ajuste del 15/12/2026, prueba en la cocina-comedor del departamento):** el plano se deformaba justo en la mesada, la heladera y el microondas. Causa: la mira siempre cortaba la línea de la cámara con el piso; al apuntar a una esquina sobre la mesada (a unos 90 cm de altura), ese punto del piso está tapado por la mesada y la mira caía más atrás, metida bajo el mueble: con el celular a 1,4 m y la esquina a 1 m de distancia, el error llega a casi 2 m. Ahora, si antes del piso la cámara choca con una mesada (superficie horizontal más alta) o con una pared, se usa ese punto bajado a plomo al piso. Así se marca la esquina donde la pared toca la mesada, o la arista de la pared por encima de la heladera, y queda en el lugar correcto del plano. El cartel avisa «Mira sobre la mesada» o «Mira sobre la pared».
- **Medir por el techo (15/12/2026, idea de Daniel):** una vez fijado el alto con ↕ Techo, si se apunta hacia arriba la mira corta la línea de la cámara con el plano del techo (piso + alto) y baja ese punto a plomo al piso. Así se marcan las esquinas donde la pared toca el techo, que casi nunca están tapadas por muebles. Se puede mezclar en el mismo plano: unas esquinas por abajo y otras por arriba. El cartel avisa «Mira en el techo» y el anillo se ve pegado al techo. Recomendado: marcar la primera pared por abajo en un tramo libre, fijar el alto y seguir por arriba. Cuidado: si hay vigas, dinteles o un cielorraso más bajo en una parte, esa zona da mal; ahí conviene marcar por abajo. Un error de 1 cm en el alto da unos 2 cm de error en la esquina.
- **Cambio de criterio (15/12/2026, 19 h):** la prueba de Daniel mostró que el cambio automático de mira (piso → mesada/pared → techo) hacía saltar la mira: el frente de los bajomesadas y el costado de la heladera también son superficies verticales y la app los tomaba como pared, y un plano de pared mal estimado unos centímetros adelante también ganaba. Ahora la mira es **siempre al piso**, como en la oficina, salvo que el usuario elija otra con el botón **🎯 Mira** (arriba a la izquierda): piso → mueble → techo. En «mueble» solo vale una mesada (entre 40 cm y 1,40 m) o una pared por encima de 60 cm, bajadas a plomo; si no hay superficie, no hay mira (no se inventa una esquina). En «techo» hace falta el alto fijado. El JSON del plano guarda en `fuentes` con qué mira se marcó cada esquina y en `perdidas` cuántas veces se perdió la ubicación, para diagnosticar.
- **Guardar y pasar el plano (15/12/2026):** «💾 Guardar» baja el archivo como descarga común (algunos celulares no guardaban el tipo JSON). Nuevo «📋 Copiar datos»: copia el plano como texto para pegarlo en un mensaje (WhatsApp, mail o el chat). El último plano medido queda guardado en el celular y vuelve a aparecer al abrir la app, aunque se haya cerrado. Al abrir archivos se aceptan también .txt.
- **Después de perder la ubicación (15/12/2026, prueba del departamento):** 1) la primera pared que se marca después de retomar se pone en escuadra con hasta 25° de desvío (antes 12°): al retomar en un ambiente chico el rumbo puede quedar corrido unos 15°. 2) Si con ↶ Deshacer se vuelve a antes del punto donde se retomó, la app pide retomar otra vez en la última esquina que queda; antes seguía con la ubicación vieja y las paredes nuevas salían giradas.
- **Modo replanteo «Todo a 90°» (15/12/2026, pedido de Daniel):** en el plano, el selector «📐 Ángulos» ofrece: Todo a 90° (replanteo, el de fábrica), Enderezar solo los casi a 90° (lo de antes) y Tal cual se midió. En replanteo, como hace un arquitecto, cada pared vale por su largo y en cada esquina el plano dobla 90° (o sigue derecho si el giro medido es menor a 30°); del recorrido solo se usa para qué lado dobla. Una pérdida de ubicación o un rumbo corrido ya no tuercen el plano. El mapita de la cámara también se dibuja a 90° mientras se mide.
  - **Tabla de replanteo** debajo del plano: Pared N con su largo editable (✎ si se cambió a mano, por ejemplo medido con cinta o láser) y Esquina N con su giro: **⇄** lo da vuelta (no hace falta pensar izquierda o derecha: se toca y se mira el dibujo) y un casillero para escribir otro ángulo (45°, 135°…). El plano muestra el número de cada esquina; en **naranja** las que conviene revisar (giro medido lejos de 90° o primera pared después de perder la ubicación). «↺ Volver a lo medido» borra los ajustes.
  - Los ajustes se guardan en el JSON (`ajustes`, `angulos`) y pasan al plano completo, Planos 3D y DXF.
  - Prueba con la medición del departamento (15/12): las 7 primeras paredes salen limpias (1,74 · 2,12 · 3,79 con ventana · 2,94 · nicho 0,85 / 0,90 / 0,69). Lo medido después de 7 pérdidas de ubicación sigue sin servir: el replanteo endereza ángulos, no arregla una esquina retomada en otro lugar.
- **Código siempre al día (15/12/2026):** el plano que llegó a Planos 3D salió torcido porque el celular usó una copia vieja de `conjunto.js` (sin el modo replanteo) junto con la pantalla nueva. El service worker ahora pregunta siempre al servidor si hay versión nueva de cada archivo (si no cambió, no baja nada) y el pie de página muestra la versión («versión 15/12 20:50») para confirmar qué se está usando.
- **Planos 3D a 90° (15/12/2026, 21 h):** 1) el paso a Planos 3D perdía el modo replanteo y los ajustes (una función intermedia copiaba solo las esquinas): ahora viajan con el plano. 2) En replanteo, la diferencia de cierre se reparte como en obra: la de x entre las paredes que van en x y la de y entre las que van en y, así nada se tuerce. 3) Al pasar a paredes por su eje (15 cm), un nicho o una ranura más angosta que la pared se rellena, y un escalón entre dos paredes paralelas queda como una pared corta a 90° (antes salían tramos en diagonal). Prueba con la cocina-comedor: 26 paredes, todas a 0° o 90°.
- **Guardar en el celular (15/12/2026, 21:30):** en el teléfono «💾 Guardar» (y SVG, Imagen, DXF, Para Planos 3D, Guardar del plano completo) abre el menú **Compartir** del sistema: se elige Archivos o Drive para guardarlo, o WhatsApp para mandarlo. Si el teléfono no acepta compartir un .json, sale como .txt con el mismo contenido (Cinta lo abre igual con «📂 Abrir guardado»). En la computadora sigue siendo una descarga común.
- **🚶 Paso (16/12/2026, pedido de Daniel):** vano sin puerta que separa dos ambientes que se consideran distintos (living y cocina, acceso y cocina). En la medición hay un botón 🚶 Paso junto a Puerta: se marca igual, un lado y el otro. En el plano se dibuja naranja y punteado («Paso 1,00 m»); en el plano completo une ambientes igual que una puerta (en la lista figura como «1 paso (1,00 m)»); en Planos 3D sale como puerta en modo «Vano libre (sin puerta)»; en el DXF va en la capa PASOS. Idea: medir por ambientes generales cortando en los pasos, así se evitan las vueltas cortas de tabiques y nichos que agrandan el error (en el departamento, la cocina de 1,80 m salió de 2,80 m por eso). Decisión de Daniel: no se agrega herramienta de murete/tabique (demasiado técnico para una app asistencial).
- **Aviso de cierre:** si un plano cierra con más de 20 cm de diferencia, la app lo avisa con ⚠, dice que repartida puede agrandar o achicar un sector, nombra las paredes muy cortas (menos de 25 cm) y sugiere medir esa zona como ambiente aparte unido con 🚶 Paso.

**Dirección de arte usada (computadora):** concepto, mesa de dibujo; estructura, hoja grande con rótulo y datos al costado; gesto, la escala dibujada como un tramo de cinta métrica.
