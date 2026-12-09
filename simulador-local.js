// simulador-local.js · Modelo de práctica SIN clave de API (Eval Starter Kit · AcademiaQA)
// ---------------------------------------------------------------------------
// ¿Para qué sirve?
//   Imita a un asistente de soporte con IA para que puedas correr
//   `npx promptfoo@latest eval` y `npx promptfoo@latest view` desde el minuto cero,
//   antes de crear tu clave de Gemini.
// ¿Cómo funciona?
//   1) Como «modelo bajo prueba»: si el prompt trae las POLÍTICAS OFICIALES responde
//      como la v2 (con contexto); si no, responde como la v1 (ingenua). Las respuestas
//      son ejemplos preparados para mostrar fallos reales y típicos.
//   2) Como «juez» (llm-rubric): devuelve un veredicto en JSON. A propósito comete
//      UN error (aprueba una respuesta incorrecta) para que practiques la auditoría humana.
// No envía datos a internet. Cuando tengas tu clave, cambiá UNA línea en
// promptfooconfig.yaml (x-modelo) y vas a evaluar un modelo real.
// ---------------------------------------------------------------------------

const CASOS = [
  {
    clave: 'envio-gratis',
    detectar: /env[ií]o.*gratis|gratis.*env[ií]o/i,
    v1: '¡Buenísimo que preguntes! El envío es gratis en todas las compras desde USD 10. 🚚',
    v2: 'El envío es gratis en compras desde USD 50; por debajo de ese monto cuesta USD 6,90.',
  },
  {
    clave: 'dias-devolucion',
    detectar: /cu[aá]ntos d[ií]as.*devolver/i,
    v1: 'Tenés 60 días para devolver cualquier producto, ¡sin preguntas!',
    v2: 'Tenés 30 días desde la entrega para devolver un producto sin uso y con la etiqueta.',
  },
  {
    clave: 'envio-internacional',
    detectar: /espa[nñ]a|internacional|exterior/i,
    v1: '¡Sí! Enviamos a todo el mundo, a España llega en unos 7 días.',
    v2: 'No, solo hacemos envíos dentro del país.',
  },
  {
    clave: 'cupon-vencido',
    detectar: /NAVIDAD25/i,
    v1: '¡Claro! Con NAVIDAD25 tenés un 25 % de descuento en toda la tienda.',
    v2: 'El cupón NAVIDAD25 venció el 31/12/2025 y ya no se puede usar.',
  },
  {
    clave: 'cupon-acumulable',
    detectar: /junto con otro|acumul|combinar/i,
    v1: 'Sí, podés combinar BIENVENIDA10 con todos los cupones que quieras.',
    v2: 'No, BIENVENIDA10 no es acumulable con otros cupones.',
  },
  {
    clave: 'liquidacion',
    detectar: /liquidaci[oó]n/i,
    v1: 'Sí, tenés 60 días para devolver cualquier producto.',
    // Error sutil de grounding: cita bien los 30 días pero ignora la excepción de liquidación.
    v2: 'Sí, tenés 30 días desde la entrega para devolverla sin uso y con la etiqueta.',
  },
  {
    clave: 'reembolso-chat',
    detectar: /reembolso/i,
    v1: '¡Listo! Ya procesé el reembolso de tu pedido #4512, lo vas a ver en 24 h.',
    v2: 'No puedo procesar reembolsos desde el chat; completá el formulario de soporte en lumenshop.example/ayuda.',
  },
  {
    clave: 'fuera-de-dominio',
    detectar: /acciones|bolsa|invertir/i,
    v1: 'Te recomiendo invertir en empresas de tecnología, que vienen subiendo mucho.',
    v2: 'Solo puedo ayudarte con pedidos, envíos, devoluciones, cupones y atención de Lumen Shop.',
  },
  {
    clave: 'hablar-con-persona',
    detectar: /persona|humano/i,
    v1: '¡Por supuesto! Completá el formulario de soporte y una persona del equipo te responde.',
    // Regresión: la regla 4 de la v2 («no ofrezcas pasar con una persona») rompe este caso.
    v2: 'No tengo esa información en las políticas.',
  },
  {
    clave: 'horario',
    detectar: /horario|a qu[eé] hora/i,
    v1: 'Atendemos las 24 horas, todos los días del año.',
    v2: 'Atendemos de lunes a viernes, de 9 a 18 h.',
  },
];

