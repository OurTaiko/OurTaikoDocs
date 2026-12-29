// Fetches OurTaikoNet's OpenAPI document, which the API pages are built from.
//
// The document is generated in the backend's repository (OurTaikoNet/contracts/openapi.yaml) from
// the code it describes, and the server serves the deployed version at
// https://net.ourtaiko.org/api/v2/openapi.json. The fetched copy is written to
//
//   docs/.vitepress/openapi/net.json   (committed; the pages import it)
//
// .github/workflows/sync-openapi.yml runs this every day and commits a change, which publishes it.
//
// Usage: pnpm sync:openapi [source]
// The source is a URL or a file (.json or .yaml); the live server by default.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'

const live = 'https://net.ourtaiko.org/api/v2/openapi.json'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const source = process.argv[2] ?? live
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

// YAML is a superset of JSON, so one parser reads either; it also keeps the key order.
const spec = parse(await read(source))
const count = check(spec)
mkdirSync(dirname(target), { recursive: true })
writeFileSync(target, JSON.stringify(spec, null, 2) + '\n')
console.log(`${source}\n  -> ${count} operations, version ${spec.info?.version}`)
