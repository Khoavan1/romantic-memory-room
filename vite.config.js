import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command }) => ({
  // Keep localhost at / while using the repository subpath for production Pages.
  base: command === "build" ? "/romantic-memory-room/" : "/",
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
  },
}));
