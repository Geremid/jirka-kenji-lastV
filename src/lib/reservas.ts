/**
 * Reservas: solo se arma una solicitud que el cliente envía por WhatsApp.
 * Nada se guarda en la base de datos; el restaurante confirma por su lado.
 */
export type Ocasion = { id: string; titulo: string; texto: string; icono: "uno" | "cita" | "torta" | "anillo" | "grupo"; personasSugeridas: number };

export const OCASIONES: Ocasion[] = [
  { id: "individual", titulo: "Individual", texto: "Una mesa para ti, sin esperas.", icono: "uno", personasSugeridas: 1 },
  { id: "cita", titulo: "Cita", texto: "Una mesa para dos y una noche nikkei.", icono: "cita", personasSugeridas: 2 },
  { id: "cumpleanos", titulo: "Cumpleaños", texto: "Celebra con los tuyos; cuéntanos si hay sorpresa.", icono: "torta", personasSugeridas: 6 },
  { id: "aniversario", titulo: "Aniversario", texto: "Un momento especial para brindar juntos.", icono: "anillo", personasSugeridas: 2 },
  { id: "grupo", titulo: "Grupos", texto: "Familia, amigos o empresa: armamos tu mesa.", icono: "grupo", personasSugeridas: 8 },
];

export const RESERVAS = { maxPersonas: 40 };

export const ocasionPorId = (id: string | null) => OCASIONES.find((o) => o.id === id) ?? null;
