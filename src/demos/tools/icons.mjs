// Copies named icon components verbatim out of the app's icon files into one demo file.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
const APP = '/Users/stephen/Development/brigadier/app/ui/src'
const files = [...readdirSync(`${APP}/icons`).map((f) => `${APP}/icons/${f}`), `${APP}/landing/icons.tsx`]
const src = files.map((f) => [f, readFileSync(f, 'utf8')])
const [out, ...names] = process.argv.slice(2)
let body = ''
for (const name of names) {
  let hit
  for (const [f, s] of src) {
    const i = s.indexOf(`export function ${name}(`)
    if (i < 0) continue
    const end = s.indexOf('\n}\n', i)
    hit = [f, s.slice(i, end + 2)]
    break
  }
  if (!hit) throw new Error('no icon ' + name)
  body += `\n// ${hit[0].replace(APP + '/', '')}\n${hit[1]}\n`
}
writeFileSync(out, `// The app's own icons, copied verbatim from brigadier app/ui/src (origin/main 5d90c4f) by tools; do not edit by hand.
// Thread row icons there come from @openai/apps-sdk-ui 0.2.2 (MIT).
import type { SVGProps } from 'react'
type IconProps = SVGProps<SVGSVGElement>
${body}`)
