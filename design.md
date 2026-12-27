---
created: 2026-09-29
last_updated: 2026-12-27
---

# nona — design

## Plataforma y datos

- Navegador de escritorio, móvil y tablet
- Instalable como app (PWA) y sin conexión (ver Web)
- GitHub Pages, web estática
- Partidas y estadísticas por dispositivo
- Exportar e importar los datos a mano para llevarlos a otro dispositivo

## Idioma

- Interfaz en inglés
- Explicaciones de las pistas propias, no las del motor (ver Pistas)

## Tablero e interacción

- Modo de entrada configurable (ver Ajustes):
  - Número primero: tocar un número en la botonera lo deja fijado; cada celda vacía que
    se toque lo recibe. Tocar otra vez el número fijado alterna entre número y nota. Tocar otro
    número lo fija sin cambiar el modo de notas. Lo sueltan la goma y Esc (Esc apaga también
    las notas). Antes, una tercera vez lo soltaba: se quitó porque estorbaba para
    pasar de número a nota
  - Celda primero: seleccionar la celda y luego el número
- Seleccionar una celda con número resalta sus iguales en el tablero y en las notas
- Sombreado de fila, columna y caja de la celda seleccionada
- Modo goma
- Sin toques progresivos: ni ciclo de tres toques en celda con número ni segundo toque
  en celda vacía para notas
- Notas autolimpiables: al colocar un número, se quita de las notas de su fila, columna
  y caja
- Contador de cuántos quedan de cada dígito en la botonera
- Deshacer y rehacer
- Herramientas: Undo, Redo, Notes, Color, Erase, Fill notes, Hint
- Fill notes pasa a Clear notes cuando todas las celdas vacías tienen notas: borra todas las
  notas en una jugada, que Undo revierte
- Teclado: flechas, 1-9, N notas, E goma, Espacio pausa y reanuda, Retroceso/Supr,
  Ctrl+Z / Ctrl+Y, H pista, C modo color, Esc suelta el número fijado
- Clic derecho (ratón): hace lo contrario del modo de notas. Número primero: sobre una celda, con el
  dígito fijado. Celda primero: sobre un número de la botonera, en la celda seleccionada. Sin menú
  del navegador sobre tablero y botonera
- Los botones del juego no se quedan con el foco al pincharlos: Enter y Espacio no repiten el
  último clic. Con Tab, el tablero es una sola parada (la celda seleccionada) y el foco sigue a
  las flechas; Enter en el tablero no hace nada salvo con la pista abierta

## Colorear casillas

- Casillas enteras
- Herramienta Color: mientras está activa, la botonera pasa a ser paleta de 8 colores y
  "sin color"
- Teclado en modo color: 1-8 elige color, 9 o 0 sin color
- Entran en deshacer/rehacer y se guardan con la partida
- Sobre casilla coloreada, las notas se aclaran para que se lean

## Reglas

- Errores marcados según el ajuste de errores
- Bloquear un dígito que ya tiene sus 9: siempre activo
- Escribir en una celda el número que ya tiene la deja vacía. En "número primero", tocar
  una celda que ya tiene el número fijado la vacía, también con el dígito completo: el
  bloqueo impide añadir, no quitar

## Partidas

- Varias en curso, guardado automático, se reanudan desde el menú y desde estadísticas
- Pantalla de victoria: tiempo, nivel, aviso de mejor tiempo si lo es, jugar otro del
  mismo nivel o volver al menú
- Cronómetro: el tiempo se guarda con la partida y sobrevive a recargar. Corre solo con la
  pantalla de juego visible y sin pausa; al salir al menú se detiene y al reanudar sigue.
  Con la pausa automática desactivada, sigue corriendo al cambiar de pestaña
- Pausa: detiene el cronómetro y oculta el tablero
- Autocompletar notas
- Sudoku del día: el mismo para cualquiera ese día; su nivel lo da la lista del día y es
  visible antes de empezar (ver Banco). Los días pasados se juegan desde el calendario (ver
  Calendario del día)

## Reglas de registro

- Partida resuelta con pistas: cuenta como completada y suma XP, no marca mejor tiempo; la
  victoria indica "solved with hints"
- Sudoku propio: cuenta como completado y suma XP; no marca mejor tiempo (ver Sudoku propio)
- Una pista cuenta como usada cuando la tarjeta muestra el paso 1 (ya revela la técnica) o
  el paso de números erróneos, salvo con "Errores contra la solución" activo
