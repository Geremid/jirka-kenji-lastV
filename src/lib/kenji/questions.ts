/**
 * Modalidades y preguntas de Kenji (KENJI_LOGIC §4). Sin datos del catálogo:
 * se puede usar en cliente para pintar los botones y en servidor para validar.
 */
export type ModeId = "m1" | "m2" | "m3" | "m4" | "m5";

export type Question = { key: string; title: string; options: readonly (readonly [string, string])[] };

export const QUESTIONS = {
  m1_profile: { key: "profile", title: "¿Qué te provoca hoy?", options: [["light", "Fresco o ligero"], ["crunch", "Crocante"], ["bold", "Un sabor intenso o consistente"], ["sweet", "Dulce"], ["any", "Sorpréndeme"]] },
  m1_protein: { key: "protein", title: "¿Qué ingrediente prefieres?", options: [["pescado", "Pescado"], ["mariscos", "Mariscos"], ["pollo", "Pollo"], ["rescerdo", "Res o cerdo"], ["vegetal", "Opciones vegetales"], ["any", "Me da igual"]] },
  m1_course: { key: "course", title: "¿Buscas un postre o un plato salado con toque dulce?", options: [["postre", "Postre"], ["salado", "Salado"], ["any", "Me da igual"]] },
  m2_disc: { key: "disc", title: "¿Qué te gustaría descubrir?", options: [["autor", "Creaciones de Jirka"], ["regional", "Sabores con identidad regional"], ["fusion", "Fusión peruano-japonesa"], ["japones", "Estilo japonés"], ["any", "Sorpréndeme"]] },
  m2_course: { key: "course", title: "¿Qué tipo de experiencia prefieres?", options: [["salado", "Algo salado"], ["postre", "Un postre"], ["any", "Me da igual"]] },
  m3_protein: { key: "protein", title: "¿Qué ingrediente te gusta más?", options: [["pescado", "Pescado"], ["mariscos", "Mariscos"], ["pollo", "Pollo"], ["rescerdo", "Res o cerdo"], ["vegetariano", "Opciones vegetarianas"], ["vegano", "Opciones veganas"], ["any", "Me da igual"]] },
  m3_taste: { key: "taste", title: "¿Qué sabor o textura disfrutas?", options: [["salado", "Salado"], ["dulce", "Dulce"], ["agridulce", "Agridulce"], ["acido", "Ácido o cítrico"], ["ahumado", "Ahumado"], ["umami", "Umami"], ["crocante", "Crocante"], ["ligero", "Ligero o refrescante"], ["any", "Me da igual"]] },
  m3_spice: { key: "spice", title: "¿Cómo prefieres el picante?", options: [["ninguno", "Sin picante"], ["suave", "Suave"], ["medio", "Medio"], ["intenso", "Intenso"], ["any", "Me da igual"]] },
  m4_people: { key: "people", title: "¿Con cuántas personas compartirás?", options: [["2", "2 personas"], ["3", "3 o más"], ["any", "Me da igual"]] },
  m4_kind: { key: "kind", title: "¿Qué les gustaría compartir?", options: [["picar", "Algo para picar"], ["experiencia", "Una experiencia diferente"], ["postre", "Un postre"], ["any", "Me da igual"]] },
  m5_what: { key: "what", title: "¿Qué buscas?", options: [["empezar", "Algo para empezar"], ["fondo", "Un plato de fondo"], ["makis", "Makis o sushi"], ["postre", "Un postre"], ["any", "Sorpréndeme"]] },
} as const satisfies Record<string, Question>;

export type Answers = Record<string, string>;

export const MODES: readonly { id: ModeId; title: string; subtitle: string; intro: string; questions: (a: Answers) => Question[] }[] = [
  { id: "m1", title: "Recomiéndame algo", subtitle: "Si no sabes qué pedir. Dos preguntas y listo", intro: "Para hoy te sugiero",
    questions: (a) => [QUESTIONS.m1_profile, a.profile === "sweet" ? QUESTIONS.m1_course : QUESTIONS.m1_protein] },
  { id: "m2", title: "Quiero probar algo nuevo", subtitle: "Creaciones de Jirka y sabores con identidad regional", intro: "Para descubrir Jirka",
    questions: () => [QUESTIONS.m2_disc, QUESTIONS.m2_course] },
  { id: "m3", title: "Según mis gustos", subtitle: "Elige ingrediente, sabor y picante", intro: "Según lo que te gusta",
    questions: () => [QUESTIONS.m3_protein, QUESTIONS.m3_taste, QUESTIONS.m3_spice] },
  { id: "m4", title: "Para compartir", subtitle: "Ideas para poner al centro de la mesa", intro: "Para compartir en la mesa",
    questions: () => [QUESTIONS.m4_people, QUESTIONS.m4_kind] },
  { id: "m5", title: "Algo rápido", subtitle: "Una sola pregunta", intro: "Aquí tienes",
    questions: () => [QUESTIONS.m5_what] },
];

export const modeOf = (id: ModeId) => MODES.find((m) => m.id === id)!;

/** Valida que las respuestas correspondan exactamente a las preguntas de la modalidad (sin texto libre). */
export function validAnswers(mode: ModeId, answers: Answers): boolean {
  const qs = modeOf(mode).questions(answers);
  const keys = Object.keys(answers);
  if (keys.length > qs.length) return false;
  return keys.every((k) => {
    const q = qs.find((x) => x.key === k);
    return !!q && q.options.some(([v]) => v === answers[k]);
  });
}
