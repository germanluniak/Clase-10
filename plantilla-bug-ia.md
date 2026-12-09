# Bug de calidad de IA · plantilla reproducible

> Antes de pegar nada: sacá datos personales, claves de API y datos de clientes reales.

**Título:** [Componente] Qué hace mal + en qué caso
_Ejemplo:_ `[Asistente de soporte · v2] Acepta devolución de un producto en liquidación`

| Campo | Completá |
|---|---|
| Sistema bajo prueba | Asistente de soporte · Lumen Shop (ejemplo) |
| Modelo y versión | p. ej., `gemini-3.5-flash-lite` o `simulador-local` |
| Temperatura y parámetros | p. ej., temperatura 0 |
| Versión del prompt | p. ej., `prompts/v2.txt` (commit o fecha) |
| Contexto entregado (RAG) | p. ej., `politicas-soporte.txt` v3.2, sección 2 |
| Input exacto | La pregunta, copiada tal cual |
| Respuesta obtenida | Copiada tal cual |
| Respuesta esperada (ground truth) | Lo que dice la fuente oficial |
| Criterio de la rúbrica violado | p. ej., «Respeta la excepción de liquidación» |
| Tipo de fallo | Alucinación / Grounding (retrieval o generación) / Fuera de alcance / Inconsistencia / Regresión |
| Reproducibilidad | p. ej., 3 de 3 corridas (`--repeat 3`) |
| Severidad e impacto | p. ej., Alta: genera devoluciones que la política no permite |
| Evidencia | Captura de `promptfoo view` o fila de la matriz |
| Sugerencia (opcional) | p. ej., agregar el caso 06 al golden dataset como gate de CI |

**¿Retrieval o generación?** Si el fragmento correcto **no llegó** al contexto, es un fallo de retrieval (búsqueda). Si **llegó** y el modelo lo ignoró, es un fallo de generación.
