/* eslint-disable @next/next/no-img-element */

export type KenjiState = "idle" | "greet" | "think" | "reco";

/**
 * Kenji V1.0: ilustración oficial aprobada (fondo transparente, /brand/kenji.png).
 * Los estados (KEN-04) se expresan con movimiento: reposo = flotación suave; saludo = inclinación;
 * pensando = cabeza ladeada; recomendando = pequeños saltos de entusiasmo. Respeta movimiento reducido.
 */
export function KenjiMascot({ state = "idle", className = "" }: { state?: KenjiState; className?: string }) {
  return (
    <span className={`kenji-wrap st-${state} ${className}`}>
      <img src="/brand/kenji.png" alt="" aria-hidden width={400} height={247} decoding="async" className="kenji" draggable={false} />
    </span>
  );
}
