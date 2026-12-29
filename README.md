# OurTaikoDocs

The documentation site of the OurTaiko projects, built with [VitePress](https://vitepress.dev).
Simplified Chinese is the default language (`docs/`), with English (`docs/en/`) and Japanese
(`docs/ja/`).

```sh
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # docs/.vitepress/dist
```

## What is here

| Path | What |
|---|---|
| `docs/net/` | The API of OurTaikoNet (net.ourtaiko.org): an overview page per language, and one page per operation generated from the OpenAPI document |
| `scripts/sync-openapi.mjs` | Copies that document from the live server to `docs/.vitepress/openapi/net.json` |
| `docs/.vitepress/` | The site's configuration: `config.ts` (languages, navigation, the API's sidebar), `api.ts` (reads the document), `theme/` |

## The OurTaikoNet API pages

The OpenAPI document is generated in the backend's repository
(`OurTaikoNet/contracts/openapi.yaml`) from the code it describes, and the server serves the
deployed version at <https://net.ourtaiko.org/api/v2/openapi.json> (and `.yaml`). This site is
built from a committed copy, `docs/.vitepress/openapi/net.json`, which nobody edits:
`.github/workflows/sync-openapi.yml` compares it with the served document every day and commits a
change to `main`, which publishes it. To pick up a backend release sooner, run that workflow by
hand (`gh workflow run "Sync OpenAPI"`). To see an unreleased change locally:

```sh
pnpm sync:openapi ../OurTaikoNet/contracts/openapi.yaml   # a file (.yaml or .json) or a URL
pnpm dev
```

The operations' own text is English in every language; the overview pages (`docs/net/index.md`, `docs/en/net/index.md`, `docs/ja/net/index.md`) are
translated by hand and say the same thing as the document's `info.description` — change them
together.

Each operation's page is `…/net/api/<operationId>`, so an `operationId` is an address: renaming
one breaks links to it.

## Publishing

A push to `main` is built and published by the Cloudflare Pages project `ourtaikodocs` at
<https://docs.ourtaiko.org>; other branches get a preview address. The build settings are in the
project, not in this repository: command `pnpm build`, output `docs/.vitepress/dist`, and the
variables `NODE_VERSION` and `PNPM_VERSION` (keep the latter the same as `packageManager` in
`package.json`).
