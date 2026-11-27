// Renders the PNG app icons (Android needs PNGs to offer "Install") from public/icon.svg.
import sharp from "sharp"
import { readFile } from "node:fs/promises"

const svg = await readFile(new URL("../public/icon.svg", import.meta.url))
for (const size of [192, 512]) {
  await sharp(svg, { density: 384 }).resize(size, size).png().toFile(new URL(`../public/icon-${size}.png`, import.meta.url).pathname)
}
// maskable: same art with extra safe-zone padding on the brand background
const inner = await sharp(svg, { density: 384 }).resize(400, 400).png().toBuffer()
await sharp({ create: { width: 512, height: 512, channels: 4, background: "#f7f4d5" } })
  .composite([{ input: inner, top: 56, left: 56 }])
  .png()
  .toFile(new URL("../public/icon-maskable-512.png", import.meta.url).pathname)
console.log("icons written")
