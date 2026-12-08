"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { KEYS, readSession, writeSession } from "@/lib/session";

type Ui = {
  favs: string[];
  isFav: (id: string) => boolean;
  toggleFav: (id: string) => void;
  kenjiOpen: boolean;
  setKenjiOpen: (open: boolean) => void;
};

const UiContext = createContext<Ui | null>(null);

export function useUi(): Ui {
  const ui = useContext(UiContext);
  if (!ui) throw new Error("useUi fuera de <Providers>");
  return ui;
}

/** Favoritos (FAV-01/05), aviso temporal (FAV-02) y estado de Kenji compartidos por todas las vistas. */
export function Providers({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [favs, setFavs] = useState<string[]>([]);
  const [kenjiOpen, setKenjiOpen] = useState(false);
  const [toast, setToast] = useState<{ n: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Se lee después de montar para que el HTML del servidor y el primer render coincidan.
  useEffect(() => {
    const saved = readSession<string[]>(KEYS.favs, []);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza con sessionStorage una sola vez
    if (saved.length) setFavs(saved);
  }, []);

  const toggleFav = useCallback((id: string) => {
    const added = !favs.includes(id);
    const next = added ? [...favs, id] : favs.filter((x) => x !== id);
    setFavs(next);
    writeSession(KEYS.favs, next);
    if (added) {
      setToast({ n: Date.now() });
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setToast(null), 3000);
    }
  }, [favs]);

  const isFav = useCallback((id: string) => favs.includes(id), [favs]);

  return (
    <UiContext.Provider value={{ favs, isFav, toggleFav, kenjiOpen, setKenjiOpen }}>
      {children}
      <div className={`toast${toast ? "" : " hide"}`} role="status" aria-live="polite">
        <span className="toast-msg">Añadido a <svg viewBox="0 0 24 24" aria-label="favoritos"><path d="M12 20.5s-7.5-4.6-7.5-10.3A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.6c0 5.7-7.5 10.3-7.5 10.3Z" /></svg> para tu pedido</span>
        <button
          type="button"
          tabIndex={toast ? 0 : -1}
          onClick={() => { setToast(null); setKenjiOpen(false); router.push("/favoritos"); }}
        >
          Ver favoritos
        </button>
      </div>
    </UiContext.Provider>
  );
}
