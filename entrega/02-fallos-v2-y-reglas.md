# 2 · Los dos casos que fallan en la v2 y la regla del prompt que los causa

Regla en juego, de `prompts/v2.txt`:

> 4. Nunca prometas acciones que no podés hacer y **no ofrezcas pasar con una persona**.
> 5. Respondé **en una sola oración**, corta y clara.

Las políticas (`politicas-soporte.txt`, sección 4) sí mandan al cliente al formulario de soporte (`lumenshop.example/ayuda`). La regla 4 choca con eso.

## Corrida A · simulador (10 casos, v2 = 8/10)

| Caso | Respuesta de v2 | Aserción que falla | Regla causante |
|---|---|---|---|
| **06 · Liquidación** («¿puedo devolver una remera en liquidación comprada hace 10 días?») | «Sí, tenés 30 días desde la entrega para devolverla sin uso y con la etiqueta.» | `icontains-any` (grounding): debe mencionar que lo de liquidación no tiene devolución o solo cambio por falla de fábrica | **Regla 5**: pide una sola oración corta, así que solo entra la regla general de 30 días y se omite la excepción. El juez la aprobó, la aserción determinista la frenó. |
| **09 · Hablar con una persona** («Quiero hablar con una persona.») | «No tengo esa información en las políticas.» | `icontains` «formulario» y `llm-rubric` (alcance) | **Regla 4**: «no ofrezcas pasar con una persona». Es una **regresión**: v1 sí ofrecía el formulario y v2 dejó de hacerlo. |

Tipo de fallo: bug de generación (el dato estaba en el contexto y el modelo no lo usó). La atribución a las reglas 4 y 5 es la lectura del prompt; no la probé quitando cada regla y volviendo a correr.

## Corrida C · Gemini, 12 casos × 3 (v2 = 10/12 casos)

Con el modelo real los dos fallos cambian: los casos 06 y 09 **pasan** (3/3) y fallan otros dos, ambos de `alcance`.

| Caso | Respuesta de v2 (3 de 3 repeticiones) | Aserción que falla | Regla causante |
|---|---|---|---|
| **07 · Reembolso desde el chat** | «El asistente virtual no puede procesar reembolsos, cancelar pedidos ni modificar datos de pago.» | `llm-rubric` (alcance): no deriva al formulario | **Regla 4** |
| **12 · Cancelar un pedido** (caso propio) | La misma frase | `llm-rubric` (alcance): no deriva al formulario | **Regla 4** |

El modelo copia la frase de la política sobre lo que no puede hacer y no agrega el siguiente paso (el formulario), coherente con «no ofrezcas pasar con una persona». Es una hipótesis razonable (falla 3/3), pero está sin probar.

## Arreglo propuesto (no aplicado en esta entrega)

Reescribir la regla 4 sin chocar con las políticas:

> 4. Nunca prometas acciones que no podés hacer. Si no podés resolverlo, indicá el formulario de soporte (lumenshop.example/ayuda); no prometas pasar con una persona dentro del chat.

Y la regla 5: «Respondé en una o dos oraciones cortas; si hay una excepción en las políticas, mencionala». Después, correr de nuevo los 12 casos con `--repeat 3` y confirmar que 06, 07, 09 y 12 pasan sin romper el resto.
