"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createUpload, deleteMedia, listMedia, registerMedia, setCover, type MediaItem } from "./media-actions";

/** Fotos y videos de un plato (ADM-03): subir, elegir portada y retirar. */
export function MediaManager({ dishId, dishName, canEdit, onClose }: { dishId: string; dishName: string; canEdit: boolean; onClose: () => void }) {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [status, setStatus] = useState<{ text: string; bad?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => setItems(await listMedia(dishId)), [dishId]);
  useEffect(() => {
    let alive = true;
    listMedia(dishId).then((m) => { if (alive) setItems(m); });
    return () => { alive = false; };
  }, [dishId]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [onClose]);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    let ok = 0;
    for (const [i, f] of Array.from(files).entries()) {
      setStatus({ text: `Subiendo ${i + 1} de ${files.length}: ${f.name}…` });
      const prep = await createUpload(dishId, f.type, f.size);
      if (prep.error || !prep.url || !prep.path) { setStatus({ text: `${f.name}: ${prep.error}`, bad: true }); continue; }
      const put = await fetch(prep.url, { method: "PUT", body: f, headers: { "content-type": f.type } });
      if (!put.ok) { setStatus({ text: `${f.name}: la subida falló. Revisa tu conexión.`, bad: true }); continue; }
      const reg = await registerMedia(dishId, prep.path, dishName);
      if (reg.error) { setStatus({ text: `${f.name}: ${reg.error}`, bad: true }); continue; }
      ok++;
    }
    if (ok) setStatus({ text: `${ok} ${ok === 1 ? "archivo subido" : "archivos subidos"}. Ya se ven en la carta.` });
    if (input.current) input.current.value = "";
    await load();
    setBusy(false);
  }

  const act = async (fn: () => Promise<{ error?: string }>, ok: string) => {
    setBusy(true);
    const r = await fn();
    setStatus(r.error ? { text: r.error, bad: true } : { text: ok });
    await load();
    setBusy(false);
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-black/50 sm:place-items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={`Fotos de ${dishName}`} onClick={(e) => e.stopPropagation()}
        className="grid max-h-[90vh] w-full max-w-2xl gap-4 overflow-y-auto rounded-t-2xl bg-crema p-5 sm:rounded-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Fotos y video · {dishName}</h2>
            <p className="text-sm text-gris">La ★ es la portada que se ve en la carta. Fotos JPG, PNG o WebP; video MP4 de hasta 5 s, sin audio. Máximo 10 MB por archivo.</p>
          </div>
          <button onClick={onClose} aria-label="Cerrar" className="rounded-full px-3 py-1 text-2xl leading-none">×</button>
        </div>

        {canEdit && (
          <label className={`grid cursor-pointer place-items-center gap-1 rounded-xl border-2 border-dashed border-linea bg-white p-6 text-center ${busy ? "opacity-60" : ""}`}>
            <span className="font-medium">＋ Subir fotos o video</span>
            <span className="text-sm text-gris">Puedes elegir varios archivos a la vez</span>
            <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,video/mp4" className="sr-only"
              disabled={busy} onChange={(e) => upload(e.target.files)} />
          </label>
        )}

        {status && <p role="status" className={`rounded-lg px-3 py-2 text-sm ${status.bad ? "bg-[#FBE3E6] text-rojo" : "bg-papel"}`}>{status.text}</p>}

        {items === null ? <p className="text-gris">Cargando…</p> : items.length === 0 ? (
          <p className="text-gris">Este plato aún no tiene fotos. En la carta se muestra un fondo neutro.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {items.map((m) => (
              <li key={m.id} className="relative overflow-hidden rounded-xl border border-linea bg-white">
                {m.kind === "video"
                  ? <video src={m.url} muted loop playsInline autoPlay className="aspect-square w-full object-cover" />
                  // eslint-disable-next-line @next/next/no-img-element
                  : <img src={m.url} alt={m.alt_text} className="aspect-square w-full object-cover" />}
                {m.is_cover && <span className="absolute left-2 top-2 rounded-md bg-rojo px-2 py-0.5 text-xs font-semibold text-crema">★ Portada{m.kind === "video" ? " (video)" : ""}</span>}
                {canEdit && (
                  <div className="flex justify-between gap-1 p-2 text-sm">
                    {!m.is_cover
                      ? <button disabled={busy} onClick={() => act(() => setCover(dishId, m.id), "Portada actualizada")} className="font-medium">★ Portada</button>
                      : <span />}
                    <button disabled={busy} onClick={() => act(() => deleteMedia(dishId, m.id), "Archivo retirado")} className="text-rojo">Quitar</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
