import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/recharts")) {
            return "charts-vendor";
          }

          if (id.includes("node_modules/@supabase") || id.includes("node_modules/@babel/runtime")) {
            return "supabase-vendor";
          }

          if (id.includes("node_modules/framer-motion")) {
            return "motion-vendor";
          }

          if (id.includes("node_modules/lucide-react")) {
            return "icons-vendor";
          }

          return undefined;
        },
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: [
        "icons/icon.svg",
        "icons/maskable-icon.svg",
        "icons/apple-touch-icon.svg",
      ],
      manifest: {
        id: "/",
        name: "Pulse Ledger",
        short_name: "Pulse Ledger",
        description: "A fast, installable expense tracker with offline support and cloud sync.",
        start_url: "/",
        display: "standalone",
        background_color: "#0b1120",
        theme_color: "#0f9d6c",
        icons: [
          {
            src: "icons/icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any",
          },
          {
            src: "icons/maskable-icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "maskable",
          },
          {
            src: "icons/apple-touch-icon.svg",
            sizes: "180x180",
            type: "image/svg+xml",
            purpose: "any",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,woff2,png,ico}"],
        cleanupOutdatedCaches: true,
        navigateFallback: "index.html",
      },
    }),
  ],
});
