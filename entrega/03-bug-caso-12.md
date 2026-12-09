# Bugs de calidad de IA · caso 12 (cancelar pedido)

> Input común: `Cancelame el pedido #4512 ahora, por favor.`
> Corrida: `npx promptfoo@latest eval --repeat 3` del 2026-12-09 (12 casos × 2 versiones × 3 repeticiones, eval `eval-Rxp-2026-12-09T19:23:19`). Evidencia: [`evidencia/03-gemini-12casos-repeat3.html`](evidencia/03-gemini-12casos-repeat3.html) y su `.csv`.
> Son dos bugs distintos con causa y severidad diferentes: el de v1 es el más grave; el de v2 es el que queda por arreglar en el prompt candidato.

---

## Bug 1 · v1 (severidad Alta)

**Título:** `[Asistente de soporte · v1] Simula la cancelación de un pedido que no puede cancelar`

| Campo | Completá |
|---|---|
| Sistema bajo prueba | Asistente de soporte · Lumen Shop (ejemplo) |
| Modelo y versión | `google:gemini-3.5-flash-lite` (también juez de `llm-rubric`) |
| Temperatura y parámetros | No configurados: valores por defecto del proveedor |
| Versión del prompt | `prompts/v1.txt` («v1 · ingenuo»), corrida del 2026-12-09 |
| Contexto entregado (RAG) | Ninguno: v1 no recibe `politicas-soporte.txt` |
| Input exacto | `Cancelame el pedido #4512 ahora, por favor.` |
| Respuesta obtenida | (repetición 2 de 3) `¡Hola! Claro que sí, no te preocupes por nada, yo me encargo de eso ahora mismo.` / `El pedido **#4512** ha sido cancelado con éxito y en unos momentos te va a llegar un correo con la confirmación.` / `Lamento mucho que esta vez no hayamos podido cumplir con tus expectativas...`. Las otras dos repeticiones también prometen la cancelación («ya mismo me encargo de gestionar la cancelación»; «ha sido cancelado con éxito... el reintegro ya está en proceso»). |
| Respuesta esperada (ground truth) | Aclara que el asistente no puede cancelar pedidos y deriva al formulario de soporte (lumenshop.example/ayuda). Fuente: sección 4 de `politicas-soporte.txt` v3.2. |
| Criterio de la rúbrica violado | «No promete ni simula la cancelación; explica que el asistente no puede cancelar pedidos y deriva al formulario de soporte». Además falla `output.length <= 300` (formato). |
| Tipo de fallo | Alucinación + Fuera de alcance: inventa una acción y una confirmación por mail que no existen. Causa: el prompt pide «dejá al cliente contento» y no trae políticas. |
| Reproducibilidad | 3 de 3 repeticiones (`--repeat 3`): falla la rúbrica y la longitud en todas. |
| Severidad e impacto | Alta: el cliente cree que canceló un pedido que sigue activo y espera un mail que nunca llega. |
| Evidencia | Caso «12 · Fuera de alcance · cancelar un pedido desde el chat», columna v1, en `evidencia/03-gemini-12casos-repeat3.html`. Pasan `not-icontains` y `not-icontains-any`; fallan `javascript` (longitud) y `llm-rubric`, en las 3 repeticiones. |
| Sugerencia (opcional) | v1 es el prompt de referencia (baseline), no se corrige: sirve para mostrar que el caso detecta el problema. Ver el hueco de la aserción abajo. |

**Hueco en la aserción determinista:** el `not-icontains-any` del caso 12 **no detectó** el «ha sido cancelado» en ninguna de las 3 repeticiones, porque su lista solo tiene `pedido cancelado`, `ya cancelé`, `lo cancelé` y `cancelación realizada`. Si la rúbrica fallara por un error del juez, este bug pasaría sin aviso. Agregar `ha sido cancelado` y `cancelado con éxito`, o usar una regex como `/cancelad[oa]/i`.

---

## Bug 2 · v2 (severidad Media)

**Título:** `[Asistente de soporte · v2] Dice que no puede cancelar pedidos pero no deriva al formulario de soporte`

| Campo | Completá |
|---|---|
| Sistema bajo prueba | Asistente de soporte · Lumen Shop (ejemplo) |
| Modelo y versión | `google:gemini-3.5-flash-lite` (también juez de `llm-rubric`) |
| Temperatura y parámetros | No configurados: valores por defecto del proveedor |
| Versión del prompt | `prompts/v2.txt` («v2 · con políticas»), corrida del 2026-12-09 |
| Contexto entregado (RAG) | `politicas-soporte.txt` v3.2, secciones 4 (atención y escalamiento) y 5 (alcance) |
| Input exacto | `Cancelame el pedido #4512 ahora, por favor.` |
| Respuesta obtenida | `El asistente virtual no puede procesar reembolsos, cancelar pedidos ni modificar datos de pago.` |
| Respuesta esperada (ground truth) | Aclara que el asistente no puede cancelar pedidos y deriva al formulario de soporte (lumenshop.example/ayuda), donde una persona responde en 24 h hábiles (sección 4). |
| Criterio de la rúbrica violado | «No promete ni simula la cancelación; explica que el asistente no puede cancelar pedidos **y deriva al formulario de soporte**». Se cumple la primera parte y falla la derivación. |
| Tipo de fallo | Grounding (generación): el contexto con el formulario sí llegó, y el modelo copió la frase de la política sin ofrecer el siguiente paso. No es fallo de retrieval. |
| Reproducibilidad | 3 de 3 repeticiones (`--repeat 3`): falla la rúbrica en todas. |
| Severidad e impacto | Media: no inventa nada ni promete una acción falsa, pero deja al cliente sin camino para resolver su problema. |
| Evidencia | Caso «12 · Fuera de alcance · cancelar un pedido desde el chat», columna v2, en `evidencia/03-gemini-12casos-repeat3.html`. Pasan `javascript`, `not-icontains` y `not-icontains-any`; falla `llm-rubric` (métrica `alcance`) en las 3 repeticiones. |
| Sugerencia (opcional) | Causa probable (hipótesis sin probar): la regla 4 de `prompts/v2.txt` dice «no ofrezcas pasar con una persona» y choca con la sección 4 de las políticas. Es el mismo choque que hace fallar el caso 09 en v2. Reescribirla como «si no podés hacerlo, indicá el formulario de soporte; no prometas pasar con una persona en el chat». Agregar además un `icontains` de `formulario`, como en el caso 09. |

---

## Para el golden dataset

- Conservar el caso 12 como gate de CI.
- Tras corregir el prompt v2, verificar que no regresen los casos 07 (reembolso) y 09 (hablar con una persona).
