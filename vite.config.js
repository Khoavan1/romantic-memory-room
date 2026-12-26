import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/romantic-memory-room/",
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
  },
});