- "Errores contra la solución" y autocompletar notas no afectan al mejor tiempo
- Apply de una eliminación: quita esos candidatos de las notas del jugador si los tiene; sin
  notas en la celda, no cambia nada visible y la pista queda aplicada
- Autocompletar notas: solo celdas vacías sin notas; las anotadas no se tocan; se deshace
  como una sola jugada. Rellena con los candidatos del motor (los de los números colocados
  menos lo eliminado por pistas), sin devolver lo que quitó una pista
- Deshacer/rehacer: todo cambio del tablero (números, notas, colores, autocompletar, Apply).
  Pausa y abrir o cerrar la pista no entran
- Deshacer un Apply de eliminación revierte las notas y los candidatos del motor
- Sudoku del día: manda la fecha UTC. Sin terminar ese día, sigue como partida en curso
  normal; solo cuenta como "del día" si se resuelve dentro de su fecha. Un día pasado jugado
  desde el calendario cuenta igual: partida normal para tiempos y XP

## Datos locales

- IndexedDB: partidas en curso (con deshacer, colores y candidatos del motor), historial
  completo y ajustes. No se borra nunca solo; la app pide al navegador que lo conserve
  (`navigator.storage.persist`) al terminar la primera partida y cada diez
- Mejores tiempos: se calculan del historial (mínimo sin pistas, por nivel); no se guardan aparte
- Cada partida y cada entrada del historial llevan un id único (UUID) desde que se crean
- Cada partida y cada entrada del historial guardan la semilla de su puzzle base
- Exportación: JSON con versión de formato; incluye partidas, historial y ajustes; nombre
  `nona-backup-AAAA-MM-DD.json`. Versión más nueva: se rechaza. Versión anterior: se migra
  al importar, con una función por versión
- Merge: partidas en curso unidas por id, y con el mismo id gana la modificada más
  recientemente; historial unido por id; ajustes del dispositivo. Replace: ajustes del archivo.
  Importar y borrar el historial son todo o nada: si algo falla, queda lo que había

## Web

- Rutas con `#`: `#/play`, `#/enter`, `#/daily`, `#/stats`, `#/history`, `#/settings`. Sin enlaces para compartir puzzles
- PWA con `vite-plugin-pwa`: manifiesto "nona", `standalone`, iconos PNG 192 y 512, maskable 512 e
  icono de Apple 180, sacados de `public/icon.svg` con `scripts/icons.mjs`
- Sin conexión: el service worker guarda todo el build (HTML, JS, CSS, WASM y banco). Tras la primera
  visita, la app abre, juega y da pistas sin red
- Actualizaciones sin `skipWaiting`: la versión nueva entra cuando se cierran todas las ventanas de la
  app. Nunca recarga a mitad de partida y no hay aviso en pantalla
- Se instala solo por HTTPS (Pages); por la IP de la LAN funciona como web normal
- `theme-color` sigue el tema (el `--bg` de cada uno): barra de estado del móvil y de la app instalada
- Icono de la app, "novena llena con 9": cuadrícula 3×3 en una baldosa redondeada; ocho
  casillas apagadas y la novena (abajo a la derecha) rellena del acento con un 9 trazado
  del color de la baldosa, siempre en índigo (marca; no sigue el acento del jugador).
  9 en forma "diagonal" (círculo y cola recta en diagonal),
  tamaño 0,3, grosor 1,15 (parámetros de `Logo.dc.html` en la página "Logo" del lienzo).
  Oscuro: baldosa `#1B1E1D`, casillas `#353A38`, novena `#8C95F6`. Claro: baldosa blanca
  con borde `#DAD6CC`, casillas `#D5D0C4`, novena `#4B55C4`
- El icono va también en la app: a 28 px delante de "nona" en la cabecera de inicio (móvil y
  tablet) y a 36 px con "nona" debajo arriba de la barra lateral (escritorio)
- Descartados: cuadrícula entera, novena lisa, 9 sin relleno, IX, n sobre rejilla,
  dígito 9 suelto; formas del 9 round, straight, hook, angular; resto de la familia del
  violeta (periwinkle, violet, iris, lavender, purple, orchid, magenta)

## Niveles

- Easy, Medium, Intermediate, Hard, Expert, Master
- Un puzzle entra en el banco de un nivel solo si `analyze` da ese nivel (ver Banco)

