# OurTaikoNet API

OurTaikoNet is the site and service behind OurTaiko ([net.ourtaiko.org](https://net.ourtaiko.org)): two song sources (`fanmade`, charts players upload, and `official`), scores and replays, dan courses, playlists, titles, nameplates, the 3D Don, and the routes the game (OurTaikoPlay) calls.

This is **version 2** of its API, under `https://net.ourtaiko.org/api/v2`. The sidebar lists every operation by section.

- The document (OpenAPI 3.1), served by the server itself and always matching what is live: [openapi.json](https://net.ourtaiko.org/api/v2/openapi.json), [openapi.yaml](https://net.ourtaiko.org/api/v2/openapi.yaml)
- For mainland China: `https://otnet.sakura-bot.cn/api/v2`, the same site
- Version 1 (`/api/v1/`) is kept only for released games. It is not described here; do not build on it

::: warning First edition
The list of routes was checked against the backend's code one by one, and a test keeps the two the same. For about 75 read routes that need no sign-in, the fields were compared with live answers. The backend's tests also compare every answer they get with this document (status, fields, types, enums), for 159 of the 174 operations, routes that need sign-in and writes included. What a route takes (parameters, request bodies) and its limits were written from the handler and are not checked. Please report what does not match.
:::

## Sources

Most of the API belongs to a song source and is under `/sources/{source}/…`, with `{source}` one of `fanmade` or `official` (`GET /sources` lists them). The two answer the same routes with their own charts, scores, dans and playlists. Players, titles, nameplates, chats and announcements are the whole site's and have no source in their path.

## Files

The API does not serve audio, covers or avatars itself and never gives a full address for one. A field whose name ends in `Path` (`songCoverPath`, `avatarPath`, …) is a path under the **distribution root**:

1. Ask `GET /distribution/source` once for `baseUrl` (a mirror for visitors in mainland China) and `canonicalBaseUrl`.
2. Join `baseUrl` and the path. If that fails, retry the same path on `canonicalBaseUrl`.

A published file is never replaced in place: a changed file has a new path, so files may be cached forever.

## Reading without signing in

Any `GET` marked as needing no sign-in can be called by anyone. Only a few catalogs that the game and other sites show players with (titles, nameplates, the Don) answer with `Access-Control-Allow-Origin: *`. The rest of the API sends no CORS headers, so a page on another site cannot read it from a browser: call it from a server, a script or an app.

## Signing in

There are two ways to be a player, and each works on its own set of routes.

### The website's session

A cookie named `ourtaiko_net_session`. Send the browser to `GET /auth/sso/login`; the OurTaiko account center signs the player in and sends the browser back. It lasts 7 days. A write (anything but `GET`/`HEAD`) with a session must also:

- send an `Origin` header equal to the site's own address, or it is refused with 403 `ORIGIN_INVALID`. In practice only the site's own pages can write with a session;
- send the header `X-CSRF-Token` with the `csrfToken` that `GET /me` gives, or it is refused with 403 `CSRF_INVALID`.

### The game's token

For a native client. `POST /sources/{source}/game/login` trades a username and password for an `accessToken` of 64 characters, sent afterwards as `Authorization: Bearer <token>`.

- One token works for both sources.
- It is accepted **only on routes whose path has `/game/`**, where a cookie counts for nothing.
- There is no refresh: when it ends the answer is 401 and the client signs in again.
- A write on a `/game/` route must **not** send an `Origin` header.

## Errors

An answer of 4xx or 5xx is JSON:

```json
{ "code": "CHART_NOT_FOUND", "message": "…", "requestId": "…" }
```

Decide by `code`; `message` is for a person and is in Chinese. Each operation lists its own codes; these can come from any of them:

| Status | `code` | When |
|---|---|---|
| 400 | `REQUEST_INVALID` | The body is not the JSON expected, names a field the route does not have, or is too large (64 KiB unless said otherwise) |
| 400 | `QUERY_INVALID` | A query parameter is out of range, for example `page` outside 1–10000 |
| 401 | `UNAUTHORIZED` | The route needs a player and the session or token is missing, ended or refused |
| 403 | `ORIGIN_INVALID` | A write's `Origin` header is not what the route requires (see above) |
| 403 | `CSRF_INVALID` | A session write without the session's `X-CSRF-Token` |
| 404 | `NOT_FOUND` | No such route |
| 404 | `SOURCE_NOT_FOUND` | `{source}` is not a song source |
| 415 | `CONTENT_TYPE_INVALID` | A JSON body was not sent as `application/json` |
| 429 | `RATE_LIMITED` | More than 40 writes a minute from one address |
| 500 | `INTERNAL_ERROR` | The server failed |
| 503 | `SERVICE_UNAVAILABLE` | The server could not reach something it needs; try again |
| 503 | `SCORING_IN_PROGRESS` | The server is reading charts' scoring data after a release; `Retry-After` says when to try again |

## Conventions

- Bodies are JSON in UTF-8. Times are RFC 3339 in UTC.
- A paged list answers `{"items": […], "total", "page", "pageSize"}`; `page` starts at 1.
- Chart, dan, playlist and player IDs are 32 lowercase hexadecimal characters.
- Answers are not to be cached (`Cache-Control: no-store`) and carry `X-Request-ID`, which is the `requestId` of an error. To a known player every answer also carries `X-Pending-Rewards`, the number of rewards they have not been shown.
