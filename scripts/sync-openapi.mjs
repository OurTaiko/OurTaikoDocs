// Fetches OurTaikoNet's OpenAPI document, which the API pages are built from.
//
// The document is generated in the backend's repository (OurTaikoNet/contracts/openapi.yaml) from
// the code it describes, and the server serves the deployed version at
// https://net.ourtaiko.org/api/v2/openapi.json. This site is built from that, so it always
// describes what is live. The fetched copy is written to
//
//   docs/.vitepress/openapi/net.json   (not committed; the pages import it)
//
// `pnpm build` and `pnpm dev` run this first.
//
// Usage: node scripts/sync-openapi.mjs [--keep] [source]
// The source is a URL or a file (.json or .yaml), from the argument, $OPENAPI_SRC, or the live
// server. With --keep, a failed fetch keeps an existing copy (with a warning) instead of failing,
// so `pnpm dev` works offline.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'

const live = 'https://net.ourtaiko.org/api/v2/openapi.json'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const keep = args.includes('--keep')
const source = args.find((a) => !a.startsWith('--')) ?? process.env.OPENAPI_SRC ?? live
const target = resolve(root, 'docs/.vitepress/openapi/net.json')

async function read(source) {
  if (!/^https?:\/\//.test(source)) return readFileSync(resolve(source), 'utf8')
  const res = await fetch(source, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(30_000) })
  if (!res.ok) throw new Error(`${source}: HTTP ${res.status}`)
  return res.text()
}

// Every operation becomes a page named by its operationId, so each needs one, and a unique one.
function check(spec) {
  if (!spec?.openapi || !spec.paths) throw new Error(`${source} is not an OpenAPI document`)
  const seen = new Map()
  for (const [path, item] of Object.entries(spec.paths)) {
    for (const method of ['get', 'put', 'post', 'delete', 'patch', 'head', 'options']) {
      const op = item[method]
      if (!op) continue
      const where = `${method.toUpperCase()} ${path}`
      if (!op.operationId) throw new Error(`${where} has no operationId`)
      if (seen.has(op.operationId)) throw new Error(`operationId ${op.operationId} is used by ${seen.get(op.operationId)} and ${where}`)
      seen.set(op.operationId, where)
    }
  }
  return seen.size
}

let spec
try {
  // YAML is a superset of JSON, so one parser reads either; it also keeps the key order.
  spec = parse(await read(source))
  const count = check(spec)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, JSON.stringify(spec, null, 2) + '\n')
  console.log(`${source}\n  -> ${count} operations, version ${spec.info?.version}`)
} catch (err) {
  if (!keep || !existsSync(target)) throw err
  console.warn(`warning: ${err.message}\n  keeping the existing ${target}`)
}
