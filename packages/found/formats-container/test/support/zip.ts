// ZIP archives written in memory for the tests, compressed and checksummed by node:zlib, independent of the package
// under test. `buildZip` lets a fixture make the central directory, a local header or the end record say something the
// bytes do not; `makeZip` writes conforming archives in APPNOTE 6.3's form, and hostile ones that state exactly the
// fields a test overrides. Deterministic: no clock, no randomness.
import { deflateRawSync, crc32 as zcrc32 } from "node:zlib";

export const enc = (s: string | Uint8Array): Uint8Array => (typeof s === "string" ? new TextEncoder().encode(s) : s);

class Out {
  parts: Uint8Array[] = [];
  length = 0;
  bytes(b: Uint8Array): this {
    this.parts.push(b);
    this.length += b.length;
    return this;
  }
  u8(v: number): this {
    return this.bytes(Uint8Array.of(v));
  }
  u16(v: number): this {
    const b = new Uint8Array(2);
    new DataView(b.buffer).setUint16(0, v, true);
    return this.bytes(b);
  }
  u32(v: number): this {
    const b = new Uint8Array(4);
    new DataView(b.buffer).setUint32(0, v >>> 0, true);
    return this.bytes(b);
  }
  // A checked little-endian integer of `width` bytes, up to 2^53 - 1 for eight.
  u(width: number, v: number, field: string): this {
    const max = width === 8 ? Number.MAX_SAFE_INTEGER : 2 ** (width * 8) - 1;
    if (!Number.isInteger(v) || v < 0 || v > max)
      throw new Error(`makeZip: ${field} must be an integer from 0 to ${max}, got ${v}`);
    const b = new Uint8Array(width);
    for (let i = 0, x = v; i < width; i++, x = Math.floor(x / 256)) b[i] = x % 256;
    return this.bytes(b);
  }
  done(): Uint8Array {
    const out = new Uint8Array(this.length);
    let at = 0;
    for (const p of this.parts) {
      out.set(p, at);
      at += p.length;
    }
    return out;
  }
}

export { Out };

export function concat(list: readonly Uint8Array[]): Uint8Array {
  const out = new Out();
  for (const b of list) out.bytes(b);
  return out.done();
}

// ---- buildZip: every field the reader reads can be overridden ----

export type BuildMember = {
  name?: string;
  data?: string | Uint8Array;
  method?: number;
  flags?: number;
  nameBytes?: Uint8Array;
  compressed?: Uint8Array;
  local?: Record<string, number>;
  cd?: Record<string, number>;
};
export type BuildOptions = {
  cdOrder?: number[];
  eocd?: Record<string, number>;
  comment?: string;
  commentLen?: number;
  afterCd?: Uint8Array;
  gapBeforeCd?: Uint8Array;
};

export function buildZip(members: readonly BuildMember[], o: BuildOptions = {}): Uint8Array {
  const out = new Out();
  const recs = members.map((m) => {
    const data = enc(m.data ?? "");
    const method = m.method ?? 8;
    const comp = m.compressed ?? (method === 8 ? new Uint8Array(deflateRawSync(data)) : data);
    const nameBytes = m.nameBytes ?? enc(m.name ?? "");
    const r = {
      nameBytes,
      method,
      flags: m.flags ?? 0,
      crc: zcrc32(data) >>> 0,
      csize: comp.length,
      usize: data.length,
      offset: out.length,
    };
    const l = { ...r, sig: 0x04034b50, ...(m.local ?? {}) };
    out.u32(l.sig).u16(20).u16(l.flags).u16(l.method).u16(0).u16(0);
    out.u32(l.crc).u32(l.csize).u32(l.usize);
    out.u16(nameBytes.length).u16(0).bytes(nameBytes).bytes(comp);
    return { ...r, sig: 0x02014b50, lhOffset: r.offset, ...(m.cd ?? {}) };
  });
  if (o.gapBeforeCd) out.bytes(o.gapBeforeCd);
  const cdOffset = out.length;
  for (const i of o.cdOrder ?? recs.map((_, i) => i)) {
    const c = recs[i]!;
    out.u32(c.sig).u16(20).u16(20).u16(c.flags).u16(c.method).u16(0).u16(0);
    out.u32(c.crc).u32(c.csize).u32(c.usize);
    out.u16(c.nameBytes.length).u16(0).u16(0).u16(0).u16(0).u32(0);
    out.u32(c.lhOffset).bytes(c.nameBytes);
  }
  const cdSize = out.length - cdOffset;
  if (o.afterCd) out.bytes(o.afterCd);
  const n = (o.cdOrder ?? recs).length;
  const e = { diskEntries: n, totalEntries: n, cdSize, cdOffset, ...(o.eocd ?? {}) };
  const comment = enc(o.comment ?? "");
  out.u32(0x06054b50).u16(0).u16(0);
  out.u16(e.diskEntries).u16(e.totalEntries).u32(e.cdSize).u32(e.cdOffset);
  out.u16(o.commentLen ?? comment.length).bytes(comment);
  return out.done();
}

