import { createRequire } from "node:module";
const { Miniflare, convertV4MiniflareOptions } = createRequire("/home/user/w5-part-locks/tools/workers-test/package.json")("miniflare");
const mf = new Miniflare(convertV4MiniflareOptions({ cf: false, modules: true, compatibilityDate: "2026-12-01", script: `export default { async fetch() {
  const out = {};
  for (const iterations of [100000, 100001, 600000]) try {
    const k = await crypto.subtle.importKey("raw", new Uint8Array(12), "PBKDF2", false, ["deriveBits"]);
    await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new Uint8Array(16), iterations }, k, 256);
    out[iterations] = "ok"; } catch (e) { out[iterations] = e.name + ": " + e.message; }
  return Response.json(out); } }` }));
console.log(await (await mf.dispatchFetch("http://x/")).text()); await mf.dispose();
