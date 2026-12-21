import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Cache Components aún no es compatible con Cloudflare (OpenNext); las páginas
  // dinámicas usan connection() y se renderizan por solicitud.
  // En Cloudflare las imágenes locales se sirven tal cual (sin optimizador de pago).
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
