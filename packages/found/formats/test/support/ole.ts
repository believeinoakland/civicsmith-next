// Writes compound files (MS-CFB), for the tests: a tree of storages and streams, in sectors of 512 or 4,096 bytes, with
// where each table lies, so that a test can break one. Deterministic.

export type Tree = { readonly [name: string]: Uint8Array | Tree };

const END = 0xfffffffe;
const FREE = 0xffffffff;
const FAT = 0xfffffffd;
const DIFAT = 0xfffffffc;

type Node = { name: string; type: 1 | 2 | 5; data: Uint8Array; children: number[]; start: number };

export type OleFile = {
  readonly bytes: Uint8Array;
  /** The offset of the allocation table's entry for a sector. */
  fatAt(sector: number): number;
  /** The offset of the directory's entry of this name. */
  entryAt(name: string): number;
  /** The first sector of the stream of this name. */
  startOf(name: string): number;
};

/** Writes `tree`. `apart` puts a free sector after each of a stream's, so that no chain is a run. */
export function ole(tree: Tree, { unit = 512, apart = false }: { unit?: 512 | 4096; apart?: boolean } = {}): OleFile {
  const nodes: Node[] = [{ name: "Root Entry", type: 5, data: new Uint8Array(0), children: [], start: END }];
  const add = (of: Tree, parent: Node): void => {
    for (const [name, held] of Object.entries(of)) {
      const stream = held instanceof Uint8Array;
      const node: Node = {
        name,
        type: stream ? 2 : 1,
        data: stream ? held : new Uint8Array(0),
        children: [],
        start: stream ? END : 0,
      };
      parent.children.push(nodes.push(node) - 1);
      if (!stream) add(held as Tree, node);
    }
  };
  add(tree, nodes[0] as Node);

  const sectors: Uint8Array[] = [];
  const fat: number[] = [];
  const put = (data: Uint8Array): number => {
    const n = Math.ceil(data.length / unit);
    const start = n === 0 ? END : sectors.length;
    for (let k = 0; k < n; k++) {
      const sector = new Uint8Array(unit);
      sector.set(data.subarray(k * unit, (k + 1) * unit));
      sectors.push(sector);
      fat.push(k === n - 1 ? END : sectors.length + (apart ? 1 : 0));
      if (apart) {
        sectors.push(new Uint8Array(unit));
        fat.push(FREE);
      }
    }
    return start;
  };
  const words = (all: readonly number[]): Uint8Array => {
    const b = new Uint8Array(all.length * 4);
    all.forEach((x, i) => new DataView(b.buffer).setUint32(4 * i, x, true));
    return b;
  };

  const mini: number[] = [];
  const minis: Uint8Array[] = [];
  for (const node of nodes) {
    if (node.data.length === 0) continue;
    if (node.data.length >= 4096) {
      node.start = put(node.data);
      continue;
    }
    node.start = mini.length;
    const n = Math.ceil(node.data.length / 64);
    for (let k = 0; k < n; k++) mini.push(k === n - 1 ? END : mini.length + 1);
    const padded = new Uint8Array(n * 64);
    padded.set(node.data);
    minis.push(padded);
  }
  const root = nodes[0] as Node;
  root.data = new Uint8Array(minis.reduce((n, b) => n + b.length, 0));
  let at = 0;
  for (const b of minis) {
    root.data.set(b, at);
    at += b.length;
  }
  root.start = put(root.data);
  const miniFat = put(words(mini));

  const directory = new Uint8Array(Math.ceil((nodes.length * 128) / unit) * unit);
  const v = new DataView(directory.buffer);
  for (let i = 0; i * 128 < directory.length; i++) {
    const node = nodes[i];
    const base = i * 128;
    for (const link of [0x44, 0x48, 0x4c]) v.setUint32(base + link, FREE, true);
    if (node === undefined) continue;
    for (let c = 0; c < node.name.length; c++) v.setUint16(base + 2 * c, node.name.charCodeAt(c), true);
    v.setUint16(base + 0x40, (node.name.length + 1) * 2, true);
    v.setUint8(base + 0x42, node.type);
    v.setUint8(base + 0x43, 1);
    node.children.forEach((child, k) => {
      const next = node.children[k + 1];
      if (next !== undefined) v.setUint32(child * 128 + 0x48, next, true);
    });
    v.setUint32(base + 0x74, node.start, true);
    v.setUint32(base + 0x78, node.data.length, true);
  }
  nodes.forEach((node, i) => {
    for (const [k, child] of node.children.entries()) {
      if (k === 0) v.setUint32(i * 128 + 0x4c, child, true);
      v.setUint32(child * 128 + 0x48, node.children[k + 1] ?? FREE, true);
    }
  });
  const directoryAt = put(directory);

  // The table describes its own sectors, and those that list its sectors past the header's 109.
  const per = unit / 4;
  let tables = 1;
  let lists = 0;
  while (tables * per < sectors.length + tables + lists) {
    tables++;
    lists = Math.ceil(Math.max(0, tables - 109) / (per - 1));
  }
  const firstTable = sectors.length;
  const firstList = firstTable + tables;
  for (let i = 0; i < tables; i++) fat.push(FAT);
  for (let i = 0; i < lists; i++) fat.push(DIFAT);
  const table = new Array<number>(tables * per).fill(FREE);
  fat.forEach((x, i) => {
    table[i] = x;
  });
  const tableBytes = words(table);
  for (let i = 0; i < tables; i++) sectors.push(tableBytes.slice(i * unit, (i + 1) * unit));
  for (let i = 0; i < lists; i++) {
    const listed = Array.from({ length: per - 1 }, (_, k) => {
      const n = 109 + i * (per - 1) + k;
      return n < tables ? firstTable + n : FREE;
    });
    sectors.push(words([...listed, i === lists - 1 ? END : firstList + i + 1]));
  }

  const bytes = new Uint8Array(unit * (sectors.length + 1));
  const h = new DataView(bytes.buffer);
  bytes.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
  h.setUint16(0x18, 0x3e, true);
  h.setUint16(0x1a, unit === 512 ? 3 : 4, true);
  h.setUint16(0x1c, 0xfffe, true);
  h.setUint16(0x1e, unit === 512 ? 9 : 12, true);
  h.setUint16(0x20, 6, true);
  h.setUint32(0x2c, tables, true);
  h.setUint32(0x30, directoryAt, true);
  h.setUint32(0x38, 4096, true);
  h.setUint32(0x3c, miniFat, true);
  h.setUint32(0x40, Math.ceil((mini.length * 4) / unit), true);
  h.setUint32(0x44, lists === 0 ? END : firstList, true);
  h.setUint32(0x48, lists, true);
  for (let i = 0; i < 109; i++) h.setUint32(0x4c + 4 * i, i < tables ? firstTable + i : FREE, true);
  sectors.forEach((s, i) => {
    bytes.set(s, (i + 1) * unit);
  });

  const indexOf = (name: string): number => nodes.findIndex((n) => n.name === name);
  return {
    bytes,
    fatAt: (sector) => (firstTable + Math.floor(sector / per) + 1) * unit + (sector % per) * 4,
    entryAt: (name) => (directoryAt + 1) * unit + indexOf(name) * 128,
    startOf: (name) => nodes[indexOf(name)]?.start ?? END,
  };
}

/** The bytes with a 32-bit number written at an offset. */
export function patched(bytes: Uint8Array, ...at: readonly (readonly [offset: number, value: number])[]): Uint8Array {
  const out = bytes.slice();
  for (const [offset, value] of at) new DataView(out.buffer).setUint32(offset, value, true);
  return out;
}
