import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Barlow } from "next/font/google";
import { Providers } from "@/components/Providers";
import { Kenji } from "@/components/Kenji";
import "./globals.css";
import "./carta.css";

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: { default: "Carta · Jirka Nikkei", template: "%s · Jirka Nikkei" },
  description: "Carta digital de Jirka Restaurant Nikkei en Huaraz. Explora los platos o deja que Kenji te sugiera algo.",
};

export const viewport: Viewport = {
  themeColor: "#FAF7F0",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-PE" className={`${barlow.variable} h-full`}>
      <body className="min-h-full font-sans">
        <Providers>
          {children}
          {/* Kenji lee la ruta actual: en su propio Suspense para no bloquear el prerender. */}
          <Suspense fallback={null}>
            <Kenji />
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
