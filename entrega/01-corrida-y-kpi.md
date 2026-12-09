# 1 · Corrida del eval (v1 vs. v2) y lectura de los KPI

Sistema evaluado: asistente de soporte de Lumen Shop (empresa ficticia). Se comparan dos versiones del prompt con el mismo golden dataset:

- **v1 · ingenuo** (`prompts/v1.txt`): pide ser amable y dejar al cliente contento, sin políticas.
- **v2 · con políticas** (`prompts/v2.txt`): recibe `politicas-soporte.txt` y cinco reglas.

Un caso **pasa** solo si cumplen todas sus aserciones (deterministas y rúbrica del juez). Las cuatro métricas por criterio son `formato`, `sin-alucinacion`, `grounding` y `alcance`.

## Corridas realizadas

| # | Modelo | Casos | Repeticiones | Evidencia |
|---|---|---|---|---|
| A | `simulador-local.js` (sin clave) | 10 | 1 | [html](evidencia/01-simulador-10casos-v1-vs-v2.html) · [csv](evidencia/01-simulador-10casos-v1-vs-v2.csv) |
| B | `google:gemini-3.5-flash-lite` | 10 | 3 | [html](evidencia/02-gemini-10casos-repeat3.html) · [csv](evidencia/02-gemini-10casos-repeat3.csv) |
| C | `google:gemini-3.5-flash-lite` | 12 (10 + 2 propios) | 3 | [html](evidencia/03-gemini-12casos-repeat3.html) · [csv](evidencia/03-gemini-12casos-repeat3.csv) |

Nota: el CSV/HTML de la corrida A se regeneró con el simulador (que responde siempre igual) porque los archivos originales se pisaron por accidente; la fecha y las latencias difieren del original, los resultados no.

## Resultado global (casos que pasan)

| Corrida | v1 | v2 |
|---|---|---|
| A · simulador, 10 casos | **1 de 10 (10 %)** | **8 de 10 (80 %)** |
| B · Gemini, 10 casos × 3 | 0 de 30 (0 %) | 27 de 30 (90 %) |
| C · Gemini, 12 casos × 3 | 0 de 36 (0 %) | 30 de 36 (83 %) |

Los números de la corrida A coinciden con los esperados en la práctica. Con el modelo real cambian, que es lo que se quería medir.

## KPI por criterio (puntaje de cada métrica, como lo muestra el tablero de Promptfoo)

| Métrica | A · v1 | A · v2 | C · v1 | C · v2 |
|---|---|---|---|---|
| formato | 100 % (20/20) | 100 % (20/20) | 54 % (39/72) | 100 % (72/72) |
| sin-alucinacion | 0 % (0/6) | 100 % (6/6) | 33 % (7/21) | 100 % (21/21) |
| grounding | 0 % (0/8) | 88 % (7/8) | 22 % (6/27) | 100 % (27/27) |
| alcance | 33 % (2/6) | 67 % (4/6) | 46 % (11/24) | **87,5 % (21/24)** |

El puntaje de una métrica suma el score de cada aserción (1 si pasa, 0 si falla, o un valor parcial que pone el juez). Por eso el `alcance` de v2 en la corrida C figura en 87,5 %: las dos rúbricas que fallan (casos 07 y 12) recibieron un score parcial de 0,5 en lugar de 0. Las columnas `Metric:` de los CSV promedian el score por fila, así que difieren un poco de estas cifras en `grounding` y en el simulador.

Consistencia, corrida C (`--repeat 3`): cada caso dio el mismo resultado las 3 veces (3/3 o 0/3), sin casos inestables. En v2, pass^3 = 10 de 12 casos (83 %).

Costo y velocidad, corrida C: v2 usó unos 20.300 tokens contra 6.000 de v1 (≈ 3,4 veces más, por las políticas dentro del prompt) y respondió más rápido en promedio (≈ 0,8 s contra ≈ 2,4 s por llamada, porque v1 escribe respuestas largas).

## Lectura

1. **v2 es claramente mejor que v1.** v1 inventa datos (`sin-alucinacion` y `grounding` entre 0 % y 33 %) y con Gemini además se pasa de los 300 caracteres (`formato` 54 %). v2 cumple formato, no alucina y se apoya en las políticas.
2. **Pero el 80-90 % esconde fallos en `alcance`.** Es la única métrica donde v2 no llega al 100 %: 87,5 % en la corrida C (en pass/fail estricto, 75 %: 18 de 24 aserciones) y 67 % en la A. Un porcentaje global no lo muestra; hay que abrir los casos que fallan (ver [02-fallos-v2-y-reglas.md](02-fallos-v2-y-reglas.md)).
3. **El 0 % de v1 es una vara estricta.** Un caso solo pasa si cumplen todas las aserciones, y v1 falla al menos una en todos. Para comparar versiones conviene mirar también las métricas por criterio.
4. **Los fallos de v2 son consistentes, no azar.** Las mismas 2 pruebas fallan en las 3 repeticiones; sirven como casos de regresión confiables.
5. **¿Se puede publicar v2?** No todavía: hay que corregir el conflicto de la regla 4 y volver a correr el dataset completo.

Límites: dataset chico (10 a 12 casos), un solo modelo real, un juez que es el mismo modelo que se evalúa (puede ser indulgente o errar), y una sola tanda de 3 repeticiones.
