import sharp from 'sharp'
import fs from 'node:fs'

const svg = fs.readFileSync('public/icons/se-hex.svg')

const maskable = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="none">
  <rect width="512" height="512" fill="#0F0F0F"/>
  <g transform="translate(256 256) scale(3.2)">
    <path d="M0 -50L44 25.5V75.5L0 101L-44 75.5V25.5L0 -50Z" stroke="#C5A059" stroke-width="5" fill="#161616"/>
    <text x="0" y="12" text-anchor="middle" font-family="Segoe UI, Helvetica Neue, Arial, sans-serif" font-size="36" font-weight="700" fill="#C5A059">SE</text>
  </g>
</svg>`)

await sharp(svg).resize(192, 192).png().toFile('public/icons/icon-192.png')
await sharp(svg).resize(512, 512).png().toFile('public/icons/icon-512.png')
await sharp(maskable).png().toFile('public/icons/icon-512-maskable.png')
await sharp(svg).resize(180, 180).png().toFile('public/apple-touch-icon.png')
console.log('icons ok')
