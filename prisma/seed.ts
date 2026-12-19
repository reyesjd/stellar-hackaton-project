import { PrismaClient } from "@prisma/client";

try {
  process.loadEnvFile(".env.local");
} catch {}

const db = new PrismaClient();

type Q = [string, string[], number];
const courses: {
  slug: string;
  title: string;
  description: string;
  lessons: [string, string][];
  quiz: Q[];
}[] = [
  {
    slug: "marketing-digital",
    title: "Marketing digital",
    description: "Cómo dar a conocer tu organización y su causa en redes sociales y con aliados.",
    lessons: [
      [
        "Cuenta tu historia",
        "Las personas donan a causas que entienden y sienten cercanas. Antes de publicar, responde tres preguntas: ¿qué problema resuelve tu organización?, ¿a quién ayuda? y ¿qué cambio han logrado? Usa un lenguaje sencillo, fotos reales (siempre con autorización de los adultos responsables y sin exponer datos de menores) y resultados concretos, por ejemplo: «este mes recogimos 300 kg de residuos».",
      ],
      [
        "Elige tus canales",
        "No necesitas estar en todas las redes. Escoge una o dos donde esté tu público: WhatsApp para la comunidad cercana, Instagram o TikTok para videos cortos, Facebook para adultos y aliados locales. Publica con constancia (2 o 3 veces por semana) y responde cada mensaje. Un calendario sencillo de contenidos te ahorra improvisar.",
      ],
      [
        "Mide y mejora",
        "Revisa cada mes qué publicaciones tuvieron más alcance, comentarios y mensajes. Repite lo que funciona. Define una meta simple, como «aumentar 50 seguidores» o «conseguir 5 aliados nuevos», y compara contra el mes anterior. Muestra siempre en qué se usó cada aporte: la transparencia genera confianza.",
      ],
    ],
    quiz: [
      ["¿Qué debes hacer antes de publicar fotos de niños?", ["Publicarlas sin avisar", "Contar con autorización de los adultos responsables", "Etiquetar a todos con su nombre completo"], 1],
      ["¿Cuántos canales conviene manejar al empezar?", ["Todos los que existan", "Uno o dos donde esté tu público", "Ninguno"], 1],
      ["¿Qué ayuda a generar confianza en los donantes?", ["Mostrar en qué se usó cada aporte", "Evitar publicar resultados", "Cambiar de redes cada semana"], 0],
    ],
  },
  {
    slug: "formulacion-de-proyectos",
    title: "Formulación de proyectos",
    description: "Cómo convertir una idea en un proyecto claro, con objetivos, presupuesto e hitos.",
    lessons: [
      [
        "Del problema al objetivo",
        "Un buen proyecto parte de un problema concreto. Describe la situación, a cuántas personas afecta y por qué es importante resolverla. Luego define un objetivo general (el cambio que buscas) y 2 o 3 objetivos específicos que sean medibles, con un plazo claro. Ejemplo: «Realizar 12 jornadas de recolección en 3 meses con 40 niños participantes».",
      ],
      [
        "Actividades, presupuesto e hitos",
        "Divide el proyecto en actividades y entregables verificables: compra de materiales, jornadas realizadas, informes. Cada entregable importante es un hito de pago. Estima el costo de cada uno con cotizaciones reales y suma un pequeño margen para imprevistos. La suma de los hitos debe ser igual al presupuesto total.",
      ],
      [
        "Evidencias e indicadores",
        "Cada hito debe poder comprobarse: facturas, fotos de la actividad, listas de asistencia (sin datos sensibles) o actas. Define indicadores simples, como número de jornadas o kilos recogidos, para demostrar el avance a quienes financian el proyecto.",
      ],
    ],
    quiz: [
      ["¿Cómo debe ser un objetivo específico?", ["Medible y con plazo", "Muy general", "Sin fecha"], 0],
      ["La suma del valor de los hitos debe ser...", ["Menor al presupuesto", "Igual al presupuesto total", "Indiferente"], 1],
      ["¿Qué sirve como evidencia de un hito?", ["Una promesa verbal", "Facturas, fotos y actas", "Nada, con la confianza basta"], 1],
    ],
  },
  {
    slug: "contabilidad-basica",
    title: "Contabilidad básica",
    description: "Cómo llevar las cuentas de la organización de forma ordenada y transparente.",
    lessons: [
      [
