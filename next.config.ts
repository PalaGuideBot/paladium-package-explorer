import type { NextConfig } from "next";

// Export 100 % statique : aucune logique serveur, tout le traitement
// des données se fait dans le navigateur de l'utilisateur.
const nextConfig: NextConfig = {
  output: "export",
  // Chaque page est générée en dossier/index.html : servie telle quelle par n'importe quel serveur statique.
  trailingSlash: true,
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
