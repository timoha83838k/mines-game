import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import vibeli from "@vibeli/vite-plugin";
import path from "node:path";

export default defineConfig({
  base: "/timoha83838k.github.io/",
  plugins: [
    vibeli({
      codegen: true,
      zodValidators: true,
      hmrNotifier: true,
      navigationNotifier: true,
    }),
    react(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(process.cwd(), "src"),
    },
  },
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
  },
});
