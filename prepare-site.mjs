// This repository already contains the compiled app. Only the local OCR and
// PDF runtimes are assembled here. Do not copy the repository or node_modules.
import { createHash } from 'node:crypto'
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('.', import.meta.url))
const output = join(root, 'site')
const modules = join(root, 'reader', 'node_modules')
const target = join(output, 'reader')

const html = readFileSync(join(output, 'index.html'), 'utf8')
const urls = [...html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)=["']([^"']+)["']/gi)].map(m => m[1])
for (const ext of ['js', 'css']) {
  if (!urls.some(x => x.startsWith('./assets/') && x.endsWith('.' + ext))) {
    throw new Error('Missing relative ' + ext + ' entry in site/index.html')
  }
}
for (const path of [...urls, './mate.webp', './read-image.mjs']) {
  if (!/^\.\/(?:[\w-]+\/)*[\w.-]+$/.test(path) || !statSync(join(output, path)).isFile()) {
    throw new Error('Invalid static file reference: ' + path)
  }
}

mkdirSync(target, { recursive: true })
const pdf = join(modules, 'pdfjs-dist')
const models = join(modules, '@gutenye', 'ocr-models')
const checks = readFileSync(join(root, 'reader', 'assets.sha256'), 'utf8').trim().split(/\r?\n/)
if (checks.length !== 8) throw new Error('Incomplete OCR/PDF manifest')
for (const line of checks) {
  const match = /^([a-f0-9]{64})\s+reader\/([\w.-]+)$/.exec(line)
  if (!match) throw new Error('Invalid entry in reader/assets.sha256')
  const [, digest, name] = match
  const folder = name.startsWith('pdf.') ? join(pdf, 'legacy', 'build')
    : name.startsWith('ort') ? join(modules, 'onnxruntime-web', 'dist')
    : join(models, 'assets')
  const file = join(target, name)
  copyFileSync(join(folder, name), file)
  if (createHash('sha256').update(readFileSync(file)).digest('hex') !== digest) {
    throw new Error('Checksum mismatch: ' + name)
  }
}
for (const folder of ['cmaps', 'standard_fonts']) {
  cpSync(join(pdf, folder), join(target, folder), { recursive: true })
}
copyFileSync(join(pdf, 'LICENSE'), join(target, 'PDF-LICENSE.txt'))
if (existsSync(join(models, 'LICENSE'))) {
  copyFileSync(join(models, 'LICENSE'), join(target, 'OCR-LICENSE.txt'))
}
// EdgeOne direct uploads support response headers but skip install/build.
if (process.argv.includes('--direct')) {
  const { headers } = JSON.parse(readFileSync(join(root, 'edgeone.json'), 'utf8'))
  writeFileSync(join(output, 'edgeone.json'), JSON.stringify({ headers }, null, 2) + '\n')
}
console.log('Ready to publish site/ with verified JS, CSS and OCR/PDF resources.')

