import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Default in-memory incremental cache. Add R2/KV caching only if public, cacheable pages need it.
export default defineCloudflareConfig({});
