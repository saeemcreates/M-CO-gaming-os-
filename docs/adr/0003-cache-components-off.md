# 0003 Next.js Cache Components disabled for now

Status: accepted (10 Dec 2026)

`create-next-app` 16.5 enables `cacheComponents`. Nearly every screen in this product is per-user, per-tenant
and dynamic, and Cache Components require wrapping all request-time data in Suspense boundaries and are less
proven on Cloudflare via OpenNext. We disable it to keep the mental model simple (dynamic by default).
Revisit for public pages (tournament pages, marketing) or when Next.js makes it mandatory in the next major.
