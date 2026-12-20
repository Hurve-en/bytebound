import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  worker: { format: "es" },
  plugins: [
    react(),
    VitePWA({
      registerType: "prompt",
      injectRegister: false,
      manifest: {
        name: "Bytebound",
        short_name: "Bytebound",
        start_url: "/",
        background_color: "#112344",
        theme_color: "#112344",
        display: "standalone",
        icons: [192, 512].map((n) => ({
          src: "/byte-" + n + ".png",
          sizes: n + "x" + n,
          type: "image/png",
        })),
      },
      workbox: {
        globPatterns: ["**/*.{html,js,css,svg,png,wasm,zip,json}"],
        maximumFileSizeToCacheInBytes: 12 * 1024 * 1024,
        navigateFallbackDenylist: [/^\/runtime\//],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: /\/audio\/[^/]+\.m4a$/,
            handler: "CacheFirst",
            options: {
              cacheName: "bytebound-music-v1",
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
  build: {
    target: "es2022",
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("/content/api/")) return "api";
          if (id.includes("/content/python/")) return "python";
        },
      },
    },
  },
});
