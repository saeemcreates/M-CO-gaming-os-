# 0004 Host on Cloudflare Workers via OpenNext

Status: accepted by saeem (10 Dec 2026)

Vercel's free Hobby plan is for non-commercial use only; Vercel Pro costs about USD 20/month. Cloudflare Workers
runs Next.js through the OpenNext adapter on a free plan that allows commercial use (paid plan USD 5/month if
limits are reached). Trade-offs: some Next.js features (ISR, image optimisation) need extra Cloudflare bindings,
and Node APIs run under `nodejs_compat`. We do not use R2 caching yet because app pages are dynamic.
