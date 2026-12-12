// Copies OurTaikoNet's OpenAPI document into this site.
//
// The document is written and reviewed in the backend's repository
// (OurTaikoNet/contracts/openapi.yaml), next to the code it describes. This site keeps a copy so
// that it builds without access to that repository:
//
//   docs/public/openapi/net.yaml   the document as written (offered for download)
//   docs/public/openapi/net.json   the same as JSON, which the pages read
//
// Usage: pnpm sync:openapi [path/to/openapi.yaml]
// Without an argument it reads ../OurTaikoNet/contracts/openapi.yaml, or $OPENAPI_SRC.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const source = resolve(process.argv[2] ?? process.env.OPENAPI_SRC ?? resolve(root, '../OurTaikoNet/contracts/openapi.yaml'))
const out = resolve(root, 'docs/public/openapi')

const text = readFileSync(source, 'utf8')
const spec = parse(text)
if (!spec?.openapi || !spec.paths) throw new Error(`${source} is not an OpenAPI document`)

// Every operation becomes a page named by its operationId, so each needs one, and a unique one.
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

mkdirSync(out, { recursive: true })
writeFileSync(resolve(out, 'net.yaml'), text)
writeFileSync(resolve(out, 'net.json'), JSON.stringify(spec, null, 2) + '\n')
console.log(`${source}\n  -> ${seen.size} operations, version ${spec.info?.version}`)
