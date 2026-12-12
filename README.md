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
| `scripts/sync-openapi.mjs` | Fetches that document from the live server into `docs/.vitepress/openapi/` (not committed) |
| `docs/.vitepress/` | The site's configuration: `config.ts` (languages, navigation, the API's sidebar), `api.ts` (reads the document), `theme/` |

## The OurTaikoNet API pages

The OpenAPI document is generated in the backend's repository
(`OurTaikoNet/contracts/openapi.yaml`) from the code it describes, and the server serves the
deployed version at <https://net.ourtaiko.org/api/v2/openapi.json> (and `.yaml`). **This site is
built from the served document**, so it describes what is live and nothing here needs editing when
the API changes. `pnpm build` and `pnpm dev` fetch it first (`pnpm dev` keeps the last fetched
copy when offline). To build from something else, such as an unreleased change:

```sh
OPENAPI_SRC=../OurTaikoNet/contracts/openapi.yaml pnpm build   # a file (.yaml or .json) or a URL
```

The operations' own text is English in every language; the overview pages (`docs/net/index.md`, `docs/en/net/index.md`, `docs/ja/net/index.md`) are
translated by hand and say the same thing as the document's `info.description` — change them
together.

Each operation's page is `…/net/api/<operationId>`, so an `operationId` is an address: renaming
one breaks links to it.

## Publishing

A push to `main` builds the site and publishes it to GitHub Pages at
<https://docs.ourtaiko.org> (`.github/workflows/deploy.yml`). It is also rebuilt every day, so the
API pages follow the backend's releases; run the workflow by hand to pick one up sooner. The address is set in the
repository's Pages settings, not by a `CNAME` file.
