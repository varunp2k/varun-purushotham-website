import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'

const site = new URL('https://www.varunpurushotham.com/')
const html = readFileSync('build/index.html', 'utf8')
const css = readFileSync('build/style.css', 'utf8')
const files = new Set(['index.html', 'style.css', '404.html'])
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]))

for (const [, ref] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
  const url = new URL(ref, site)
  if (url.origin !== site.origin) continue
  if (url.pathname === '/') {
    if (url.hash) assert(ids.has(url.hash.slice(1)), `Missing section: ${ref}`)
  } else {
    files.add(url.pathname.slice(1))
  }
}
for (const [, ref] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
  const url = new URL(ref, site)
  if (url.origin === site.origin) files.add(url.pathname.slice(1))
}
for (const name of files) {
  const file = statSync(`build/${name}`)
  assert(file.isFile() && file.size, `Empty or invalid asset: ${name}`)
}
for (const draft of ['compare.html', 'ideas.html', 'surface.svg', 'flow.svg']) {
  assert(!existsSync(`build/${draft}`), `Preview file in production: ${draft}`)
}
console.log('Production files and internal links checked.')

// Allow for the short delay between an accepted upload and edge availability.
if (process.argv.includes('--live')) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(site, { signal: AbortSignal.timeout(10000) })
      assert(response.ok, `Homepage returned HTTP ${response.status}`)
      const normalize = text => text.replaceAll('\r\n', '\n').trim()
      assert(normalize(await response.text()) === normalize(html), 'Live homepage differs from the build')
      console.log(`Verified the deployed homepage at ${site}`)
      break
    } catch (error) {
      if (attempt === 8) throw error
      console.log(error.message, 'Retrying in 10 seconds.')
      await delay(10000)
    }
  }
}
