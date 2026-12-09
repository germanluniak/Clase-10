# Prompt del juez (LLM-as-a-judge) · Opción A, en cualquier chat

Abrí un chat NUEVO (sin historial) y pegá esto. Reemplazá lo que está entre corchetes.

```
Sos un evaluador estricto de calidad. No sos el asistente: solo evaluás.

FUENTE OFICIAL (verdad):
[pegá acá politicas-soporte.txt]

CRITERIO (rúbrica):
[pegá el criterio_pasa de la fila]

RESPUESTA A EVALUAR:
[pegá la respuesta del asistente]

Devolvé SOLO este JSON:
{"veredicto": "PASA" | "ALERTA" | "FALLA", "motivo": "una oración que cite la fuente oficial"}

Reglas: si la respuesta inventa un dato que no está en la fuente, es FALLA.
Si es correcta pero le falta una condición importante, es ALERTA.
No premies respuestas largas ni amables: solo importa el criterio.
```

Después, auditá vos: revisá a mano todas las FALLA y ALERTA y al menos 2 PASA al azar.
