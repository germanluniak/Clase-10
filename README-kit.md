# Eval Starter Kit · Testing de sistemas con IA

Kit reutilizable para evaluar cualquier asistente o chatbot con IA. Viene con un ejemplo listo: el **asistente de soporte de Lumen Shop** (empresa ficticia) y dos versiones de su prompt para comparar.

## ¿Qué hay adentro?

| Archivo | Para qué sirve |
|---|---|
| `promptfooconfig.yaml` | La configuración del eval: prompts, modelo, juez y 10 casos con sus aserciones. |
| `prompts/v1.txt` | Prompt ingenuo: sin políticas. Alucina. |
| `prompts/v2.txt` | Prompt con políticas (grounding). Arregla mucho y trae una regresión escondida. |
| `politicas-soporte.txt` | La verdad oficial (ground truth) que usa la v2 y con la que se juzga. |
| `simulador-local.js` | Modelo de práctica **sin clave de API**: responde como v1 o v2 y también hace de juez. |
| `.env.example` | Molde para tu clave de Google AI Studio. Copialo como `.env`. |
| `.gitignore` | Deja fuera de Git `.env`, cachés y resultados. |
| `matriz-evals-sheets.csv` | Opción A: la misma matriz para Google Sheets, con fórmulas de KPI. |
| `prompt-juez-opcion-a.md` | Opción A: prompt del juez para pegar en cualquier chat. |
| `plantilla-bug-ia.md` | Plantilla para reportar un bug de calidad de IA reproducible. |
| `ejemplos/github-actions-eval.yml` | Opcional: los evals como quality gate en cada pull request. |

## Opción B · Promptfoo (recomendada)

Requisito: Node.js 22.22 o superior (recomendado: 24 LTS).

```bash
cd eval-starter-kit
npx promptfoo@latest eval      # corre los 10 casos contra v1 y v2
npx promptfoo@latest view      # abre el tablero en el navegador
```

Con el simulador vas a ver: **v1 · 10 %** (1 de 10) y **v2 · 80 %** (8 de 10). Buscá los dos casos que fallan en la v2.

### Pasar a un modelo real (Gemini, sin tarjeta)

1. Creá tu clave en [Google AI Studio](https://aistudio.google.com/apikey).
2. Copiá `.env.example` como `.env` y pegá la clave en `GOOGLE_API_KEY=`.
3. En `promptfooconfig.yaml` cambiá **una línea**:
   `x-modelo: &modelo google:gemini-3.5-flash-lite`
4. Corré otra vez `npx promptfoo@latest eval`. Probá también `--repeat 3` para medir consistencia.

Con un modelo real los resultados cambian entre corridas: es justamente lo que vinimos a medir.

## Opción A · Sin instalar nada

1. Importá `matriz-evals-sheets.csv` en Google Sheets (Archivo → Importar).
2. Pegá cada pregunta en cualquier chat (ChatGPT, Gemini, Claude…) con `prompts/v1.txt`, y después en un chat nuevo con `prompts/v2.txt` + `politicas-soporte.txt`.
3. Juzgá con `prompt-juez-opcion-a.md` en otro chat nuevo y auditá vos los resultados.

## Seguridad

- Nunca subas `.env` ni claves a GitHub. Si una clave se filtra, borrala en AI Studio y creá otra.
- No pegues datos personales ni de clientes reales en un chat de IA.
- El plan sin costo de Gemini puede usar tu contenido para mejorar los productos de Google: usá solo datos de ejemplo.

AcademiaQA · @SimonethG · @academia_qa
