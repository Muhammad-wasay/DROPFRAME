import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const workerTarget =
    env.VITE_AI_WORKER_URL?.trim() ||
    "https://dropframe-ai.wasayrafiq6.workers.dev";

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    server: {
      proxy: {
        "/api/generate-poster": {
          target: workerTarget,
          changeOrigin: true,
          rewrite: () => "/",
        },
      },
    },
  };
});
