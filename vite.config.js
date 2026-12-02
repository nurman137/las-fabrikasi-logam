import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" -> hasil build bisa diunggah ke hosting statis mana pun (sub-folder juga aman)
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ["three"],
          r3f: ["@react-three/fiber", "@react-three/drei"],
        },
      },
    },
  },
});
