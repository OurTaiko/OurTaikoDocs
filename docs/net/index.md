# OurTaikoNet API

OurTaikoNet 是 OurTaiko 的网站和后端服务（[net.ourtaiko.org](https://net.ourtaiko.org)）：两个曲源（玩家上传的 `fanmade` 和 `official`）、成绩与回放、段位道场、歌单、称号、名牌、3D 小咚，以及游戏 OurTaikoPlay 调用的接口。

这里是它的**第 2 版接口**，地址前缀 `https://net.ourtaiko.org/api/v2`。左侧按分类列出了每一个接口；接口本身的说明是英文的，与规范文件一致。

- 规范文件（OpenAPI 3.1），由服务器直接提供，始终与线上一致：[openapi.json](https://net.ourtaiko.org/api/v2/openapi.json)、[openapi.yaml](https://net.ourtaiko.org/api/v2/openapi.yaml)
- 大陆地址：`https://otnet.sakura-bot.cn/api/v2`，是同一个站点
- 第 1 版（`/api/v1/`）只为已发布的旧版游戏保留，不在这里说明，也不要再基于它开发

::: warning 初版
接口列表与后端代码逐条核对过，并有测试保证两边一致。约 75 个不需要登录的读取接口，返回字段已用线上的实际回答对照过；后端的测试还会把每个回答与本规范对照（状态码、字段、类型、枚举），覆盖 174 个接口中的 159 个，包括需要登录的接口和写操作。请求一侧（参数、请求体）和各类限制是照着处理代码写的，没有自动检查。发现对不上的地方请反馈。
:::

## 曲源

大部分接口属于某个曲源，路径是 `/sources/{source}/…`，`{source}` 为 `fanmade` 或 `official`（`GET /sources` 会列出）。两个曲源的接口相同，各有自己的谱面、成绩、段位和歌单。玩家、称号、名牌、私信、公告这些属于整个站点，路径里没有曲源。

## 文件

接口不直接提供音频、封面、头像，也不给出完整地址。名字以 `Path` 结尾的字段（`songCoverPath`、`avatarPath`……）是**分发根地址**下的路径：

1. 先调一次 `GET /distribution/source`，拿到 `baseUrl`（大陆访客拿到的是镜像）和 `canonicalBaseUrl`；
2. 把 `baseUrl` 和路径拼起来读取；失败时用 `canonicalBaseUrl` 拼同一个路径重试。

已发布的文件不会原地替换，文件变了路径就变，所以可以永久缓存。

## 不登录读取

标明不需要登录的 `GET` 谁都可以调。只有少数给游戏和其他站点展示用的目录（称号、名牌、小咚）带 `Access-Control-Allow-Origin: *`；其余接口不发 CORS 头，别的网站的页面无法在浏览器里直接读取，请从服务器、脚本或应用里调用。

## 登录

有两种身份，各自只在一部分接口上有效。

### 网站会话

一个名为 `ourtaiko_net_session` 的 cookie。把浏览器带到 `GET /auth/sso/login`，由 OurTaiko 账号中心完成登录后跳回，有效期 7 天。带会话的写操作（`GET`／`HEAD` 以外）还必须：

- 带 `Origin` 头，且等于站点自己的地址，否则 403 `ORIGIN_INVALID`——实际上只有站点自己的页面能用会话写入；
- 带 `X-CSRF-Token` 头，值是 `GET /me` 返回的 `csrfToken`，否则 403 `CSRF_INVALID`。

### 游戏令牌

给原生客户端用。`POST /sources/{source}/game/login` 用用户名和密码换一个 64 个字符的 `accessToken`，之后以 `Authorization: Bearer <token>` 发送。

- 一个令牌两个曲源通用；
- **只在路径含 `/game/` 的接口上有效**，这些接口不认 cookie；
- 没有刷新接口：过期后得到 401，重新登录即可；
- `/game/` 接口的写操作**不能**带 `Origin` 头。

## 错误

4xx 和 5xx 的回答是 JSON：

```json
{ "code": "CHART_NOT_FOUND", "message": "…", "requestId": "…" }
```

程序按 `code` 判断；`message` 是给人看的中文。每个接口列出了自己的错误码，下面这些任何接口都可能返回：

| 状态 | `code` | 含义 |
|---|---|---|
| 400 | `REQUEST_INVALID` | 请求体不是预期的 JSON、带了接口没有的字段，或太大（未另行说明时上限 64 KiB） |
| 400 | `QUERY_INVALID` | 查询参数超出范围，例如 `page` 不在 1–10000 |
| 401 | `UNAUTHORIZED` | 接口需要登录，而会话或令牌缺失、过期或被拒 |
| 403 | `ORIGIN_INVALID` | 写操作的 `Origin` 头不符合要求（见上） |
| 403 | `CSRF_INVALID` | 带会话的写操作没有带对 `X-CSRF-Token` |
| 404 | `NOT_FOUND` | 没有这个接口 |
| 404 | `SOURCE_NOT_FOUND` | `{source}` 不是一个曲源 |
| 415 | `CONTENT_TYPE_INVALID` | JSON 请求体没有以 `application/json` 发送 |
| 429 | `RATE_LIMITED` | 同一地址每分钟超过 40 次写操作 |
| 500 | `INTERNAL_ERROR` | 服务器出错 |
| 503 | `SERVICE_UNAVAILABLE` | 服务器暂时连不上它依赖的服务，稍后重试 |
| 503 | `SCORING_IN_PROGRESS` | 发布后服务器正在读取谱面的计分数据，`Retry-After` 给出重试时间 |

## 约定

- 请求体和回答都是 UTF-8 的 JSON；时间是 UTC 的 RFC 3339 格式。
- 分页列表的回答是 `{"items": […], "total", "page", "pageSize"}`，`page` 从 1 开始。
- 谱面、段位、歌单、玩家的 ID 是 32 个小写十六进制字符。
- 回答不应缓存（`Cache-Control: no-store`），并带 `X-Request-ID`，即错误里的 `requestId`。对已识别的玩家，每个回答还带 `X-Pending-Rewards`：尚未展示给他的奖励数。
