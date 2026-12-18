# Reel 08 — "Armé un pedido y cerré antes del WhatsApp."

| | |
|---|---|
| **Idea** | V06 · "Armé un pedido y no mandé el WhatsApp. Mirá." (el gancho cambió a "cerré antes del WhatsApp" porque es lo que se probó: ver "La prueba") |
| **Publica** | Hoy, viernes 18/12, a las 16 (si la edición no llega, antes de las 21) · historias: sábado 19/12, de 12 a 13 |
| **Serie · rubro** | ¿Y si…? Probé · Hamburguesería |
| **Formato** | B · pantalla real: la grabación del local de demostración (carta en el celular, tablero en la tablet), con la hora, el contador y los pasos encima, y voz |
| **Duración** | 34 a 38 segundos (la voz y los 2,6 s del cierre) |
| **Patrón de la matriz** | P4 · La objeción del dueño, probada. Menu4D, "¿Y qué pasa si se van sin pagar? Probé…": **15 veces** su mediana ([reel](https://www.instagram.com/p/Df5ejPQATKx/)) |
| **Gancho** | El miedo, probado |
| **Objetivo** | Guardar. El reel 07 (ayer) fue de enviar y el 05 (lunes) de seguir |
| **Pedido** | Comentá **CARTA** → te armo tu carta en VivoMenu (la demo con su carta) |
| **La prueba** | La hizo Claude hoy, 18/12/2026 a las 12:51, en el local de demostración, con un navegador automático. Un cliente arma una Doble Cheddar sin tomate con envío, toca «Confirmar pedido» y se va: su celular nunca llega a la página de confirmación ni a WhatsApp. **Resultado:** el pedido B-0019 entró al tablero **0,6 segundos** después del toque, con el aviso grande «Pedido nuevo», y la comanda quedó con la marca **«Sin confirmar por WhatsApp · Pedir»**. «Pedir» abre WhatsApp al número del cliente. El pedido se confirmó y pasó a cocina igual, con la marca todavía puesta |

**Lo que es real y lo que no:** todo lo que se ve es el local de demostración andando, grabado hoy.
La hora "21:40" es la del escenario (se grabó al mediodía) y en pantalla dice "local de
demostración". Los 0,6 s salen del video, no son un ejemplo.

**Lo que hay que decir bien (y por qué cambió el gancho):** la marca se va cuando el celular del
cliente **abre** WhatsApp, no cuando manda el mensaje. Si el cliente se queda un segundo en la página
de confirmación, la carta abre WhatsApp sola y el pedido cuenta como confirmado aunque no toque
"enviar". Por eso la prueba es "cerré antes del WhatsApp", y el reel no dice "no mandé el mensaje".
Lo que importa para el dueño no cambia: **el pedido se guarda antes de cualquier WhatsApp**.

## Antes de producir

**La carpeta del reel ya está armada:** `marketing/contenido/reels/produccion/reel-08/`, con el
molde, los efectos, el logo, el cierre, este paquete (`paquete.md`) y **las dos grabaciones, que hizo
Claude** hoy. Solo le falta tu voz.

1. **Voz** (5 min): el bloque de §1 en ElevenLabs. Bajala **dentro de esa carpeta** con el nombre
   `voz.mp3`.
2. **Grabaciones:** ya están en `pantallas/` (`p1-carta.mp4` y `p2-tablero.mp4`), con los tiempos
   reales en `pantallas/tiempos-grabacion.json`. Vos no grabás nada.
3. **Edición:** abrí una sesión de Claude **en la carpeta `reel-08`** y pegá el prompt de §3 tal cual,
   sin cambiarle nada. **Primero te muestra una muestra de 7 segundos** (`renders/muestra-7s.mp4`) y
   frena: decile si te gusta o qué cambiar, y recién ahí sigue con el reel entero.
4. **Portada:** el prompt de §5 en Nano Banana, o `portada.jpg` del render.
5. **Publicar hoy, viernes 18/12, a las 16** (o apenas esté, antes de las 21): la descripción de §4,
   el mismo video en Instagram y en TikTok, y compartirlo en historias. **Música:** sumala desde la
   app, bajita.
6. **Comentarios:** los mensajes de §6 a cada uno que comente CARTA, el mismo día. Contestá en la
   primera hora.
7. **Sábado 19/12, de 12 a 13:** la secuencia de §7.

## El gancho

| Patrón | Gancho | Por qué sí o por qué no |
|---|---|---|
| **El miedo, probado** · elegido | **"Armé un pedido y cerré antes del WhatsApp."** → "¿Se perdió? Lo probé." | Es la duda que frena a cualquier dueño ("¿y si el cliente no manda el mensaje?"), dicha como prueba y no como promesa. Al que pide le pasó: armó el pedido y se distrajo. Deja la pregunta abierta hasta que entra al tablero. Gana guardados: es la respuesta que el dueño quiere tener a mano. Es el patrón de la serie (15x en la matriz) y no repite el de los reels 06 y 07 |
| La hora y el contador | "Toqué confirmar. Al segundo, estaba en el tablero." | El número es real y pega, pero es el patrón del reel 05 (el lunes). Queda como el momento fuerte del medio |
| Al revés de lo que todos creen | "El pedido no empieza en el WhatsApp." | Defendible, pero abstracto: no le pasa nada a quien mira. No pasa la segunda pregunta de la prueba |
| El final que ya viviste | "Armaste el pedido y te sonó el teléfono." | Le habla al que pide, pero es el patrón de los reels 06 y 07 (tercero seguido) |

## Por qué corta el scroll

- El primer cuadro tiene el pedido armado en el celular y la frase enorme: alguien está por irse sin
  terminar.
- La pregunta es "¿se perdió?", y se cierra cuando la comanda aparece en el tablero, 0,6 s después.
- Los números son reales: el total de la carta ($ 15.400), el "paga con $ 20.000" y el contador del
  tiempo hasta que entra.
- El dueño lo guarda para cuando le pregunten "¿y si el cliente no manda el WhatsApp?"; el que pide
  se queda tranquilo con que su pedido llegó igual.

---

## 1. Voz en off

**Para ElevenLabs:** Multilingual v2 o v3, la misma voz de los reels 05 y 07 (acento argentino).
Estabilidad 0,40 · Similitud 0,75 · Estilo 0,25 · Velocidad 1,05. Son unos 560 caracteres de los
10.000 del plan gratis del mes (Galu usa la misma cuota: sumá los dos).

```
Armé un pedido y cerré antes del WhatsApp. ¿Se perdió? Lo probé.

La duda de todo dueño: ¿y si el cliente se distrae?

En el local de demostración: una doble cheddar, sin tomate, con envío.

Toqué confirmar, y me fui.

Menos de un segundo después, estaba en el tablero. Con dirección, total y con cuánto paga.

Arriba, una marca: sin confirmar por WhatsApp. Y un botón para escribirle.

La cocina lo hace igual. El pedido se guarda antes del WhatsApp.

Guardalo para cuando te pregunten. Y si tenés un local, comentá carta y te armo la tuya en VivoMenu.
```

**Los tiempos:**

| # | Tiempo aprox. | Frase | Qué se ve |
|---|---|---|---|
| 1 | 0,0 – 4,2 | Armé un pedido y cerré antes del WhatsApp. ¿Se perdió? Lo probé. | El resumen del pedido en el celular, con «Confirmar pedido — $ 15.400» |
| 2 | 4,2 – 7,4 | La duda de todo dueño: ¿y si el cliente se distrae? | La carta recorriéndose (la doble, las opciones) |
| 3 | 7,4 – 11,4 | En el local de demostración: una doble cheddar, sin tomate, con envío. | Doble Cheddar → A punto, Sin tomate → Delivery, Yerba Buena |
| 4 | 11,4 – 13,4 | Toqué confirmar, y me fui. | El toque en «Confirmar pedido», el botón pasa a «Confirmando…» y corte a negro |
| 5 | 13,4 – 19,0 | Menos de un segundo después, estaba en el tablero. Con dirección, total y con cuánto paga. | El aviso grande «Pedido nuevo» B-0019, después la comanda con «Yerba Buena · Calle Prueba 123», $ 15.400 y «paga con $ 20.000» |
| 6 | 19,0 – 23,8 | Arriba, una marca: sin confirmar por WhatsApp. Y un botón para escribirle. | Zoom a la marca roja «Sin confirmar por W… · Pedir» y el toque en «Pedir» |
| 7 | 23,8 – 28,2 | La cocina lo hace igual. El pedido se guarda antes del WhatsApp. | Confirmar → Pasar a cocina: la comanda en En cocina, con la marca todavía puesta |
| 8 | 28,2 – 33,8 | Guardalo para cuando te pregunten. Y si tenés un local, comentá carta y te armo la tuya en VivoMenu. | El tablero entero, después la caja de comentario con CARTA |
| — | + 2,6 | El cierre fijo (logo, @vivomenu.app, Seguir) | |

---

## 2. Qué se grabó

Lo grabó Claude el 18/12/2026, entre las 12:49 y las 12:52, en el local de demostración, con un
navegador automático (sin ventana), y quedó en `pantallas/`. Los cuatro pedidos de prueba se
cancelaron con el motivo "Error al cargar el pedido", y el horario temporal se sacó al terminar.

**`pantallas/p1-carta.mp4`** · tamaño celular, 1080×2340, 29,7 s: la carta de
`vivomenu.com.ar/m/burger-house-tuc` → baja hasta las hamburguesas → **Doble Cheddar** → **A punto**
y **Sin tomate** → "Agregar" → el pedido → **Delivery**, zona **Yerba Buena** (+$ 1.500) → nombre
"Cliente de prueba", teléfono y "Calle Prueba 123" → **Efectivo** y "¿Con cuánto abonás?" **20000** →
el resumen: subtotal $ 13.900, envío $ 1.500, **total $ 15.400** → **«Confirmar pedido — $ 15.400»**
(segundo 27,8) → el botón pasa a «Confirmando…» y el cliente se va (28,2). Los primeros cuadros son la
carga de la página y los últimos quedan quietos en «Confirmando…»: se recortan.

**`pantallas/p2-tablero.mp4`** · tamaño tablet, 1080×1440, 56,4 s: el tablero en modo noche con tres
pedidos de prueba de fondo (B-0016 en Nuevos, B-0017 y B-0018 en En cocina y Listos) → a los **35,4 s**
entra el pedido **B-0019** con el aviso grande **"Pedido nuevo"** (Doble Cheddar, $ 15.400) → "Ver y
aceptar" → la comanda en Nuevos con la marca roja **«Sin confirmar por W… · Pedir»**, "Delivery",
"Yerba Buena · Calle Prueba 123", "1× Doble Cheddar — A punto, Sin tomate", "Efectivo · paga con
$ 20.000", total **$ 15.400** (desde 42,9 s) → el toque en **«Pedir»** (46,5 s; abre WhatsApp al
cliente, que en la grabación está bloqueado, así que no se ve nada más) → **Confirmar** → **Pasar a
cocina** → la comanda en **En cocina**, con la marca todavía puesta (53,9 s).

**`pantallas/tiempos-grabacion.json`**: el segundo de cada momento en cada video. Del toque en
«Confirmar pedido» a que aparece el aviso en el tablero pasaron **0,6 segundos reales**: ese es el
número del contador.

**Lo que no se tiene que ver:** la hora real del mediodía aparece arriba a la derecha del aviso
"Pedido nuevo" ("12:51") y en la barra de la tablet: se tapa. Los pedidos de fondo no tienen la marca
(esos sí abrieron WhatsApp), así que la única marca roja del tablero es la del pedido del reel.

---

## 3. Prompt de edición para Claude (hyperframes)

```
Usá las skills /hyperframes y /hyperframes-animation para editar un reel vertical 1080×1920 a 30 fps para Instagram y TikTok de @vivomenu.app: el reel 08, una pantalla real. El objetivo es cortar el scroll en el primer segundo y sostener hasta el final.

CONTEXTO
VivoMenu ordena los pedidos de delivery de los locales de comida, sin comisión por pedido. Este reel es una prueba real en el local de demostración: un cliente arma una hamburguesa desde el link en el celular, toca «Confirmar pedido» y se va antes de que se abra WhatsApp. Menos de un segundo después el pedido aparece en el tablero de la tablet, con la marca «Sin confirmar por WhatsApp» y el botón «Pedir» para escribirle al cliente, y pasa a cocina igual. La escena es un viernes a las 21:40 (se grabó al mediodía: por eso dice "local de demostración"). Le habla al dueño de un delivery, y también a cualquiera que pide. Voz rioplatense.

MATERIAL
Estás en la carpeta del reel (reel-08). Ya tiene todo: index.html (el molde de pantalla real: la grabación a pantalla completa, franja de arriba con la hora, el contador y "Local de demostración", y los pasos numerados abajo; todavía apunta a una grabación vieja, cambiala por las de abajo), compositions/cierre.html (el cierre fijo: logo, @vivomenu.app y Seguir), assets/fonts/ (con IBM Plex Mono), assets/sfx/, assets/logo-vivomenu.png, guion.txt (el texto de la voz, un párrafo por tramo), paquete.md (el paquete: §1 trae la voz con la tabla de tiempos y lo que se ve en cada tramo, y §2 qué se grabó), mi voz como voz.mp3, las grabaciones pantallas/p1-carta.mp4 (celular) y pantallas/p2-tablero.mp4 (tablet), y pantallas/tiempos-grabacion.json con el segundo de cada momento en cada video. Si falta voz.mp3 o alguna de las dos grabaciones, frená y avisame: no las reemplaces con nada.

PASO 1 — PREPARAR
1. npx hyperframes transcribe voz.mp3 --model small --language es. Con eso sacás el segundo en que empieza cada tramo de guion.txt.
2. Mirá las dos grabaciones (snapshots cada 1 s) y anotá en qué segundo de cada una pasa cada cosa de la columna "Qué se ve" de §1 de paquete.md. tiempos-grabacion.json ya trae el toque en «Confirmar pedido» (p1_confirmar_pedido), la entrada al tablero con el aviso grande (p2_entra_al_tablero), la marca visible (p2_marca_sin_confirmar), el toque en «Pedir» (p2_toca_pedir) y la comanda en cocina (p2_en_cocina).

PASO 2 — EL MONTAJE
- Dos <video> en la pista de la pantalla, uno después del otro: p1-carta.mp4 para los tramos 1 a 4 y p2-tablero.mp4 para los tramos 5 a 8. Con data-media-start y data-playback-rate (de 1 a 1,8: más rápido en lo que no importa, como el scroll o tipear la dirección) hacé que lo que dice la voz se vea justo cuando lo dice. Sin audio de las grabaciones (muted).
- Tramo 1: el gancho va sobre el resumen del pedido (los segundos 25 a 27,5 de p1, con «Confirmar pedido — $ 15.400» a la vista). Tramos 2 y 3: hacia atrás en la historia, la carta y la doble (p1 desde el segundo 3, acelerado). Tramo 4: el toque en «Confirmar pedido» (p1 en 27,8) y el botón que pasa a «Confirmando…»; en «me fui», la pantalla del celular se apaga a negro en 6 cuadros, como cuando se bloquea el teléfono. Ese negro es el corte a p2.
- La franja de arriba tapa la barra de estado del celular y de la tablet (la hora real no se tiene que ver). En el aviso grande "Pedido nuevo" de p2 hay una hora real arriba a la derecha ("12:51"): tapala con un rectángulo del color del aviso o encuadrá para que no entre.
- Arriba a la izquierda: «Viernes · 21:40» en IBM Plex Mono ember. Abajo: «Local de demostración · Pedido B-0019».
- Arriba a la derecha, el contador: el tiempo real desde el toque en «Confirmar pedido» hasta que aparece el aviso en el tablero, en segundos con un decimal. Antes del toque queda en 0,0 s. Mientras la pantalla está en negro corre, y se clava en 0,6 s cuando aparece el aviso (segundos_de_confirmar_a_tablero en tiempos-grabacion.json). Para que se vea, el negro dura lo mismo que el tiempo real: entre el toque y el aviso no estires nada. No inventes otro número.
- Los pasos numerados abajo (las variables paso1…paso5 del molde; sumá el que falta con el mismo estilo), uno por tramo desde el 3, cada uno por lo menos 1,5 s y el último 2 s:
  1 «Doble Cheddar · sin tomate · envío»
  2 «Confirmar pedido → me voy»
  3 «Entra al tablero, entero»
  4 «Sin confirmar por WhatsApp»
  5 «Pedir: le escribís al cliente»
  6 «Pasa a cocina igual»
  Si en la grabación algún nombre es distinto, el paso dice lo que se ve, no lo de arriba.
- En cada tramo, un zoom suave (de 100 a 115 %) hacia lo que dice la voz: el botón de confirmar, el aviso grande, la dirección y el "paga con", la marca roja, el botón «Pedir», la columna En cocina. En el tramo 6, la marca roja se enmarca con un rectángulo de línea ember de 4 px que se dibuja en «una marca», y un círculo de línea ember marca el toque en «Pedir» (en «escribirle»). Un círculo igual marca el toque de «Confirmar pedido» en el tramo 4. Nunca más de 1,5 s sin movimiento.
- El primer cuadro ya se mueve y tiene el gancho enorme, centrado, sobre la grabación con un velo oscuro: «CERRÉ ANTES DEL WHATSAPP.» en Big Shoulders Display 800, crema, con «WHATSAPP» en ember. En «¿Se perdió?» entra abajo, más chico, «¿SE PERDIÓ?». Se quedan hasta el final del tramo 1 y se van hacia arriba.
- Tramo 8: en «Guardalo», el tablero entero se aleja (zoom de salida) y se ve completo, con la comanda marcada en En cocina. En «comentá», sube una caja de comentario genérica donde se escribe sola «CARTA», letra por letra, con un botón ember «Comentar», y en «VivoMenu» el logo (assets/logo-vivomenu.png) se estampa arriba de la caja.
- Al final, el cierre fijo: un host de compositions/cierre.html de 2,6 s, que empieza 0,6 s después de que termina la voz. El root dura lo que la voz más 0,6 s más 2,6 s.

SUBTÍTULOS
Esta pantalla real no lleva subtítulos palabra por palabra: los pasos numerados y el gancho son el texto en pantalla. No escribas en pantalla lo mismo que ya dice un paso.

MARCA
Fondo noche #100E0C en las franjas, crema #F1EBDD para el texto, ember #F0A04B solo para la hora, el contador, el número del paso, «WHATSAPP» del gancho y los círculos y el rectángulo de toque. Big Shoulders Display 800 para el gancho, Schibsted Grotesk para los pasos, IBM Plex Mono para la hora y el contador. Prohibido: azul o violeta, neón, emojis, serif o script, y los logos o la pantalla de WhatsApp, Meta, Instagram, TikTok, PedidosYa o Rappi. La palabra "WhatsApp" puede ir escrita; su logo y su verde, no. Lo único real que se ve es VivoMenu del local de demostración.

SONIDO
La voz, como <audio id="voz"> en voz.mp3. Un efecto por acción visible, de assets/sfx/, cada uno con su id y data-volume entre 0,2 y 0,35, en el segundo exacto: click en cada toque del celular (producto, opción, Agregar), click-soft en «Confirmar pedido», whoosh-short con el negro del teléfono bloqueado, notification cuando aparece el aviso «Pedido nuevo», error (bajito, 0,2) cuando se enmarca la marca roja, click en «Pedir», Confirmar y Pasar a cocina, typing con CARTA e impact-bass-2 con el logo. Sin música: la sumo yo en Instagram. La mezcla final a −14 LUFS, medida en el MP4.

REGLAS
No inventes textos, números ni funciones fuera del guion y de lo que se ve en las grabaciones. Nada de dibujos que imiten pantallas: todo lo del sistema es la grabación. No muestres ni dibujes WhatsApp abierto: en la prueba no se abrió. Sin intro.

CONTROL ANTES DE CADA RENDER
npx hyperframes check sin errores, y snapshot cada 0,75 s, mirado en tamaño celular:
- ¿Se ve en algún cuadro la hora real del celular o de la tablet (también el "12:51" del aviso), una notificación o WhatsApp?
- ¿Lo que dice la voz se ve en la pantalla en ese momento?
- ¿Algún paso dura menos de 1,5 s o tapa lo que importa de la grabación (la marca roja, el botón «Pedir»)?
- ¿Algo se encima o se sale de su caja?
- ¿Hay más de 1,5 s sin movimiento?
- ¿El contador se clava en 0,6 s, el tiempo real de la grabación?
- ¿En qué segundo se iría alguien? Ese tramo se rehace.

ENTREGABLES, EN ESTE ORDEN
1. La muestra: los primeros 7 segundos (el gancho y el comienzo de la carta), terminados con todas las reglas, en renders/muestra-7s.mp4. Frená y preguntame si me gusta. No sigas sin mi respuesta.
2. Con mi visto bueno, y con lo que haya corregido aplicado a todo el reel: renders/reel-08.mp4 (H.264, 1080×1920, 30 fps, AAC 48 kHz), portada.jpg (un cuadro del tramo 1 con el gancho dentro del recorte central de 1080×1440) y la lista de lo que cambiaste del paquete, con el porqué.
```

---

## 4. Descripción

La primera línea contesta la pregunta del gancho; el pedido va al final.

**Instagram:**

```
No se perdió: entró al tablero en 0,6 segundos, con una marca roja que dice que el cliente no llegó a WhatsApp.

La prueba, en el local de demostración de VivoMenu:
1. Armé una doble sin tomate, con envío, desde el link.
2. Toqué "Confirmar pedido" y cerré, antes de que se abra WhatsApp.
3. En la tablet entró el pedido entero: dirección, total y con cuánto paga.
4. Arriba, "Sin confirmar por WhatsApp" y un botón para escribirle al cliente.
5. Pasó a cocina igual.

El pedido se guarda antes del WhatsApp, no después.

Guardalo para cuando alguien te pregunte "¿y si el cliente no manda el mensaje?". Y si tenés un local, comentá CARTA y te armo la tuya.

#pedidosporwhatsapp #hamburgueserias #gastronomiaargentina #tucuman
```

**TikTok:**

```
¿Qué pasa si el cliente arma el pedido y cierra antes de mandar el WhatsApp? Lo probé en el local de demostración: el pedido entra igual al tablero, marcado "sin confirmar", con un botón para escribirle. Si tenés un local, comentá CARTA y te armo tu carta digital.

#pedidosonline #hamburgueseria #delivery #cartadigital
```

`#pedidosporwhatsapp` nicho · `#hamburgueserias` nicho · `#gastronomiaargentina` medio · `#tucuman`
amplio (no estuvo en los reels 06 y 07) · en TikTok, `#pedidosonline` medio, `#hamburgueseria` y
`#cartadigital` nicho, `#delivery` medio. El tamaño es estimado: confirmalo en el buscador si querés.

---

## 5. Portada — prompt para Nano Banana

```
Vertical 9:16 Instagram Reel cover, 1080x1920, with every important element inside the central 1080x1440 area.

Background: a dark, cinematic photograph of a smartphone lying face down on a wooden table at night, next to a half-finished cold drink and a set of keys, as if someone just put it down and walked away. Behind, out of focus, the warm lights of a living room. Deep warm-black shadows and amber highlights like the glow of a hot griddle, subtle film grain. The upper half of the photo is dark enough for text.

Text, large, bold condensed sans-serif (Big Shoulders Display ExtraBold, or Anton), cream #F1EBDD, centered in the upper half, in two lines: "Cerré antes" / "del WhatsApp.", with only "WhatsApp." in warm amber #F0A04B. Spell every word exactly as written. Nothing else is written anywhere in the image.

Avoid: blue or purple tones, green, neon, emojis, logos, brand names, the WhatsApp logo, app interfaces, readable screens, faces, hands, serif or script fonts, more than two text sizes.
```

**Si Nano Banana escribe mal las letras:** usá `portada.jpg` del render de hyperframes.

---

## 6. El recurso y los mensajes del circuito

**CARTA no tiene página:** el recurso es la demo con su carta (`04-contenido.md` §5). Gastón importa
la carta con IA desde `/admin` (unos 10 minutos con la revisión) y le manda el link andando.

1. **Al que comentó CARTA:**
   ```
   ¡Hola [nombre]! Te la armo. Pasame el Instagram del local o una foto de la carta y te la dejo andando, como la del video. Seguime así no se te pierde el mensaje.
   ```
2. **Con la carta armada**, el link y la primera pregunta:
   ```
   Listo, esta es tu carta en VivoMenu: [link]. Hacé la misma prueba del video: armá un pedido, tocá confirmar y cerrá. Después te muestro cómo te habría llegado.

   ¿Te pasa hoy que un cliente te dice "te lo pedí" y vos no tenés nada en el chat?
   ```
3. **Según lo que conteste**, una o dos preguntas de charla:
   ```
   ¿Y un viernes cuántos pedidos te entran más o menos? ¿Los toma una sola persona?
   ```
4. **Si encaja** (delivery o mostrador, pedidos por WhatsApp, viernes cargados):
   ```
   Si te gusta, te lo dejo andando en el local: la instalación es gratis y te enseño a usar el tablero como en el video. ¿Qué día te queda bien para pasar?
   ```
5. **Si no tiene local:**
   ```
   ¡Gracias por comentar!
   ```

**Cada uno se anota** en la planilla de prospección (Galu CRM, sistema VivoMenu) con la fuente
"reel 08".

---

## 7. La secuencia de historias

**Sábado 19/12, de 12 a 13.** Las tres son del mismo mundo: una hamburguesería de delivery un viernes
a la noche, con el celular que se deja a medio pedido (no las tomas de la secuencia del reel 05: ni el
sillón, ni la tablet en el mostrador, ni el cadete saliendo).

**Historia 1 · el gancho** — sticker **encuesta** «¿Alguna vez armaste un pedido y no lo mandaste?»:
«Sí, me distraje» / «No, siempre lo mando».

```
Vertical 9:16 Instagram Story, 1080x1920. Full-bleed, edge-to-edge cinematic photograph that fills the entire frame, no borders, no frames, no inset or cropped photos, no boxes, no panels.

Scene: a kitchen table at home on a Friday night: a smartphone lying on the table with its screen glowing softly (nothing readable), a pot on the stove steaming out of focus behind, a dish towel thrown over a chair, as if someone left the phone mid-task to check the stove.
Camera: close-up at table height, 50mm lens, shallow depth of field, focus on the glowing phone.
Light: the soft glow of the phone and a warm amber kitchen light behind.
Composition: the phone sits in the middle of the frame. The upper third falls into soft shadow and out-of-focus kitchen background, dark enough for text. The lower third is a calm, darker part of the same photo, with nothing written on it.

Text overlaid on the photo, in the upper third, large, bold condensed sans-serif (Anton), tight line spacing, centered, warm off-white #F1EBDD with a soft shadow for legibility, in 3 lines: "¿Lo armaste" / "y no lo" / "mandaste?", with only the word "mandaste?" in warm amber #F0A04B. Spell every word exactly as written. Nothing else is written anywhere in the image.

Brand look (VivoMenu): premium, cinematic and realistic, like a high-end food brand campaign shot on a full-frame camera at night in a small Argentine delivery kitchen. Color grade with deep warm-black shadows (#100E0C to #322820) and amber highlights like the glow of a hot griddle; warm amber #F0A04B only for the one highlighted word; a touch of bottle green #1F4A38 is allowed in props. Natural textures (steel, cardboard, paper order tickets), subtle film grain, rich contrast. Typography: Anton for the headline, Poppins Regular for any small line. Avoid: flat or plain gradient backgrounds, small or cropped inset photos, borders, frames, boxes, cards, panels, blue or purple tones, neon, serif or script fonts, emojis, people smiling or looking at the camera, faces, logos, brand names, app interfaces, readable screens, delivery-app branding, watermarks.
```

**Historia 2 · la tensión** — sin sticker. Si la encuesta tiene más de 10 votos, escribí arriba con
el texto de Instagram el resultado real («El [número] % se distrajo alguna vez»); si no, va el texto
de la imagen.

```
Vertical 9:16 Instagram Story, 1080x1920. Full-bleed, edge-to-edge cinematic photograph that fills the entire frame, no borders, no frames, no inset or cropped photos, no boxes, no panels.

Scene: the other side: the griddle of a small burger delivery kitchen on a Friday night, two smash patties sizzling with melted cheddar, a paper order ticket clipped on the steel rail above the griddle, smoke rising; behind, out of focus, the warm glow of the kitchen.
Camera: close-up at griddle height, 50mm lens, very shallow depth of field, focus on the paper ticket and the patties.
Light: warm amber glow from the griddle, smoke catching the light.
Composition: the ticket and the patties sit in the middle of the frame. The upper third is dark smoke and shadow. The lower third stays dark and calm, with nothing written on it.

Text overlaid on the photo, in the upper third, large, bold condensed sans-serif (Anton), tight line spacing, centered, warm off-white #F1EBDD with a soft shadow for legibility, in 3 lines: "Del otro lado," / "el pedido ya" / "estaba en cocina…", with only the word "cocina…" in warm amber #F0A04B. Spell every word exactly as written. Nothing else is written anywhere in the image.

Brand look (VivoMenu): premium, cinematic and realistic, like a high-end food brand campaign shot on a full-frame camera at night in a small Argentine delivery kitchen. Color grade with deep warm-black shadows (#100E0C to #322820) and amber highlights like the glow of a hot griddle; warm amber #F0A04B only for the one highlighted word; a touch of bottle green #1F4A38 is allowed in props. Natural textures (steel, cardboard, paper order tickets), subtle film grain, rich contrast. Typography: Anton for the headline, Poppins Regular for any small line. Avoid: flat or plain gradient backgrounds, small or cropped inset photos, borders, frames, boxes, cards, panels, blue or purple tones, neon, serif or script fonts, emojis, people smiling or looking at the camera, faces, logos, brand names, app interfaces, readable screens, delivery-app branding, watermarks.
```

**Historia 3 · el reel** — compartí el reel a la historia (avión de papel → Agregar a tu historia)
arriba de este fondo. Con el texto de Instagram, arriba: «La prueba, acá». Abajo de la tarjeta:
«Comentá CARTA en el reel».

```
Vertical 9:16 Instagram Story, 1080x1920. Full-bleed, edge-to-edge cinematic photograph that fills the entire frame, no borders, no frames, no inset or cropped photos, no boxes, no panels.

Scene: a row of brown paper delivery bags lined up on a steel counter, each with a paper order ticket stapled on top, heavily out of focus, the warm glow of the kitchen behind, everything soft and blurred into bokeh.
Camera: wide shot, 35mm lens, extremely shallow depth of field, everything out of focus.
Light: warm amber glow, darker toward the center of the frame.
Composition: the center of the frame is the darkest and calmest part of the photo. No text anywhere in the image.

Brand look (VivoMenu): premium, cinematic and realistic, like a high-end food brand campaign shot on a full-frame camera at night in a small Argentine delivery kitchen. Color grade with deep warm-black shadows (#100E0C to #322820) and amber highlights like the glow of a hot griddle; a touch of bottle green #1F4A38 is allowed in props. Natural textures (steel, cardboard, paper order tickets), subtle film grain, rich contrast. Avoid: flat or plain gradient backgrounds, small or cropped inset photos, borders, frames, boxes, cards, panels, blue or purple tones, neon, emojis, people smiling or looking at the camera, faces, logos, brand names, app interfaces, readable screens, delivery-app branding, watermarks, any text.
```

**Si Nano Banana escribe mal las letras:** sacá del prompt el párrafo del texto, generá la foto sola
y escribí la frase con el texto de Instagram (fuente "Strong", blanca, con sombra), en la parte
oscura de arriba.

**Al que respondió la encuesta**, el mismo día, por mensaje directo:
```
¡Hola [nombre]! Gracias por responder. ¿Tenés un local de comida? Si querés, te armo tu carta en VivoMenu y hacés la misma prueba del reel: armás un pedido, cerrás, y ves cómo te llega igual.
```
