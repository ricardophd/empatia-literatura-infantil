# Datos (anonimizados)

Todos los archivos de esta carpeta están **anonimizados**: los nombres de los
estudiantes se reemplazaron por códigos `E01`–`E10`. Los microdatos crudos
(con nombres) **no** forman parte del repositorio; ver `../data_raw/README.md`.

## `empatia_escala.csv`
Respuestas a la adaptación de la Escala de Empatía de Bryant (22 ítems dicotómicos).
Una fila por aplicación (pretest o postest).

| Columna | Descripción |
|---|---|
| `codigo` | Identificador anónimo del estudiante (E01–E10) |
| `submitdate` | Fecha/hora de envío. `2026-04-21` = pretest; `>= 2026-06-20` = postest |
| `sexo` | Sexo reportado |
| `grado` | Grado escolar |
| `item1`–`item22` | Respuesta a cada ítem: `1` = Sí, `2` = No |

## `actividades.csv`
Registro de las seis sesiones de la intervención. Una fila por sesión.

| Columna | Descripción |
|---|---|
| `fecha` | Fecha de la actividad |
| `actividad[SQ001]` | Nombre de la obra/actividad |
| `actividad[SQ002]` | Objetivo |
| `actividad[SQ003]` | Duración |
| `E0X_asistio` | Asistencia del estudiante E0X: `1` = Sí, `2` = No |
| `E0X_participacion` | Participación si asistió: `2` = Totalmente, `1` = Parcialmente, `0` = No |
| `analisisdiario` | Reflexión del diario de campo (texto depurado de nombres) |

## `bryant_items.csv`
Diccionario de los ítems de la escala.

| Columna | Descripción |
|---|---|
| `var_id` | Identificador del ítem (`empatia_item1` …) |
| `var_label` | Texto del ítem |
| `var_direction` | Dirección de puntuación: `+` directo, `-` inverso |

## Puntuación
La respuesta empática recibe 1 punto y la no empática 0. En ítems `+` la
respuesta empática es «Sí» (1); en ítems `-` es «No» (2). El puntaje total es
la suma (rango 0–22); con ítems faltantes se prorratea sobre los válidos.
