import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon.svg", "apple-touch-icon.svg", "robots.txt", "sitemap.xml"],
      manifest: {
        name: "Revelio",
        short_name: "Revelio",
        description: "Fast local-first IBS symptom and food logging for trigger-food discovery.",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#f6fbf3",
        theme_color: "#f6fbf3",
        icons: [
          {
            src: "/icon.svg",
            sizes: "256x256",
            type: "image/svg+xml",
            purpose: "any",
          },
        ],
      },
      workbox: {
        navigateFallback: "/index.html",
        globPatterns: ["**/*.{js,css,html,svg,txt,xml}"],
      },
    }),
  ],
});
