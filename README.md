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
| `docs/public/openapi/` | The copy of that document the site is built from, and offers for download |
| `scripts/sync-openapi.mjs` | Copies the document from the backend's repository |
| `docs/.vitepress/` | The site's configuration: `config.ts` (languages, navigation, the API's sidebar), `api.ts` (reads the document), `theme/` |

## The OurTaikoNet API pages

The OpenAPI document is written and reviewed in the backend's repository
(`OurTaikoNet/contracts/openapi.yaml`), in the same change as the routes it describes; a test
there keeps its list of routes the same as the code's. **Do not edit the copy here.** To bring in
a new version, with OurTaikoNet checked out beside this repository:

```sh
pnpm sync:openapi          # or: pnpm sync:openapi path/to/openapi.yaml
```

and commit the two files it writes. The operations' own text is English in every language; the
overview pages (`docs/net/index.md`, `docs/en/net/index.md`, `docs/ja/net/index.md`) are
translated by hand and say the same thing as the document's `info.description` — change them
together.

Each operation's page is `…/net/api/<operationId>`, so an `operationId` is an address: renaming
one breaks links to it.

## Publishing

A push to `main` builds the site and publishes it to GitHub Pages at
<https://docs.ourtaiko.org> (`.github/workflows/deploy.yml`). The address is set in the
repository's Pages settings, not by a `CNAME` file.
