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