## Pistas

- Progresivas: 1) técnica, 2) celdas implicadas, 3) conclusión y explicación
- Paso 3: botón Apply aplica la conclusión
- Siguiente deducción: colocar un número o quitar candidatos
- Sobre los candidatos del motor, no sobre las notas del jugador (ver Motor)
- Si hay números que no coinciden con la solución, la pista los marca y ofrece quitarlos,
  en un paso, antes de la siguiente deducción
- La tarjeta ocupa el sitio de la fila de herramientas; la botonera sigue visible
- Se cierra con Close o Esc, con Apply, con cualquier jugada en el tablero o con Ctrl+Z.
  Abierta, no hay herramientas en pantalla
- Teclado: H abre, Enter siguiente paso (en el paso 3, Apply), Esc cierra
- Sin técnica (el motor recurre a backtracking): paso 1 "No logical step found", paso 2 la
  celda, paso 3 el valor con Apply y sin explicación. Cuenta como pista
- Si el motor no carga: la tarjeta muestra "Couldn't load the hint engine" con Retry y
  Close; la partida sigue normal y la pista no cuenta

### Pistas legibles (fase 7)

- Primero las singles visibles: naked y hidden sobre los candidatos básicos (solo los
  números colocados). Si no hay ninguna, el motor busca sobre sus candidatos
- Single que solo existe por eliminaciones de pistas anteriores: la tarjeta lo dice. Ejemplo:
  "R4C6 had 2 and 5; 2 was ruled out by an earlier hint"
- Una pista agrupa todas las eliminaciones del mismo patrón (técnica, dígito y celdas del
  patrón): un Apply para todas, una sola jugada para Undo, cuenta como una pista
  - Las afectadas se calculan del patrón: subsets (resto de la unidad), intersecciones y fish
    (cubiertas menos bases, viendo todas las aletas), ALS con z (celdas que ven todas las z),
    Sue de Coq (cada conjunto, resto de su unidad), cadenas (celdas que ven los dos extremos)
  - 3D Medusa, Empty Rectangle y rectángulos: solo la eliminación del motor
  - Si el cálculo no incluye la eliminación del motor, se usa esa sola
  - Volver a preguntar al motor tras cada eliminación se descartó: hasta 1 s más por pista en
    master para agrupar casi nada en estas familias
- Papeles de celda: patrón, afectadas y unidad (fila, columna o caja, en singles e
  intersecciones). Sin celdas repetidas
- Tablero: patrón con el anillo de acento (`hint`), afectadas con `hint-target`, unidad con
  sombreado suave como el de zona. Se hace en la app y se revisa con capturas, sin lienzo
- Pasos 2 y 3: las celdas del patrón y las afectadas muestran los candidatos del motor en el
  sitio de las notas del jugador, con el dígito clave resaltado. Al cerrar la tarjeta vuelven
  las notas
- Explicaciones propias a partir de la prueba estructurada del motor, en el formato de la app
  (R4C6, "box 5"). Una plantilla por familia: singles, subsets, intersecciones, fish,
  wings/ALS, cadenas, rectángulos
- Cadenas: nodos en orden en el texto de la tarjeta, sin enlaces dibujados en el tablero; la
  tarjeta hace scroll. Se leen por posición ("isn't", "is", alternando): la polaridad que da el
  motor no es consistente (W-Wing la trae invertida). Con un número impar de nodos, texto
  genérico. 3D Medusa trae los nodos sin orden: texto genérico
- Conclusión con varias afectadas, agrupada por dígito: "Remove 6 from R7C5, R8C5 and R9C5";
  una línea por dígito
- Nombre de la técnica: `Display` del motor, salvo "Pointing Triple" cuando el pointing tiene
  tres celdas
- Paso 1: debajo del nombre, una frase fija que dice qué es la técnica (`TECHNIQUE_INTRO` en
  `hintText.ts`, las 45 del motor y Pointing Triple). Sin frase para el nombre, solo el nombre

## Sudoku propio

- Clásico 9×9 que mete el jugador (de un periódico, un libro, otra app). Sin variantes
- Inicio: botón "Enter a puzzle" debajo de Start; abre `#/enter`
- Entrada: tablero vacío con la botonera; los números siguen el modo de entrada de los ajustes.
  El mismo número otra vez vacía la celda. Undo, Clear y Paste
