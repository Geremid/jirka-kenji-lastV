import type { Metadata } from "next";
import Image from "next/image";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Acceso del personal", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-negro px-4 py-10 text-crema">
      <div className="grid w-full max-w-sm gap-6">
        <Image src="/brand/logo-blanco.png" alt="Jirka Restaurant Nikkei" width={160} height={119} priority />
        <div>
          <h1 className="text-2xl font-bold">Panel de la carta</h1>
          <p className="font-light text-[#BDB4A9]">Acceso solo para el personal autorizado.</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
