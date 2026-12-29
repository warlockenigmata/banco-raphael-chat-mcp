import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// O build sai como um único index.html, fácil de abrir ou publicar em qualquer lugar.
export default defineConfig({ base: "./", plugins: [react(), viteSingleFile()] });
