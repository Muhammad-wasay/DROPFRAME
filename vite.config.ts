import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("fabric")) return "vendor-fabric";
          if (id.includes("@supabase")) return "vendor-supabase";
          if (
            id.includes("/motion/") ||
            id.includes("\\motion\\") ||
            id.includes("gsap") ||
            id.includes("lenis")
          ) {
            return "vendor-motion";
          }
          if (id.includes("lucide-react")) return "vendor-icons";
          if (id.includes("three") || id.includes("@react-three")) {
            return "vendor-three";
          }
        },
      },
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "http://127.0.0.1:4000",
        changeOrigin: true,
      },
    },
  },
});
