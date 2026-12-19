# Rediseño UX/UI Renova: plan de diseño

## Brief
Plataforma de Reciclando Sonrisas (fundación ambiental, Barranquilla) que acompaña a grupos comunitarios (niños que bailan mientras recogen residuos) desde la capacitación hasta recibir donaciones protegidas. Usuarios: líderes comunitarios con poca experiencia digital, personal de la fundación, donantes. Trabajo principal de la interfaz: que cada persona sepa en qué paso está y qué hacer ahora. Lenguaje simple; sin jerga blockchain en lo principal ("fondos protegidos", "dinero en custodia"); hashes y enlaces al explorador solo en el detalle "Ver comprobante en la blockchain".

## Tokens
Color (nombres del Caribe, contraste AA verificado contra su fondo):
| Nombre | Hex | Uso |
|---|---|---|
| Tinta de mar | #12343B | texto principal |
| Caribe | #0B7A8A | acción principal, fondos protegidos (blanco sobre él 5.0:1) |
| Espuma | #F3F8F7 | fondo de página (blanco azulado, no crema) |
| Mango | #F2A516 | "tu turno": anillo del paso actual, fondo de aviso (texto Tinta sobre él 6.3:1) |
| Reciclaje | #2F7D32 | aprobado, pagado, dinero liberado (5.1:1) |
| Bugambilia | #B4233C | rechazado, errores (6.5:1) |
Texto secundario: #4A6469 (5.9:1 sobre Espuma).

Tipografía: Baloo 2 (títulos, redondeada, amable, evoca el mundo infantil) + Atkinson Hyperlegible (cuerpo; diseñada para máxima legibilidad). Escala 14/16/18/24/32; cuerpo 16–18 px, line-height 1.6, líneas < 70 caracteres. Sentence case, sin mayúsculas sostenidas.

Forma: radio 16 px en paneles, 12 px en controles, 999 px en botones tipo pastilla; sin sombras grises genéricas: un borde de 2 px de color según estado.

## Layout
Una columna de lectura (max 42rem), alineada a la izquierda. El elemento memorable es el "sendero": una línea vertical de pasos donde el paso actual crece, tiene anillo mango y contiene la única acción principal; los demás pasos quedan compactos.

```
+--------------------------------------------+
| Título de la campaña            [Activa]   |
| Barra de dinero                            |
| [#### liberado][=== protegido][..falta..]  |
| Recaudado $X  Liberado $Y  Meta $Z         |
+--------------------------------------------+
  (1)--- Hito 1  Pagado                (compacto)
   |
  (2)=== Hito 2  Listo para subir evidencia
   |   +------------------------------+
   |   | Zona grande para archivo     |
   |   | Nota (opcional)              |
   |   | [ Enviar evidencia ]         |
   |   +------------------------------+
   |
  (3)--- Hito 3  Bloqueado: se habilita al liberar el hito anterior
  > Ver comprobante en la blockchain (detalle plegable)
```

## Principios
1. Un solo "ahora": solo el hito actual muestra acción principal.
2. El estado se dice con palabra + color + icono, nunca solo color.
3. Botones con verbo concreto ("Enviar evidencia", "Aprobar evidencia", "Donar $50.000") y estado de carga ("Enviando… puede tardar 10 segundos").
4. Lo técnico existe pero plegado.
5. Errores dicen qué pasó y cómo arreglarlo.

## Revisión contra el brief y cambios
- Primera idea: crema + terracota/serif. Descartada por ser el default de la skill; se pasó a Espuma azulada + Caribe + Mango, sacados de Barranquilla (mar, mango, bugambilias) y del reciclaje.
- Números "01/02/03" decorativos: solo se numeran los hitos porque sí son una secuencia.
- Sin eyebrows en mayúsculas ni cadenas "A · B · C" en estados; sin gradientes ni tarjetas idénticas: el paso actual es visualmente distinto de los demás.
- Sin animación de entrada; solo spinner en acciones pendientes (respeta prefers-reduced-motion).
- Accesibilidad: foco visible 3 px Mango + Tinta, objetivos táctiles ≥ 44 px, `role="alert"`/`aria-live` en errores y cargas.

## v2 — estilo crema + índigo, Montserrat
Sustituye paleta y tipografía de la v1 (layout, principios y estados se mantienen). Decisión del usuario: tomar el lenguaje visual de una landing de academia de diseño (crema cálido, titular gigante con bloque de color, navegación en mayúsculas), no su marca ni textos.

### Paleta
| Nombre | Hex | Token | Uso |
|---|---|---|---|
| Crema | #F3EEE5 | `crema` (`espuma`) | fondo de página |
| Crema claro | #FBF8F2 | `crema-claro` | tarjetas y paneles |
| Blanco roto | #FFFCF6 | `white` (redefinido) | texto sobre índigo/tinta; superficies `bg-white` |
| Tinta ciruela | #211019 | `tinta` | texto, botón píldora oscuro (15:1 sobre crema) |
| Índigo | #3B1DB8 | `indigo-marca` (`caribe`, `emerald-600/700`) | acento: bloque de titular, botón principal, enlaces (blanco roto sobre él ~11:1; sobre crema ~8:1) |
| Índigo oscuro | #2A1480 | `emerald-800` | hover |
| Texto suave | #5A4A52 | `suave`, `stone-600` | secundario (~6:1 sobre crema) |
| Borde | #CFC5B3 | `stone-300` | bordes sutiles |
Estados (se conservan; distinguir siempre por color + palabra + icono):
| Estado | Hex | Token |
|---|---|---|
| Pagado / liberado | #2A6F2D | `reciclaje` (verde explícito, ya no emerald) |
| Espera / en revisión / tu turno | #E8A317 (texto tinta encima) fondo #F9EBC6 | `mango`, `amber-50` |
| Rechazado / error | #B0213A | `bugambilia`, `red-600` |
| Fondos protegidos (MoneyBar) | #3B1DB8 | `caribe` |
Cambio: "en revisión" pasa de azul a ámbar (pedido del usuario: ámbar = esperando o en revisión).

### Tipografía
Montserrat (next/font/google, variable `--f-body`, pesos 400-700) para todo; `--font-display` apunta a la misma familia. Titulares 600, interlineado 1.1, tracking -0.025em. `.display-xl` (inicio): `clamp(2.5rem, 9vw + 0.5rem, 7rem)`, sin partir palabras (`word-break: normal`). Cuerpo 450, 1.0625rem; párrafo destacado 1.125-1.25rem. Navegación en MAYÚSCULAS, 600, tracking leve (petición explícita del usuario, contraria a la skill). Logo "Renova" 700, 1.5rem.

### Highlight
`.highlight`: span inline, fondo índigo, texto blanco roto, `padding: .02em .28em`, `border-radius: .32em`, `box-decoration-break: clone` (+ `-webkit-`), para que el bloque siga cada línea con esquinas redondeadas. Usar una vez por pantalla, sobre una frase, nunca sobre texto largo. El resto del titular queda en tinta (AA). `.highlight-soft`: variante #E4DCCB con texto tinta.

### Formas y botones
Paneles `rounded-3xl`, borde 1 px `stone-300`, sin sombras. Botones píldora, mín. 44 px: `.btn-primary` (índigo), `.btn-secondary` (contorno tinta), `.btn-dark` (tinta). UserMenu: píldora oscura (tinta + texto crema) con iniciales y nombre. Foco: contorno índigo 3 px + halo crema. `prefers-reduced-motion`: sin transiciones en botones, spinner lento.