- Teclado: flechas, 1–9, Backspace o 0 borra, Ctrl+Z, Ctrl+V pega
- Paste: diálogo con un cuadro de texto, 81 casillas de 1–9 con `.` o `0` para las vacías;
  espacios y saltos de línea no cuentan. Texto que no sirve: aviso en el diálogo. Sin leer el
  portapapeles directamente: no funciona por HTTP en la LAN
- Números que chocan en fila, columna o caja: en rojo en el tablero
- Play: el motor (`check` del puente) cuenta soluciones hasta 2:
  - 0: "This puzzle has no solution." y se sigue editando
  - 2 o más: "This puzzle has more than one solution." y no se juega (errores contra la
    solución y pistas necesitan una sola)
  - 1: partida normal. Con las 81 casillas llenas: "This puzzle is already solved." y no se juega
- Nivel: `analyze`, como en el banco. Beginner cuenta como Easy y Extreme como Master
- Partida y registro: normales (pistas, notas, deshacer, pausa, historial, XP). "Easy · Custom" en
  cabecera, inicio, estadísticas y victoria. No marca mejor tiempo
- Datos: `seed` null. La entrada del historial guarda `custom: { puzzle, solution }`; ver el
  tablero y Play again salen de ahí. Opcional en la copia de seguridad: `BACKUP_VERSION` sigue en 1
- Fuera: guardar a medio teclear, compartir o exportar el puzzle, variantes

## Estadísticas

- Completados en total y XP (100 por sudoku)
- Partidas en curso: nivel, tiempo, celdas que faltan y Continue; vacío, "No games in progress."
- Actividad de los últimos 7 días
- Mejor tiempo por nivel
- Historial: los 10 últimos completados y, si hay más, "See all (N)"
- Historial completo (`#/history`): todos, del más reciente al más antiguo, por mes local. Filtro por nivel
  (incluye los propios de ese nivel) y Custom. La lista crece de 50 en 50 al acercarse al final.
  Cargada aparte; Back vuelve a Stats y la barra lateral sigue en Stats
- Tocar una entrada del historial abre el tablero resuelto en solo lectura (pistas iniciales como
  en el juego, lo demás en el acento), con tiempo, pistas y fecha, y Play again: partida normal
  nueva con el mismo puzzle y la misma transformación, también si era un sudoku del día
- Las entradas guardan la transformación; las anteriores a eso muestran el puzzle base, con aviso
- Actividad e historial en fecha local del dispositivo; solo el sudoku del día usa UTC

## Calendario del día

- Pantalla `#/daily`, "Daily puzzles": cuadrícula del mes, semana empezando en lunes, flechas de
  mes. Desde el mes del primer sudoku del día (`DAILY_EPOCH`) hasta el de hoy; días anteriores al
  primero y posteriores a hoy apagados. Fechas UTC, como el sudoku del día
- Estados de cada día: resuelto en su fecha (círculo relleno de acento), resuelto más tarde
  (anillo de acento), en curso (punto debajo), hoy sin jugar (anillo discontinuo), sin jugar
- Resuelto más tarde: se reconoce por la semilla del puzzle del día (única en el banco), en
  cualquier entrada del historial completada desde esa fecha, también un Play again. Sin campo
  nuevo en el historial; sirve para las entradas anteriores al calendario. Si hay varias, la
  primera; si hay una en su fecha, esa
- Tocar un día lo selecciona y muestra su tarjeta: fecha, nivel y una acción. Sin jugar: Play
  (en días pasados, "Past days count as a normal game."). En curso: Continue, con tiempo y celdas
  que faltan. Resuelto: tiempo y View, que abre la entrada del historial (tablero resuelto y
  Play again)
- Acceso: en la tarjeta del sudoku del día del menú, icono de calendario junto a Play; con el
  del día resuelto, botón "Past days" en lugar de la marca
- Partidas en curso de otro día: "Daily 12 Oct · Hard" en el menú
- Escritorio: calendario a la izquierda y tarjeta del día a la derecha; la barra lateral sigue
  en Play
- Maquetas en la página "Calendario y acento" del lienzo

## Ajustes

