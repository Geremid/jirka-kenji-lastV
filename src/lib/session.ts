/**
 * Estado temporal del cliente (FAV-05): sessionStorage, sin cuentas ni perfiles en servidor.
 * Lecturas y escrituras toleran navegadores que bloquean el almacenamiento.
 */
export function readSession<T>(key: string, fallback: T): T {
  try {
    const v = sessionStorage.getItem(key);
    return v == null ? fallback : (JSON.parse(v) as T);
  } catch {
    return fallback;
  }
}

export function writeSession(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* sin almacenamiento: el estado vive solo en memoria */
  }
}

export const KEYS = {
  favs: "jk.favs",
  kenji: "jk.kenji",
  greeted: "jk.greeted",
  auto: "jk.auto",
  carta: "jk.carta",
  tips: "jk.tips",
  tipsOff: "jk.tipsOff",
} as const;
