// What the API reference is built from: the copy of OurTaikoNet's OpenAPI document
// (scripts/sync-openapi.mjs) and the order its sections are listed in.
import spec from '../public/openapi/net.json' with { type: 'json' }

export { spec }

/** The operation pages of a locale are under <base>net/api/. */
export const apiPrefix = (base: string) => `${base}net/api/`

type Operation = { operationId: string; summary?: string; description?: string; tags?: string[]; deprecated?: boolean }

const methods = ['get', 'post', 'put', 'patch', 'delete'] as const

/** Every operation, in the document's order. */
export function operations(): (Operation & { method: string; path: string })[] {
  const list: (Operation & { method: string; path: string })[] = []
  for (const [path, item] of Object.entries(spec.paths as Record<string, Record<string, Operation>>)) {
    for (const method of methods) {
      if (item[method]) list.push({ ...item[method], method, path })
    }
  }
  return list
}

/** Operations by tag, tags in the order the document declares them. */
export function operationsByTag() {
  const declared = ((spec as { tags?: { name: string }[] }).tags ?? []).map((t) => t.name)
  const groups = new Map<string, ReturnType<typeof operations>>(declared.map((name) => [name, []]))
  for (const op of operations()) {
    const tag = op.tags?.[0] ?? 'Other'
    if (!groups.has(tag)) groups.set(tag, [])
    groups.get(tag)!.push(op)
  }
  return [...groups].filter(([, ops]) => ops.length > 0)
}