| Ajuste | Valores | Por defecto |
|---|---|---|
| Errores | no marcar / conflictos (repetidos en fila, columna o caja) / contra la solución | contra la solución |
| Notas autolimpiables | sí / no | sí |
| Contador por dígito | sí / no | sí |
| Dígitos completos en la botonera | atenuar / ocultar | atenuar |
| Modo de entrada | número primero / celda primero | número primero |
| Sombreado de zona | sí / no | sí |
| Resaltado de dígito | sí / no | sí |
| Cronómetro visible | sí / no; mide igual oculto | sí |
| Botón de pista | sí / no | sí |
| Botón de autocompletar notas | sí / no | sí |
| Pausa automática al cambiar de pestaña o bloquear el móvil | sí / no | sí |
| Tema | claro / oscuro / sistema | sistema |
| Acento | índigo / ámbar / rosa / violeta / azul / turquesa / verde / personalizado | índigo |
| Tamaño de números y notas | S / M / L | M |
| Vibración en móvil al colocar o al cometer un error | sí / no | sí |

- Vibración: el ajuste no aparece si el navegador no tiene `navigator.vibrate` (iPhone, Firefox de
  escritorio). Firefox para Android la tiene pero no vibra (Mozilla la desactivó): lo dice la ayuda

- Sección Data al final de Ajustes: Export, Import y Clear history
- Índigo: color de marca y acento por defecto. Oscuro `#8C95F6`, claro `#4B55C4`; ≥6:1 en los dos
- Ámbar deja de ser el color de marca porque ya lo usa sadhana; queda como acento elegible
- Coral descartado como acento: se confunde con el rojo de los errores
- Acento personalizado: octava muestra, "Custom" (con un + hasta guardar uno, luego el color
  con un lápiz). Abre un diálogo con el selector de color del sistema y el hex editable, y una
  vista previa en oscuro y en claro (botón, celda seleccionada, celda de pista) con el hex de
  cada tema y "adjusted" si cambió. Con el hex a medio escribir, Save está desactivado. Save lo aplica; Cancel no cambia nada
- Del color elegido sale una versión por tema: mismo tono y saturación, solo cambia la
  luminosidad, de 1% en 1%, hasta ≥6:1 sobre el fondo oscuro `#121413` y ≥5:1 sobre blanco.
  Se guarda el color elegido (`customAccent`), no las versiones. Nada impide un color parecido
  al rojo de los errores

## Interfaz

- Maquetas: lienzo de Claude Design https://claude.ai/artifact/YE8Y6Qxn6K4PEQdsze4nGX
- Estilo oscuro con acento
- Móvil: botonera en fila de 9
- Móvil en vertical: el tablero ocupa todo el ancho, sin márgenes ni esquinas redondeadas;
  botonera y herramientas conservan el margen
- Móvil: números del tablero a 0,86 de la casilla, finos (200 los del jugador, 300 los iniciales);
  notas a 0,32, grosor 300. Escritorio y tablet sin cambios
- Notas con más contraste en los dos temas: oscuro `#cdd1ce` (sobre color `#dadcd8`), claro `#3a3e39`
- Móvil y tablet en vertical: tablero, botonera y debajo las herramientas (o la tarjeta de pista)
- Tablet: vertical y horizontal
- Escritorio: barra lateral con Play, Stats, Settings
- Menú: Continue (partidas en curso), sudoku del día, nuevo juego (6 niveles + Start)
- Pausa en tablet y escritorio: pantalla completa sin tablero
- Móvil en horizontal: tablero a la izquierda; botonera 3×3 y herramientas a la derecha
- Modo notas activo: los dígitos de la botonera se muestran pequeños y a un lado
- Primera pista: la tarjeta muestra la carga del motor en su sitio, solo esa vez
- Partidas en curso: botón para descartar cada una, sin confirmación, con aviso "Undo"
- Sudoku del día resuelto: la tarjeta muestra el tiempo y "a new puzzle tomorrow"; no se
  vuelve a jugar como del día (Play again desde el historial o View en el calendario)
- Importar: resumen del archivo; Merge (por defecto, conserva partidas e historial de los dos), Replace (borra antes
  lo del dispositivo) o Cancel. Archivo no válido: aviso, nada cambia. El diálogo dice qué ajustes
  quedan: Merge, los del dispositivo; Replace, los del archivo
- Fallos: aviso arriba, en cualquier pantalla, con Dismiss (`role="alert"`). Si no se puede guardar,
  sale una vez, la partida sigue en la pestaña y el aviso se quita solo cuando se vuelve a guardar. Si
  no cargan los puzzles, no se abre partida y pide recargar; calendario e historial lo dicen en su sitio
