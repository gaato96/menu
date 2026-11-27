# Cómo se pide (y cómo se hace) la edición de un reel de VivoMenu

**Escrito el 2026-11-27**, después de la primera edición del reel 01. Gastón la revisó y marcó los
mismos errores que ya había corregido en Galu (`Contenido/web-galu/.claude/skills/paquete-reel/
referencias/edicion-motion.md`, de donde sale la mitad de esto):
- subtítulos de una o dos palabras que cambiaban antes de poder leerse;
- el subtítulo repetía lo que ya estaba escrito en el gráfico ("veintiuna treinta" debajo de 21:30);
- escenas que se vaciaban: un elemento entraba, se iba, y quedaba la pantalla sola;
- tramos largos con un solo elemento (el sello de "LOCALES INVENTADOS" solo durante 3 s);
- dibujos que no se entendían (una línea suelta como "mano");
- animaciones encimadas (la burbuja de audio tapada por los mensajes nuevos);
- "VivoMenu" escrito en el subtítulo en vez del logo.

**Esto manda sobre el §3 del SKILL.md y sobre `marketing/contenido/reels/PRODUCCION.md`.** El
prompt de edición de cada paquete lo copia entero en sus palabras, porque se pega solo.

---

## 1. La idea en una frase (va al principio del prompt)

> Cada tramo de la voz es **una sola escena que se va armando**. Los elementos entran cuando la voz
> los nombra, **se quedan, se acumulan y cambian de estado**, y la escena se va recién en el corte
> al tramo siguiente. Los motion graphics **muestran el mecanismo o la consecuencia** de lo que dice
> la voz; **nunca repiten las palabras del subtítulo**. El subtítulo y el gráfico se reparten el
> trabajo: lo que está escrito en uno no está escrito en el otro.

## 2. La escena acumulativa

- **Un tramo = una escena.** Nada sale de pantalla antes del corte. Si algo ya cumplió, se apaga
  (opacidad 0,4), se achica o se corre, pero no se va.
- **Construir → transformar → resolver**, cada momento atado a una palabra de la voz:
  1. **Construir:** entran los elementos de a uno, cuando la voz los nombra.
  2. **Transformar:** esos mismos elementos cambian: se ordenan, se llenan, vuelan a otro lugar, se
     prenden en ember. Un cambio de estado retiene más que un elemento nuevo.
  3. **Resolver:** la pantalla queda **llena, con 3 a 6 piezas relacionadas**, flotando o latiendo
     hasta el corte.
- **Desde el primer segundo del tramo hay algo en pantalla** que no sea el fondo: lo que viene del
  tramo anterior, el actor de la frase (la fachada del local del que se habla) o un fondo vivo
  (partículas, mapa tenue). Nunca un fondo liso con un subtítulo solo.
- **Los elementos viajan entre escenas.** En el reel 01: las dos fachadas del tramo 2 vuelan al mapa
  y se hacen pines; la comanda del tramo 5 vuelve en el 7 y se mete en la caja de la moto.
- **Los dos locales tienen identidad propia sin palabras:** una fachada chica con una flecha (← la de
  la izquierda, → la de la derecha) en la esquina de su escena. Nunca un rótulo "IZQUIERDA".
- **Nada encimado.** Lo que se apila, se apila en una columna que empuja (como un chat), no un globo
  encima de otro. Ningún texto se sale de su caja.
- **Dibujos que se entienden solos:** si un dibujo necesita explicación (una "mano" hecha con dos
  curvas), se cambia por otro objeto (billetes en abanico, una billetera, una bolsa).
- **Prohibido:** un ícono solo en el medio, tildes para decir "es verdad", sacar y poner íconos de a
  uno, y escenas que terminan con menos cosas de las que tenían.

## 3. Tiempos mínimos

- Un elemento queda **por lo menos 1,5 s**, y lo normal es que se quede hasta el corte.
- Entradas de 0,3 a 0,6 s (`back.out` o `power3.out`); entre dos entradas, por lo menos 0,25 s.
- Si la voz nombra algo durante menos de 0,4 s, el gráfico entra en esa palabra y se queda.
- **Nunca más de 1,5 s sin movimiento**: zoom lento de la escena, latidos, contadores, partículas,
  brillos. Se revisa con `snapshot` cada 0,75 s.

## 4. Subtítulos

- **Bloques de 3 a 5 palabras, en 1 o 2 renglones parejos** (`text-wrap: balance`). Nunca un renglón
  con una palabra sola, nunca un bloque de una palabra.
- **El bloque se va completando palabra por palabra con la voz** (pop de 0,8 a 1 en 0,16 s) y se
  queda **hasta que empieza el bloque siguiente**: no desaparece entre palabras.
- Schibsted Grotesk 800 en MAYÚSCULAS, 70 px, crema con contorno `#100E0C` de 12 px; en los tramos
  de fondo crema, tinta `#241B14` con contorno crema. Una palabra clave por bloque en ember.
  Siempre en la misma franja: de y = 1150 a y = 1330.
