# Wappalyzer for Node.js and TypeScript

[![Package version](https://img.shields.io/npm/v/@wappalyzer/sdk)](https://www.npmjs.com/package/@wappalyzer/sdk)

Official Wappalyzer API v3 SDK for TypeScript and JavaScript. Identify website technologies, track changes and find companies by technology.

## Install

Use Node.js 20 or later.

```sh
npm install @wappalyzer/sdk
```

## Try a lookup

This sandbox example prints `Shopify` without an API key or credits.

```js
import { Wappalyzer } from '@wappalyzer/sdk'

const client = new Wappalyzer()
const { data } = await client.createLookup({ targets: ['store.example'] })
if ('items' in data) console.log(data.items[0]?.technologies?.[0]?.name)
```

For real websites, pass a server-side key to `new Wappalyzer(process.env.WAPPALYZER_API_KEY)`.
Pass query parameters as an object, for example `client.listTechnologies({ query: 'shopify', limit: 5 })`.
The final argument takes options such as `{ idempotencyKey: crypto.randomUUID() }`.
Store the key before sending a billable request and reuse it only for an identical retry.

Read `status`, `headers` and `data` on successful responses. For a queued lookup or export,
wait for `data.retryAfterSeconds` before calling `client.getJob(data.jobId)`.
HTTP errors throw `WappalyzerError` with `status`, `headers` and `error.code`.
The client never pays or retries automatically. The default timeout is 45 seconds.
Supply an AbortSignal with `signal` to control cancellation.

[API guide and pricing](https://www.wappalyzer.com/docs/api)
[SDK guide](https://www.wappalyzer.com/docs/api/v3/sdks) · [API reference](https://www.wappalyzer.com/docs/api/v3/quickstart)