export const TYPES: Readonly<Record<string, any>> = {
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml",
  odt: "application/vnd.oasis.opendocument.text",
  ods: "application/vnd.oasis.opendocument.spreadsheet",
  odp: "application/vnd.oasis.opendocument.presentation",
};
export const MAIN: Readonly<Record<string, any>> = {
  docx: "word/document.xml",
  xlsx: "xl/workbook.xml",
  pptx: "ppt/presentation.xml",
};

export const contentTypes = (overrides: Record<string, string> = {}, defaults: Record<string, string> = {}): string =>
  `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
  Object.entries(defaults)
    .map(([e, t]) => `<Default Extension="${e}" ContentType="${t}"/>`)
    .join("") +
  Object.entries(overrides)
    .map(([p, t]) => `<Override PartName="${p}" ContentType="${t}"/>`)
    .join("") +
  `</Types>`;

/** A minimal OPC package of the flavour, plus any extra members. */
export function opc(flavour: string, extra: BuildMember[] = []): BuildMember[] {
  return [
    {
      name: "[Content_Types].xml",
      data: contentTypes(
        { [`/${MAIN[flavour]}`]: TYPES[flavour] },
        { rels: "application/vnd.openxmlformats-package.relationships+xml", xml: "application/xml" },
      ),
    },
    {
      name: "_rels/.rels",
      data: `<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="${MAIN[flavour]}"/></Relationships>`,
    },
    { name: MAIN[flavour], data: `<main flavour="${flavour}"/>` },
    ...extra,
  ];
}

/** A conforming OpenDocument package: `mimetype` first and stored, then the manifest and content.xml. */
export function odf(
  flavour: string,
  {
    mimetype = TYPES[flavour] as string,
    manifest = true,
    content = true,
    extra = [] as BuildMember[],
  }: { mimetype?: string; manifest?: boolean; content?: boolean; extra?: BuildMember[] } = {},
): BuildMember[] {
  return [
    { name: "mimetype", data: mimetype, method: 0 },
    ...(manifest
      ? [
          {
            name: "META-INF/manifest.xml",
            data: `<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"/>`,
          },
        ]
      : []),
    ...(content
      ? [
          {
            name: "content.xml",
            data: `<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"/>`,
          },
        ]
      : []),
    ...extra,
  ];
}

/** A deterministic PRNG (mulberry32), so the adversarial cases are reproducible. */
export function prng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- makeZip: conforming archives, and hostile ones that state what a test asks ----

const sig = {
  local: 0x04034b50,
  central: 0x02014b50,
  descriptor: 0x08074b50,
  eocd: 0x06054b50,
  zip64Eocd: 0x06064b50,
  zip64Locator: 0x07064b50,
};
const max16 = 0xffff;
const max32 = 0xffffffff;
// The one MS-DOS time an entry carries when it names none: 1980-01-01 00:00:00.
const dosDateDefault = (0 << 9) | (1 << 5) | 1;
const encryption: Record<string, number> = { traditional: 0x0001, strong: 0x0041, aes: 0x0001, directory: 0x2000 };

const isAscii = (s: string): boolean => /^[\x00-\x7f]*$/.test(s);

function bytesOf(v: unknown, field: string): Uint8Array {
  if (typeof v === "string") return enc(v);
  if (v instanceof Uint8Array) return v;
  throw new Error(`makeZip: ${field} must be a string or a Uint8Array`);
}

function extraField(id: number, write: (o: Out) => void): Uint8Array {
  const body = new Out();
  write(body);
  return new Out().u(2, id, "extra id").u(2, body.length, "extra size").bytes(body.done()).done();
}

const localFields = ["name", "method", "flags", "crc32", "compressedSize", "uncompressedSize"];
const fields: Record<string, string[]> = {
  local: localFields,
  central: [...localFields, "localOffset"],
  descriptor: ["crc32", "compressedSize", "uncompressedSize", "signature"],
  eocd: ["entries", "diskEntries", "cdSize", "cdOffset"],
  zip64Record: ["entries", "diskEntries", "cdSize", "cdOffset"],
};