- **El subtítulo se saltea lo que ya está escrito en pantalla:**
  - una hora o un número que el gráfico muestra en cifras ("veintiuna treinta" → solo el cartel
    21:30; "doce pedidos" con dos contadores en 12 → "les entran pedidos");
  - una palabra escrita en un sello, una burbuja, una caja o una etiqueta ("Precio, agregados,
    dirección" con las tres burbujas → sin subtítulo mientras entran);
  - el gancho, si está escrito grande en el primer cuadro.
- **"VivoMenu" en la voz es el logo, no la palabra:** el logo entra en el subtítulo en su lugar (y,
  si suma, se estampa en el gráfico).
- **Cómo se marca:** el paquete trae `subtitulos.txt`, el guion con `|` donde corta cada bloque,
  `[ … ]` en lo que no va y `{logo}` en VivoMenu. `armar.py` lo arma solo y avisa ("ojo: bloque de
  2 palabras") si algo quedó corto.

## 5. Complementar, no repetir

| Lo que dice la voz | Gráfico que repite (mal) | Gráfico que complementa (bien) |
|---|---|---|
| «son inventadas» | el subtítulo "SON INVENTADAS" y el sello a la vez | el sello "LOCALES INVENTADOS" y el subtítulo se saltea esas palabras |
| «le llegan doce chats» | "12 CHATS" escrito | doce globitos que vuelan adentro del celular |
| «ocho mensajes por pedido» | "8 mensajes por pedido" escrito y en el subtítulo | el 8 grande + ocho globitos que se llenan; el subtítulo dice "mensajes por pedido" |
| «el que esperó cuarenta minutos» | "esperando" escrito | reloj de arena que se da vuelta + 40:00 corriendo |
| «el viernes que viene» | "VIERNES" otra vez | un almanaque que pasa las hojas |
| «te armo la tuya en VivoMenu» | la palabra VivoMenu | la carta que se arma fila por fila y el logo que se estampa |

**Variedad:** nunca el mismo dibujo ni la misma animación en dos tramos seguidos. Cada tramo tiene su
mecanismo: llenar, ordenar, apilar, volar, sellar, imprimir, cruzar, elegir.

## 6. Marca fija en todo el reel

- **El logo de VivoMenu chico arriba a la izquierda, del cuadro 0 hasta el cierre**
  (`compositions/marca.html`, 118 px en x = 52, y = 178, sobre un disco crema). El contenido de las
  escenas empieza debajo, en y = 320.
- **El cierre fijo** (`compositions/cierre.html`, 2,6 s): el logo grande golpea, se escribe
  «@vivomenu.app» y el botón ember «Seguir» late dos veces. Lo agrega `armar.py`.
- Tres fondos que se alternan (noche `#100E0C`, crema `#F1EBDD`, verde `#1F4A38`), con transición de
  6 a 8 cuadros (barrido, máscara, corte con flash).

## 7. La ficha de cada tramo (lo que trae el §2 del paquete y el prompt)

```
Tramo N · «frase de la voz» · fondo ⟨noche / crema / verde⟩ · entra con ⟨barrido / máscara / flash⟩
Metáfora: ⟨qué objeto o sistema representa la idea, en una línea⟩
Desde el segundo 0: ⟨qué hay en pantalla antes de la primera palabra gatillo⟩
Construir:   «palabra» → ⟨entra X⟩ · «palabra» → ⟨entra Y⟩
Transformar: «palabra» → ⟨X e Y cambian⟩
Resolver:    ⟨cómo queda la pantalla al final, llena, con 3 a 6 piezas⟩
En pantalla escrito: ⟨los textos y números del gráfico; el subtítulo se los saltea⟩
Pasa al siguiente: ⟨qué elemento viaja, o "corte con …"⟩
Sonido: ⟨un efecto por acción visible, con su palabra⟩
```

## 8. Sonido

Sin música (Gastón la suma al publicar). Un efecto por cada acción visible, de `assets/sfx/`, a
volumen 0,2 a 0,35: pop al entrar, whoosh al moverse o cambiar de escena, notificación por mensaje,
click por comanda o resaltado, golpe de bajo en la revelación y en el logo, tipeo en la caja,
glitch cuando algo se rompe, brillo cuando se resuelve. La mezcla final a −14 LUFS (la voz mono
suena 3 dB más fuerte en estéreo: se mide el MP4, no el audio suelto).

## 9. La muestra de 7 segundos (antes de todo lo demás)

La sesión de edición **no hace el reel entero de una**: arma los tramos que entran en los primeros
7 segundos con todas las reglas (logo chico, subtítulos en bloques, escena que se acumula, sonido),
renderiza `renders/muestra-7s.mp4` y **frena a preguntarle a Gastón** si le gusta el estilo. Recién
con su visto bueno sigue con el resto, y aplica a todo lo que él haya corregido en la muestra.

## 10. Control antes de renderizar

`snapshot` cada 0,75 s, mirado en tamaño de celular:
- [ ] ¿Hay algún cuadro con solo el fondo y un subtítulo?
- [ ] ¿Algún tramo termina con menos piezas de las que tuvo, o con un solo elemento?
- [ ] ¿Algún bloque de subtítulo tiene una o dos palabras, o un renglón con una palabra sola?
- [ ] ¿Alguna palabra o número del subtítulo está también escrito en el gráfico?
- [ ] ¿"VivoMenu" aparece escrito en vez del logo?
- [ ] ¿Algo se encima o se sale de su caja?
- [ ] ¿Algún dibujo no se entiende sin explicación?
- [ ] ¿El logo chico está arriba en todos los cuadros hasta el cierre?
- [ ] ¿Algún dibujo o animación se repite en dos tramos seguidos?
- [ ] ¿En qué segundo se iría alguien? Ese tramo se rehace.
