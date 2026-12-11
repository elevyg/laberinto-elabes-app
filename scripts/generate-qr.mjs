#!/usr/bin/env node
// Genera los códigos QR de las fichas de vino.
//
// Uso:
//   node scripts/generate-qr.mjs CEN_SB_26 CEN_PN_25 ...
//
// Para cada slug (LINEA_VARIEDAD_AÑO, igual que el lote sin la "L" ni el
// correlativo: "L CENSB2601" -> CEN_SB_26):
//   1. Si el slug ya está en src/proxy.ts reutiliza su ID; si no, crea un ID
//      nuevo de 22 caracteres (UUID v4 en base58) y lo agrega a idToSlug.
//   2. Escribe qr-codes/<SLUG>.png y qr-codes/<SLUG>.svg apuntando a
//      <BASE_URL>/<ID>, que el proxy redirige a /<SLUG>.
//
// BASE_URL se puede cambiar con la variable de entorno QR_BASE_URL.

import { randomUUID } from "node:crypto"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import QRCode from "qrcode"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const PROXY_PATH = path.join(ROOT, "src/proxy.ts")
const OUT_DIR = path.join(ROOT, "qr-codes")
const BASE_URL = (
  process.env.QR_BASE_URL ?? "https://laberinto-elabes-app.vercel.app"
).replace(/\/$/, "")

const SLUG_RE = /^[A-Z]{3}_[A-Z]{2}_\d{2}$/
const BASE58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"

function newId() {
  let n = BigInt("0x" + randomUUID().replaceAll("-", ""))
  let out = ""
  while (n > 0n) {
    out = BASE58[Number(n % 58n)] + out
    n /= 58n
  }
  // El matcher del proxy exige exactamente 22 caracteres.
  return out.padStart(22, BASE58[0])
}

function parseIdToSlug(source) {
  const block = source.match(/const idToSlug = \{([\s\S]*?)\n\}/)
  if (!block) throw new Error("No encontré `const idToSlug = {...}` en src/proxy.ts")
  const entries = new Map()
  for (const m of block[1].matchAll(/"?([A-Za-z0-9_-]{22})"?\s*:\s*"([^"]+)"/g)) {
    entries.set(m[1], m[2])
  }
  return entries
}

function formatKey(id) {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(id) ? id : `"${id}"`
}

async function main() {
  const slugs = process.argv.slice(2)
  if (slugs.length === 0) {
    console.error("Uso: node scripts/generate-qr.mjs SLUG [SLUG...]")
    process.exit(1)
  }
  const invalid = slugs.filter((s) => !SLUG_RE.test(s))
  if (invalid.length) {
    console.error(`Slugs con formato inválido (esperado XXX_YY_NN): ${invalid.join(", ")}`)
    process.exit(1)
  }

  const source = await readFile(PROXY_PATH, "utf8")
  const idToSlug = parseIdToSlug(source)
  const slugToId = new Map([...idToSlug].map(([id, slug]) => [slug, id]))

  const added = []
  for (const slug of slugs) {
    if (slugToId.has(slug)) continue
    let id
    do id = newId()
    while (idToSlug.has(id))
    idToSlug.set(id, slug)
    slugToId.set(slug, id)
    added.push(slug)
  }

  if (added.length) {
    const sorted = [...idToSlug].sort(([, a], [, b]) => a.localeCompare(b))
    const body = sorted.map(([id, slug]) => `  ${formatKey(id)}: "${slug}",`).join("\n")
    const updated = source.replace(
      /const idToSlug = \{[\s\S]*?\n\}/,
      `const idToSlug = {\n${body}\n}`,
    )
    await writeFile(PROXY_PATH, updated)
  }

  await mkdir(OUT_DIR, { recursive: true })
  const options = { errorCorrectionLevel: "M", margin: 4 }
  for (const slug of slugs) {
    const url = `${BASE_URL}/${slugToId.get(slug)}`
    await QRCode.toFile(path.join(OUT_DIR, `${slug}.png`), url, { ...options, width: 1024 })
    await writeFile(
      path.join(OUT_DIR, `${slug}.svg`),
      await QRCode.toString(url, { ...options, type: "svg" }),
    )
    console.log(`${added.includes(slug) ? "nuevo     " : "existente "} ${slug}  ${url}`)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
