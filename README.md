# Clase 10 · Testing de sistemas con IA (evals con Promptfoo)

Práctica de la Clase 10: evaluar el asistente de soporte de **Lumen Shop** (empresa ficticia) comparando dos versiones de su prompt (v1 ingenuo vs. v2 con políticas) con un golden dataset y Promptfoo.

## Qué contiene la entrega

| Entregable | Dónde |
|---|---|
| Corrida del eval (v1 vs. v2) y lectura de los KPI | [`entrega/01-corrida-y-kpi.md`](entrega/01-corrida-y-kpi.md) |
| Los dos casos que fallan en la v2 y la regla del prompt que los causa | [`entrega/02-fallos-v2-y-reglas.md`](entrega/02-fallos-v2-y-reglas.md) |
| 2 casos propios agregados al dataset | `promptfooconfig.yaml`, casos **11** (borde: envío a USD 49,90) y **12** (fuera de alcance: cancelar un pedido) |
| Bug reportado con la plantilla del kit | [`entrega/03-bug-caso-12.md`](entrega/03-bug-caso-12.md), con la plantilla [`plantilla-bug-ia.md`](plantilla-bug-ia.md) |
| Evidencia de las corridas (HTML y CSV) | [`entrega/evidencia/`](entrega/evidencia/) |

## Resumen

| Corrida | v1 | v2 |
|---|---|---|
| Simulador, 10 casos | 1 de 10 (10 %) | 8 de 10 (80 %) |
| Gemini, 12 casos × 3 repeticiones | 0 de 36 (0 %) | 30 de 36 (83 %) |

- v2 mejora todo menos `alcance` (87,5 %). Los fallos vienen de la **regla 4** del prompt («no ofrezcas pasar con una persona»), que choca con las políticas, y de la **regla 5** (una sola oración) en el caso de liquidación.
- Los casos propios sirven: el 12 detecta que v1 simula una cancelación y que v2 no deriva al formulario.

## Cómo reproducirlo

Requisito: Node.js 22.22 o superior.

```bash
# Sin clave (simulador): editá x-modelo en promptfooconfig.yaml a file://simulador-local.js
npx promptfoo@latest eval
npx promptfoo@latest view

# Con Gemini: copiá .env.example como .env, pegá tu GOOGLE_API_KEY y corré
npx promptfoo@latest eval --repeat 3
```

Con el simulador el dataset de 10 casos da v1 10 % y v2 80 %. `promptfooconfig.yaml` viene con Gemini y los 12 casos. La guía original del kit está en [`README-kit.md`](README-kit.md).

## Cambios sobre el kit base

- Casos 11 y 12 agregados a `promptfooconfig.yaml`; `outputPath` apunta a `resultados/ultima-corrida.*` (carpeta fuera de Git).
- `.gitignore`: se quitó la línea `!.env` (volvía a incluir el archivo con la clave en Git) y se agregó `!.env.example` (`.env.*` lo ignoraba).
- Se agregó `.env.example` (el README del kit lo menciona).
- El `README.md` del kit pasó a `README-kit.md`.

AcademiaQA · kit de SimonethG · entrega de German Luñak
