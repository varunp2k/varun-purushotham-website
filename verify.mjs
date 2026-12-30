import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'

const site = new URL('https://www.varunpurushotham.com/')
const html = readFileSync('build/index.html', 'utf8')
const css = readFileSync('build/style.css', 'utf8')
const files = new Set(['index.html', 'style.css', '404.html', 'share.png', 'sitemap.xml', 'robots.txt'])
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
const meta = new Map([...html.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]+)"/g)]
  .map(([, name, value]) => [name, value]))
assert(html.includes(`<link rel="canonical" href="${site}">`), 'Missing canonical URL')
assert(meta.has('google-site-verification'), 'Missing Search Console verification')
assert.equal(meta.get('og:url'), site.href)
assert.equal(meta.get('og:title'), html.match(/<title>(.+?)<\/title>/)[1])
assert.equal(meta.get('og:description'), meta.get('description'))
assert.equal(meta.get('og:image'), new URL('share.png', site).href)
assert(meta.get('og:image:alt'))
const image = readFileSync('build/share.png')
assert.equal(image.readUInt32BE(16), Number(meta.get('og:image:width')))
assert.equal(image.readUInt32BE(20), Number(meta.get('og:image:height')))
const profile = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
assert.equal(profile['@type'], 'ProfilePage')
assert.equal(profile.url, site.href)
assert.equal(profile.mainEntity['@type'], 'Person')
assert.equal(profile.mainEntity.url, site.href)
for (const url of profile.mainEntity.sameAs) assert(html.includes(`href="${url}"`))
const sitemap = readFileSync('build/sitemap.xml', 'utf8')
const robots = readFileSync('build/robots.txt', 'utf8').trim()
assert(sitemap.includes(`<loc>${site}</loc>`))
assert(robots.includes(`Sitemap: ${site}sitemap.xml`))
console.log('Production files, links, search metadata and sharing preview checked.')

// Cloudflare masks the public contact address and adds its own scripts at the edge.
function normalize(text) {
  const email = html.match(/href="mailto:([^"]+)"/)[1]
  return text.replaceAll('\r\n', '\n').trim()
    .replace(/href="\/cdn-cgi\/l\/email-protection#[a-f0-9]+"/gi, `href="mailto:${email}"`)
    .replace(/<span class="__cf_email__" data-cfemail="[a-f0-9]+">[^<]*<\/span>/gi, email)
    .replace(/<script [^>]*src="\/cdn-cgi\/scripts\/[^"]+\/email-decode\.min\.js"[^>]*><\/script>/g, '')
    .replace(/<script [^>]*src="https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js[^"]*"[^>]*><\/script>\s*/g, '')
}

async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000) })
  assert(response.ok, `${url} returned HTTP ${response.status}`)
  return response
}

// Allow for the short delay between an accepted upload and edge availability.
if (process.argv.includes('--live')) {
  for (let attempt = 1; ; attempt++) {
    try {
      for (const url of [site.href, 'https://varunpurushotham.com/']) {
        const response = await get(url)
        assert(normalize(await response.text()) === normalize(html), `Live homepage differs at ${url}`)
      }
      const map = await get(new URL('sitemap.xml', site))
      assert.equal((await map.text()).trim(), sitemap.trim())
      const botRules = await get(new URL('robots.txt', site))
      assert((await botRules.text()).includes(robots), 'Missing live sitemap directive')
      const preview = await get(meta.get('og:image'))
      assert.match(preview.headers.get('content-type'), /^image\/png/)
      assert(image.equals(Buffer.from(await preview.arrayBuffer())), 'Live share image differs')
      console.log('Verified both live homepages, sitemap, robots.txt and sharing preview.')
      break
    } catch (error) {
      if (attempt === 8) throw error
      console.log(error.message, 'Retrying in 10 seconds.')
      await delay(10000)
    }
  }
}
