import path from "node:path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  server: {
    host: "127.0.0.1", port: 5173, strictPort: true,
    // Local database files, resume storage, and backend configuration sit outside the frontend.
    fs: { allow: [import.meta.dirname, path.resolve(import.meta.dirname, "../node_modules")] },
    proxy: { "/api": loadEnv(mode, process.cwd(), "JOBLAUNCH_").JOBLAUNCH_API_TARGET || "http://127.0.0.1:3000" },
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
}));