- Lector de pantalla: la celda vacía dice sus notas ("R1C2, empty, notes 2 5"), o "candidates" en las
  celdas de una pista que muestran los del motor. Al abrir una partida el foco pasa a un título
  oculto con su nivel (no a la pantalla entera: NVDA leería las 81 celdas); el paso 2 de la pista dice qué celdas están resaltadas
- Borrar historial: borra partidas e historial (y con él los mejores tiempos); conserva los ajustes;
  confirmación que recuerda exportar antes
- Diálogos: hoja inferior en móvil, tarjeta centrada en tablet y escritorio. Tab no sale del diálogo
  abierto (tampoco del de victoria) y al cerrarlo el foco vuelve a donde estaba

## Tema claro

- Fondo crema claro, tablero blanco
- Acentos oscurecidos, todos ≥5:1 sobre blanco y con texto blanco encima: ámbar `#8A5A00`,
  índigo `#4B55C4`, rosa `#AD3A6C`, violeta `#6450C0`, azul `#23609F`, turquesa `#17766A`, verde `#3B7327`
- Casillas coloreadas en tonos pastel: números dados ≥12:1, notas ≥4,5:1
- Rosa, en claro y en oscuro, con luminosidad parecida al rojo de los errores; los
  distingue el subrayado del error

## Stack

- React + TypeScript + Vite, versiones actuales al empezar
- pnpm
- CSS propio con tokens (variables CSS)
- Iconos: lucide-react
- Fuente del sistema
- Gráfica de actividad: SVG propio
- Zod para validar los datos importados
- Tests: Vitest, fast-check (propiedades), modo navegador de Vitest sobre Firefox
  (`@vitest/browser-playwright`)
- size-limit: dos topes, en gzip. JS inicial, 120 kB, holgado: solo avisa de saltos grandes. WASM, un
  10% sobre lo medido en la primera compilación completa (con `wasm-opt`)
- Repo `memoriainfinita/nona`, público, GPL-3.0
- GitHub Pages por GitHub Actions: compila el WASM (Rust, wasm-bindgen-cli, wasm-opt),
  pasa todos los tests y size-limit, construye y publica. Si algo falla, no publica

## Motor

- Fork de sudoku-core en memoriainfinita, fijado a un commit, con una función pública más:
  pista sobre los candidatos recibidos, sin recalcularlos
- La app lleva los candidatos del motor: todos menos los eliminados por pistas ya dadas
- En un Web Worker
- En la app se usa para las pistas y para comprobar un sudoku propio (`check`). El WASM se carga la
  primera vez que hace falta
- Errores, conflictos y autocompletar notas se calculan en JS
- El puente devuelve con cada pista el nombre legible de la técnica (`Display` de Rust)
- Papeles de celda y datos de explicación salen de `ProofCertificate`, pública en
  `sudoku-core`. El fork no cambia

## Banco

- Dos conjuntos sin puzzles en común: banco normal por nivel y lista del día
- Cada puzzle con su solución; su semilla es su id
- Entra un puzzle solo si `analyze` da su nivel
- Generado en local, con las semillas registradas, y subido al repo como datos
- Generación: se pide a varios niveles y cada puzzle va al nivel que da `analyze`. Tope de
  tiempo por llamada, varios hilos, semilla por puzzle, reanudable
- Antes de la generación completa, tanda piloto que mide puzzles por hora en cada nivel
- Los dos crecen solo por el final: lo publicado no cambia ni se reordena. Cada tanda nueva
  se añade detrás
- Cada partida aplica una transformación aleatoria: rotación, bandas, pilas, filas,
  columnas, permutación de dígitos
- Banco normal: 500 puzzles por nivel en la primera tanda. La partida elige primero
  bases que no estén en el historial del dispositivo para ese nivel; con todas jugadas,
  repite base con otra transformación
- Lista del día: una sola lista ordenada. El día n desde la fecha de lanzamiento (UTC) juega la
  entrada n; la transformación sale de un PRNG determinista en JS sembrado con la fecha UTC
  (`AAAA-MM-DD`). Cada tanda lleva el mismo número de puzzles de cada nivel, barajados al
  generarla. Si la lista se acaba, vuelve a empezar por el principio (con otra transformación)
- Lista del día: primera tanda de 732 (122 por nivel), dos años
- Fecha de lanzamiento: 2026-09-30 (`DAILY_EPOCH`)
