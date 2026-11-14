import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  base: "./",
  plugins: [
    react(),
    tailwind(),
    VitePWA({
      registerType: "prompt",
      includeAssets: [
        "icon.svg",
        "icon-192.png",
        "icon-512.png",
        "maps/*.webp",
      ],
      manifest: {
        name: "FAROFA CS 2026",
        short_name: "FAROFA",
        description: "Central do campeonato • organização local e offline",
        theme_color: "#ff6928",
        background_color: "#101113",
        display: "standalone",
        start_url: "./",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          {
            src: "icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
          {
            src: "icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,jpg,webp,woff2}"],
        maximumFileSizeToCacheInBytes: 4000000,
        navigateFallback: "index.html",
      },
    }),
  ],
  build: { chunkSizeWarningLimit: 900 },
});
