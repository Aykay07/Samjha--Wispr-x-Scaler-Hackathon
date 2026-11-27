import path from "node:path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

// Relative base + hash routing: the same build runs on GitHub Pages, any static host,
// or straight from a phone's home screen as an installed app.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  server: { host: true, port: 5173 },
  build: { chunkSizeWarningLimit: 1600 },
  test: { environment: "node", include: ["src/**/*.test.ts"] },
} as never)