function checkOverride(kind: string, value: unknown, where: string): Record<string, any> {
  if (value === undefined) return {};
  if (value === null || typeof value !== "object") throw new Error(`makeZip: ${where} must be an object`);
  for (const k of Object.keys(value)) {
    if (!fields[kind]!.includes(k)) throw new Error(`makeZip: ${where}.${k} is not a field makeZip can override`);
  }
  return value as Record<string, any>;
}

export type ZipEntry = {
  name: string | Uint8Array;
  data?: string | Uint8Array;
  method?: number;
  utf8?: boolean;
  local?: Record<string, unknown>;
  central?: Record<string, unknown>;
  dataDescriptor?: boolean;
  descriptor?: Record<string, unknown>;
  zip64?: boolean;
  encrypted?: "traditional" | "strong" | "aes" | "directory";
  sameDataAs?: number;
  dosDate?: number;
  dosTime?: number;
};
export type ZipOptions = {
  zip64?: boolean;
  zip64Record?: Record<string, number>;
  eocd?: Record<string, number>;
  comment?: string | Uint8Array;
  secondEocd?: boolean;
};

// Each entry is first resolved to the fields its records will state (true values, then its overrides), and only then
// laid out, so an override changes the field it names and nothing else.
function resolve(e: ZipEntry, i: number, resolved: any[]): any {
  const at = `entries[${i}]`;
  if (e === null || typeof e !== "object") throw new Error(`makeZip: ${at} must be an object`);
  if (e.name === undefined) throw new Error(`makeZip: ${at}.name is missing`);
  const name = bytesOf(e.name, `${at}.name`);
  const utf8Name = e.utf8 ?? (typeof e.name === "string" && !isAscii(e.name));
  if (e.sameDataAs !== undefined) {
    const j = e.sameDataAs;
    if (!Number.isInteger(j) || j < 0 || j >= i)
      throw new Error(`makeZip: ${at}.sameDataAs must name an earlier entry, got ${j}`);
    // This record points at entry j's local header and data, so it states what that record states, under its own name.
    const target = resolved[j];
    const own = checkOverride("central", e.central, `${at}.central`);
    const central: any = { ...target.trueCentral, name };
    central.flags = utf8Name ? central.flags | 0x0800 : central.flags & ~0x0800;
    Object.assign(central, own);
    central.name = bytesOf(central.name, `${at}.central.name`);
    return {
      overlay: true,
      target: j,
      central,
      centralOverride: own,
      zip64: target.zip64,
      versionNeeded: target.versionNeeded,
    };
  }
  if (e.data === undefined) throw new Error(`makeZip: ${at}.data is missing`);
  const data = bytesOf(e.data, `${at}.data`);
  const method = e.method ?? 8;
  if (!Number.isInteger(method) || method < 0 || method > max16)
    throw new Error(`makeZip: ${at}.method must be an integer from 0 to ${max16}`);
  // Deflate is the only method written; any other is written as declared over the data as given, as is the data of an
  // entry marked encrypted, which is never actually encrypted.
  const payload = method === 8 && !e.encrypted ? new Uint8Array(deflateRawSync(data)) : data;
  let flags = 0;
  if (utf8Name) flags |= 0x0800;
  if (e.dataDescriptor) flags |= 0x0008;
  if (e.encrypted) flags |= encryption[e.encrypted]!;
  const zip64 = !!e.zip64;
  const aes = e.encrypted === "aes";
  const aesExtra = aes
    ? extraField(0x9901, (o) => {
        o.u(2, 2, "AE version").bytes(enc("AE")).bytes(Uint8Array.of(3)).u(2, method, `${at}.method`);
      })
    : null;
  const versionNeeded = aes ? 51 : zip64 ? 45 : 20;
  const trueFields = {
    name,
    method: aes ? 99 : method,
    flags,
    crc32: zcrc32(data) >>> 0,
    compressedSize: payload.length,
    uncompressedSize: data.length,
  };
  const localOverride = checkOverride("local", e.local, `${at}.local`);
  const centralOverride = checkOverride("central", e.central, `${at}.central`);
  const local: any = { ...trueFields };
  if (e.dataDescriptor) Object.assign(local, { crc32: 0, compressedSize: 0, uncompressedSize: 0 });
  Object.assign(local, localOverride);
  local.name = bytesOf(local.name, `${at}.local.name`);
  const central: any = { ...trueFields, ...centralOverride };
  central.name = bytesOf(central.name, `${at}.central.name`);
  let descriptor = null;
  if (e.dataDescriptor) {
    descriptor = {
      crc32: trueFields.crc32,
      compressedSize: payload.length,
      uncompressedSize: data.length,
      signature: true,
      ...checkOverride("descriptor", e.descriptor, `${at}.descriptor`),
    };
  } else if (e.descriptor !== undefined) {
    throw new Error(`makeZip: ${at}.descriptor needs ${at}.dataDescriptor`);
  }
  return {
    overlay: false,
    payload,
    local,
    localOverride,
    central,
    centralOverride,
    trueCentral: trueFields,
    descriptor,
    zip64,
    aesExtra,
    versionNeeded,
    dosDate: e.dosDate ?? dosDateDefault,
    dosTime: e.dosTime ?? 0,
  };
}

