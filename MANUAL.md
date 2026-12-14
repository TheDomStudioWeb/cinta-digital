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
