import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@resumetrik/shared": new URL("../shared/src/index.ts", import.meta.url)
        .pathname,
    },
  },
  server: {
    port: 5173,
  },
});