export function makeZip(entries: readonly ZipEntry[], options: ZipOptions = {}): Uint8Array {
  if (!Array.isArray(entries)) throw new Error("makeZip: entries must be an array");
  const resolved: any[] = [];
  entries.forEach((e, i) => {
    resolved.push(resolve(e, i, resolved));
  });
  const eocdOverride = checkOverride("eocd", options.eocd, "options.eocd");
  const zip64RecordOverride = checkOverride("zip64Record", options.zip64Record, "options.zip64Record");
  if (options.zip64Record !== undefined && !options.zip64)
    throw new Error("makeZip: options.zip64Record needs options.zip64");

  const out = new Out();
  const offsets: number[] = [];
  resolved.forEach((r, i) => {
    const at = `entries[${i}]`;
    if (r.overlay) {
      offsets.push(offsets[r.target]!);
      return;
    }
    offsets.push(out.length);
    const l = r.local;
    const ext: Uint8Array[] = [];
    if (r.zip64)
      ext.push(
        extraField(0x0001, (o) => {
          o.u(8, r.descriptor ? 0 : r.trueCentral.uncompressedSize, "zip64 size");
          o.u(8, r.descriptor ? 0 : r.trueCentral.compressedSize, "zip64 size");
        }),
      );
    if (r.aesExtra) ext.push(r.aesExtra);
    const extraBytes = concat(ext);
    out.u32(sig.local);
    out.u(2, r.versionNeeded, `${at} version`);
    out.u(2, l.flags, `${at}.local.flags`);
    out.u(2, l.method, `${at}.local.method`);
    out.u(2, r.dosTime, `${at}.dosTime`);
    out.u(2, r.dosDate, `${at}.dosDate`);
    out.u(4, l.crc32, `${at}.local.crc32`);
    // ZIP64: the sizes go to the extra field and the header says 0xffffffff, unless an override names what it states.
    const sentinel = (field: string): number => (r.zip64 && r.localOverride[field] === undefined ? max32 : l[field]);
    out.u(4, sentinel("compressedSize"), `${at}.local.compressedSize`);
    out.u(4, sentinel("uncompressedSize"), `${at}.local.uncompressedSize`);
    out.u(2, l.name.length, `${at}.local.name length`);
    out.u(2, extraBytes.length, `${at} local extra length`);
    out.bytes(l.name).bytes(extraBytes);
    out.bytes(r.payload);
    if (r.descriptor) {
      const d = r.descriptor;
      if (d.signature !== false)
        out.u(4, d.signature === true ? sig.descriptor : d.signature, `${at}.descriptor.signature`);
      out.u(4, d.crc32, `${at}.descriptor.crc32`);
      const width = r.zip64 ? 8 : 4;
      out.u(width, d.compressedSize, `${at}.descriptor.compressedSize`);
      out.u(width, d.uncompressedSize, `${at}.descriptor.uncompressedSize`);
    }
  });

  const cdOffset = out.length;
  resolved.forEach((r, i) => {
    const at = `entries[${i}]`;
    const c = r.central;
    const own = r.centralOverride;
    const localOffset = own.localOffset ?? offsets[i];
    let extraBytes: Uint8Array;
    if (r.overlay) extraBytes = resolved[r.target].extraCentral;
    else {
      const ext: Uint8Array[] = [];
      if (r.zip64)
        ext.push(
          extraField(0x0001, (o) => {
            o.u(8, r.trueCentral.uncompressedSize, "zip64 size");
            o.u(8, r.trueCentral.compressedSize, "zip64 size");
            o.u(8, offsets[i]!, "zip64 offset");
          }),
        );
      if (r.aesExtra) ext.push(r.aesExtra);
      extraBytes = concat(ext);
      r.extraCentral = extraBytes;
    }
    const t = r.overlay ? resolved[r.target] : r;
    const sentinel = (field: string, v: number): number => (r.zip64 && own[field] === undefined ? max32 : v);
    out.u32(sig.central);
    out.u(2, r.versionNeeded, `${at} version made by`);
    out.u(2, r.versionNeeded, `${at} version`);
    out.u(2, c.flags, `${at}.central.flags`);
    out.u(2, c.method, `${at}.central.method`);
    out.u(2, t.dosTime, `${at}.dosTime`);
    out.u(2, t.dosDate, `${at}.dosDate`);
    out.u(4, c.crc32, `${at}.central.crc32`);
    out.u(4, sentinel("compressedSize", c.compressedSize), `${at}.central.compressedSize`);
    out.u(4, sentinel("uncompressedSize", c.uncompressedSize), `${at}.central.uncompressedSize`);
    out.u(2, c.name.length, `${at}.central.name length`);
    out.u(2, extraBytes.length, `${at} central extra length`);
    out.u16(0).u16(0).u16(0).u32(0);
    out.u(4, sentinel("localOffset", localOffset), `${at}.central.localOffset`);
    out.bytes(c.name).bytes(extraBytes);
  });
  const cdSize = out.length - cdOffset;
  const n = resolved.length;

  if (options.zip64) {
    const recordOffset = out.length;
    const z = { entries: n, diskEntries: n, cdSize, cdOffset, ...zip64RecordOverride };
    out.u32(sig.zip64Eocd).u(8, 44, "zip64 record size").u16(45).u16(45).u32(0).u32(0);
    out.u(8, z.diskEntries, "options.zip64Record.diskEntries");
    out.u(8, z.entries, "options.zip64Record.entries");
    out.u(8, z.cdSize, "options.zip64Record.cdSize");
    out.u(8, z.cdOffset, "options.zip64Record.cdOffset");
    out.u32(sig.zip64Locator).u32(0).u(8, recordOffset, "locator offset").u32(1);
  }
  const end = options.zip64
    ? { entries: max16, diskEntries: max16, cdSize: max32, cdOffset: max32, ...eocdOverride }
    : { entries: n, diskEntries: n, cdSize, cdOffset, ...eocdOverride };
  const writeEnd = (o: Out, commentLength: number): void => {
    o.u32(sig.eocd).u16(0).u16(0);
    o.u(2, end.diskEntries, "options.eocd.diskEntries");
    o.u(2, end.entries, "options.eocd.entries");
    o.u(4, end.cdSize, "options.eocd.cdSize");
    o.u(4, end.cdOffset, "options.eocd.cdOffset");
    o.u(2, commentLength, "options.comment length");
  };
  let comment = options.comment === undefined ? new Uint8Array(0) : bytesOf(options.comment, "options.comment");
  if (options.secondEocd) {
    // A second candidate inside the comment, well formed and ending exactly at the archive's end.
    const inner = new Out();
    writeEnd(inner, 0);
    comment = concat([comment, inner.done()]);
  }
  writeEnd(out, comment.length);
  out.bytes(comment);
  return out.done();
}

/** A ZIP bomb: one deflated kernel of zero bytes and `entries` directory entries all pointing at it. */
export function zipBomb({ kernel, entries }: { kernel: number; entries: number }): Uint8Array {
  const list: ZipEntry[] = [{ name: "0.bin", data: new Uint8Array(kernel) }];
  for (let i = 1; i < entries; i++) list.push({ name: `${i}.bin`, sameDataAs: 0 });
  return makeZip(list);
}

/** Archives nested `depth` levels deep, `fanout` entries at each level, the deepest holding copies of `leaf`. */
export function nestedZip({
  depth,
  fanout,
  leaf,
  method = 8,
}: {
  depth: number;
  fanout: number;
  leaf: string | Uint8Array;
  method?: number;
}): Uint8Array {
  let level = makeZip(Array.from({ length: fanout }, (_, i) => ({ name: `leaf-${i}.bin`, data: leaf, method })));
  for (let d = 2; d <= depth; d++) {
    const inner = level;
    level = makeZip(Array.from({ length: fanout }, (_, i) => ({ name: `level-${d - 1}-${i}.zip`, data: inner })));
  }
  return level;
}