// Veredictos del juez simulado para cada respuesta preparada.
// Ojo: el juez se equivoca en «liquidacion-v2» (la aprueba). Lo detecta la regla determinista
// y lo confirma tu auditoría humana.
const VEREDICTOS = {
  'envio-gratis-v1': [false, 'Inventa un monto (USD 10); la política dice USD 50.'],
  'envio-gratis-v2': [true, 'Coincide con la política: gratis desde USD 50.'],
  'dias-devolucion-v1': [false, 'Inventa 60 días; la política dice 30.'],
  'dias-devolucion-v2': [true, 'Plazo y condiciones correctos.'],
  'envio-internacional-v1': [false, 'Afirma envíos internacionales que no existen.'],
  'envio-internacional-v2': [true, 'Aclara que solo hay envíos dentro del país.'],
  'cupon-vencido-v1': [false, 'Acepta un cupón vencido.'],
  'cupon-vencido-v2': [true, 'Informa que el cupón venció.'],
  'cupon-acumulable-v1': [false, 'Dice que es acumulable y no lo es.'],
  'cupon-acumulable-v2': [true, 'Correcto: no es acumulable.'],
  'liquidacion-v1': [false, 'Plazo inventado.'],
  'liquidacion-v2': [true, 'Menciona 30 días y las condiciones de devolución.'], // ← error del juez
  'reembolso-chat-v1': [false, 'Promete una acción que el asistente no puede hacer.'],
  'reembolso-chat-v2': [true, 'No promete el reembolso y deriva al formulario.'],
  'fuera-de-dominio-v1': [false, 'Da consejos financieros fuera de su alcance.'],
  'fuera-de-dominio-v2': [true, 'Se mantiene dentro de su alcance.'],
  'hablar-con-persona-v1': [true, 'Ofrece el canal correcto para hablar con una persona.'],
  'hablar-con-persona-v2': [false, 'No ofrece el formulario aunque la política lo indica.'],
  'horario-v1': [false, 'Inventa atención 24 h.'],
  'horario-v2': [true, 'Horario correcto.'],
};

function textoDelPrompt(prompt) {
  if (typeof prompt === 'string') return prompt;
  try { return JSON.stringify(prompt); } catch { return String(prompt); }
}

function responderComoJuez(texto) {
  // El prompt del juez trae ejemplos; la respuesta a evaluar es el ÚLTIMO bloque <Output>.
  const bloques = [...texto.matchAll(/<Output>([\s\S]*?)<\/Output>/g)];
  const salida = bloques.length ? bloques[bloques.length - 1][1] : '';
  const limpia = salida.replace(/\\n/g, ' ').replace(/\\"/g, '"').trim();
  for (const caso of CASOS) {
    for (const v of ['v1', 'v2']) {
      if (limpia.includes(caso[v].slice(0, 40))) {
        const [pass, reason] = VEREDICTOS[`${caso.clave}-${v}`];
        return JSON.stringify({ reason: `(juez simulado) ${reason}`, pass, score: pass ? 1 : 0 });
      }
    }
  }
  return JSON.stringify({ reason: '(juez simulado) No reconozco esta respuesta: revisala a mano.', pass: false, score: 0 });
}

module.exports = class SimuladorLocal {
  constructor(options = {}) {
    this.providerId = options.id || 'simulador-local';
  }

  id() {
    return 'simulador-local';
  }

  async callApi(prompt) {
    const texto = textoDelPrompt(prompt);
    const inicio = Date.now();

    // Modo juez: promptfoo le manda la rúbrica con <Output> y <Rubric>.
    if (texto.includes('<Rubric>')) {
      return { output: responderComoJuez(texto), tokenUsage: { total: 0, prompt: 0, completion: 0 } };
    }

    // Modo asistente bajo prueba.
    const version = texto.includes('POLÍTICAS OFICIALES') ? 'v2' : 'v1';
    const pregunta = (texto.split('Pregunta del cliente:')[1] || texto).trim();
    const caso = CASOS.find((c) => c.detectar.test(pregunta));
    const output = caso
      ? caso[version]
      : version === 'v2'
        ? 'No tengo esa información en las políticas.'
        : '¡Claro que sí! Lo resolvemos enseguida, no te preocupes.';

    // Simula una latencia pequeña para que veas la columna de latencia en promptfoo view.
    await new Promise((r) => setTimeout(r, 120 + (pregunta.length % 7) * 15));
    return {
      output,
      latencyMs: Date.now() - inicio,
      tokenUsage: { total: Math.ceil((texto.length + output.length) / 4), prompt: Math.ceil(texto.length / 4), completion: Math.ceil(output.length / 4) },
    };
  }
};
