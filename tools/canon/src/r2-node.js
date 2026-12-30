// A small stand-in for Cloudflare R2, in memory or in a folder, so that the same code runs in tests and in the command's
// local mode. Only the parts the canon uses.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export class R2Node {
  constructor(folder = null) { this.folder = folder; this.kept = new Map(); }
  #path(key) { return join(this.folder, encodeURIComponent(key)); }
  async head(key) { return (this.folder ? existsSync(this.#path(key)) : this.kept.has(key)) ? { key } : null; }
  async get(key) {
    if (!(await this.head(key))) return null;
    return { key, body: this.folder ? readFileSync(this.#path(key)) : this.kept.get(key) };
  }
  async put(key, body) {
    const bytes = new Uint8Array(await new Response(body).arrayBuffer());
    if (!this.folder) return void this.kept.set(key, bytes);
    mkdirSync(this.folder, { recursive: true });
    writeFileSync(this.#path(key), bytes);
  }
}
