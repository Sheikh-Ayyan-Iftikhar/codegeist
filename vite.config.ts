import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "tailwindcss";
import autoprefixer from "autoprefixer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: path.resolve(__dirname, "src/frontend"),
  plugins: [react()],
  base: "./",
  css: {
    postcss: {
      plugins: [
        tailwindcss({ config: path.resolve(__dirname, "tailwind.config.js") }),
        autoprefixer()
      ]
    }
  },
  build: {
    outDir: path.resolve(__dirname, "static/readyforge"),
    emptyOutDir: true
  },
  server: {
    port: 3000,
    host: "0.0.0.0",
    fs: {
      allow: [path.resolve(__dirname)]
    }
  }
});
