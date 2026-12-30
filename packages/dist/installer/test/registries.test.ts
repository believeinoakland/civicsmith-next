// What the maker's container does with others' images and the account's registry: nothing altered is taken, nothing is
// sent twice, and no link of an image leads out of it. Its commands need a machine that is thrown away, and aren't run here.
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { digestOf, Failure, fetched, type Reach, sent } from "../maker/registry.ts";
import { within } from "../maker/within.ts";
import { there } from "./world.ts";

const bytes = (value: unknown): Buffer => Buffer.from(typeof value === "string" ? value : JSON.stringify(value));

async function inFolder(does: (folder: string) => Promise<void>): Promise<void> {
  const folder = await mkdtemp(join(tmpdir(), "maker-"));
  try {
    await does(folder);
  } finally {
    await rm(folder, { recursive: true });
  }
}

// canon:ef9gr8 — Each member reaches a team as one bundled, hashed, signed artifact, and the installer never skips its verification
test("an image is fetched by its digest, and one with anything altered is not taken", async () => {
  const layer = bytes("a layer");
  const config = bytes({ os: "linux", architecture: "amd64" });
  const manifest = bytes({
    config: { digest: digestOf(config) },
    layers: [{ digest: digestOf(layer), mediaType: "a" }],
  });
  const digest = digestOf(manifest);
  const hub = new Map([manifest, config, layer].map((one) => [digestOf(one), one]));
  const reach: Reach = async (address) => {
    const { host, pathname } = new URL(address);
    if (host === "auth.docker.io") return Response.json({ token: "anybody's" });
    assert.ok(host === "registry-1.docker.io" && pathname.startsWith("/v2/library/node/"));
    const found = hub.get(pathname.slice(pathname.lastIndexOf("/") + 1));
    return found === undefined ? new Response(null, { status: 404 }) : new Response(new Uint8Array(found));
  };
  await inFolder(async (folder) => {
    const from = { image: "node:22-bookworm-slim", digest };
    const image = await fetched(reach, from, folder);
    assert.deepEqual(await readFile(there(image.layers[0]).file), layer);
    const refused = async (code: Failure["code"], what = from): Promise<void> =>
      assert.rejects(fetched(reach, what, folder), (failure) => failure instanceof Failure && failure.code === code);
    for (const one of [layer, config, manifest]) {
      hub.set(digestOf(one), bytes("something else"));
      await refused("base_altered");
      hub.set(digestOf(one), one);
    }
    hub.delete(digestOf(layer));
    await refused("base_unread");
    await refused("base_unread", { image: "elsewhere.example/node:22", digest });
  });
});

test("an image is sent in pieces, what is there already isn't sent again, and leave that has ended is told", async () => {
  const leave = { registry: "registry.cloudflare.com", user: "v1", password: "some minutes" };
  const to = { repository: "an-account/harbor-browser-browser", tag: "m-one" };
  const there = new Map<string, Buffer>();
  let [part, pieces, isEnded] = [Buffer.alloc(0), 0, false];
  const reach: Reach = async (address, { method, body, headers } = {}) => {
    const { host, pathname, searchParams } = new URL(address);
    assert.equal(host, leave.registry);
    assert.equal(new Headers(headers).get("authorization"), `Basic ${btoa("v1:some minutes")}`);
    if (isEnded) return new Response(null, { status: 401 });
    const last = pathname.slice(pathname.lastIndexOf("/") + 1);
    const goesOn = { status: 202, headers: { location: "/v2/uploads/one?state=1", "oci-chunk-max-length": "4" } };
    if (method === "HEAD") return new Response(null, { status: there.has(last) ? 200 : 404 });
    const given = body instanceof Uint8Array ? Buffer.from(body) : bytes(body ?? "");
    if (method === "POST") part = Buffer.alloc(0);
    if (method === "PATCH") {
      assert.equal(new Headers(headers).get("content-range"), `${part.length}-${part.length + given.length - 1}`);
      part = Buffer.concat([part, given]);
      pieces += 1;
    }
    if (method !== "PUT") return new Response(null, goesOn);
    const digest = searchParams.get("digest");
    if (digest !== null) assert.equal(digest, digestOf(part));
    there.set(digest ?? last, digest === null ? given : part);
    return new Response(null, { status: 201 });
  };
  await inFolder(async (folder) => {
    const layer = bytes("ten bytes.");
    const file = join(folder, "layer");
    await writeFile(file, layer);
    const image = { config: bytes("{}"), layer: { file, digest: digestOf(layer) } };
    const digest = await sent(reach, leave, to, image);
    assert.deepEqual([there.get(digestOf(layer)), digest], [layer, digestOf(there.get("m-one") ?? bytes(""))]);
    assert.equal(pieces, 4, "three of the layer and one of what the image says of itself");
    assert.equal(await sent(reach, leave, to, image), digest);
    assert.equal(pieces, 4);
    isEnded = true;
    await assert.rejects(sent(reach, leave, to, image), { code: "leave_ended" });
  });
});

test("a link of an image is read as that image has it", async () => {
  await inFolder(async (root) => {
    await mkdir(join(root, "usr/bin"), { recursive: true });
    await symlink("usr/bin", join(root, "bin"));
    await symlink("/etc", join(root, "usr/etc"));
    await symlink("../../../../../etc", join(root, "usr/up"));
    await symlink("/circle", join(root, "circle"));
    assert.equal(await within(root, "/bin/node"), join(root, "usr/bin/node"));
    assert.equal(await within(root, "/usr/etc/passwd"), join(root, "etc/passwd"));
    assert.equal(await within(root, "/usr/up/passwd"), join(root, "etc/passwd"));
    assert.equal(await within(root, "/bin", true), join(root, "bin"));
    await assert.rejects(within(root, "/circle/a"));
  });
});
