// An office file's macros live in one member, an MS-CFB compound file whose `VBA` storage holds a `dir` stream (the
// project's records, MS-OVBA 2.3.4.2) and one stream per module, each module's source compressed (MS-OVBA 2.4.1) from
// the offset `dir` records. The names are read out and two tables are matched against each module's source, as
// olevba does. The compiled p-code beside the source is not read, so a project whose source was replaced while its
// p-code was kept reads as its source says.

import type { Container, MemberUnread, PartName, Source, VbaCode, VbaModule, VbaProject } from "../contract.ts";
import { u16, u32 } from "./bytes.ts";
import { type Decoder, decoder } from "./platform.ts";
import { keyOf, memberInline, normalizePartName, readPart } from "./zip.ts";

// olevba's (oletools 0.60.2) plain-string auto-run and suspicious tables in their own order, its regular expressions
// left out, then four names it spells differently.
export const vbaAutorunNames: readonly string[] = Object.freeze([
  "AutoExec",
  "AutoOpen",
  "DocumentOpen",
  "AutoExit",
  "AutoClose",
  "Document_Close",
  "DocumentBeforeClose",
  "DocumentChange",
  "AutoNew",
  "Document_New",
  "NewDocument",
  "Document_Open",
  "Document_BeforeClose",
  "Auto_Open",
  "Workbook_Open",
  "Workbook_Activate",
  "Auto_Close",
  "Workbook_Close",
  "Workbook_BeforeClose",
  "Worksheet_Calculate",
]);
export const vbaSuspiciousKeywords: readonly string[] = Object.freeze([
  "Environ",
  "Win32_Environment",
  "Environment",
  "ExpandEnvironmentStrings",
  "HKCU\\Environment",
  "HKEY_CURRENT_USER\\Environment",
  "Open",
  "Write",
  "Put",
  "Output",
  "Print #",
  "Binary",
  "FileCopy",
  "CopyFile",
  "CopyHere",
  "CopyFolder",
  "MoveHere",
  "MoveFile",
  "MoveFolder",
  "Kill",
  "CreateTextFile",
  "ADODB.Stream",
  "WriteText",
  "SaveToFile",
  "Shell",
  "vbNormal",
  "vbNormalFocus",
  "vbHide",
  "vbMinimizedFocus",
  "vbMaximizedFocus",
  "vbNormalNoFocus",
  "vbMinimizedNoFocus",
  "WScript.Shell",
  "Run",
  "ShellExecute",
  "ShellExecuteA",
  "shell32",
  "InvokeVerb",
  "InvokeVerbEx",
  "DoIt",
  "ControlPanelItem",
  "Create",
  "MacScript",
  "AppleScript",
  "PowerShell",
  "noexit",
  "ExecutionPolicy",
  "noprofile",
  "command",
  "EncodedCommand",
  "invoke-command",
  "scriptblock",
  "Invoke-Expression",
  "AuthorizationManager",
  "Start-Process",
  "CALL",
  "Application.Visible",
  "ShowWindow",
  "SW_HIDE",
  "MkDir",
  "ActiveWorkbook.SaveAs",
  "Application.AltStartupPath",
  "CreateObject",
  "GetObject",
  "New-Object",
  "Shell.Application",
  "ExecuteExcel4Macro",
  "Windows",
  "FindWindow",
  "Lib",
  "libc.dylib",
  "dylib",
  "CreateThread",
  "CreateUserThread",
  "VirtualAlloc",
  "VirtualAllocEx",
  "RtlMoveMemory",
  "WriteProcessMemory",
  "SetContextThread",
  "QueueApcThread",
  "WriteVirtualMemory",
  "VirtualProtect",
  "SetTimer",
  "URLDownloadToFileA",
  "Msxml2.XMLHTTP",
  "Microsoft.XMLHTTP",
  "MSXML2.ServerXMLHTTP",
  "User-Agent",
  "Net.WebClient",
  "DownloadFile",
  "DownloadString",
  "SendKeys",
  "AppActivate",
  "CallByName",
  "Chr",
  "ChrB",
  "ChrW",
  "StrReverse",
  "Xor",
  "RegOpenKeyExA",
  "RegOpenKeyEx",
  "RegCloseKey",
  "RegQueryValueExA",
  "RegQueryValueEx",
  "RegRead",
  "SYSTEM\\ControlSet001\\Services\\Disk\\Enum",
  "VIRTUAL",
  "VMWARE",
  "VBOX",
  "GetVolumeInformationA",
  "GetVolumeInformation",
  "1824245000",
  "HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\ProductId",
  "76487-337-8429955-22614",
  "andy",
  "C:\\exec\\exec.exe",
  "popupkiller",
  "SbieDll.dll",
  "SandboxieControlWndClass",
  "C:\\file.exe",
  "currentuser",
  "Schmidti",
  "Afx:400000:0",
  "AccessVBOM",
  "VBAWarnings",
  "ProtectedView",
  "DisableAttachementsInPV",
  "DisableInternetFilesInPV",
  "DisableUnsafeLocationsInPV",
  "blockcontentexecutionfrominternet",
  "VBProject",
  "VBComponents",
  "CodeModule",
  "AddFromString",
  "FORMULA.FILL",
  "XMLHTTP",
  "WinHttpRequest",
  "URLDownloadToFile",
  "RegWrite",
]);

// Python's `\b` on either side of a name, written out: a boundary is a change between a word character (a letter, a
// digit or `_`) and anything else, so each side's condition depends on whether the name starts or ends with one.
const wordClass = "[\\p{L}\\p{N}_]";
const wordChar = /^[\p{L}\p{N}_]$/u;

function nameMatcher(name: string): RegExp {
  const esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const before = wordChar.test(name[0] ?? "") ? `(?<!${wordClass})` : `(?<=${wordClass})`;
  const after = wordChar.test(name[name.length - 1] ?? "") ? `(?!${wordClass})` : `(?=${wordClass})`;
  return new RegExp(before + esc + after, "iu");
}

type Matchers = readonly (readonly [string, RegExp])[];
const matchersOf = (table: readonly string[]): Matchers => table.map((n) => [n, nameMatcher(n)] as const);
const found = (matchers: Matchers, source: string): string[] =>
  matchers.filter(([, re]) => re.test(source)).map(([n]) => n);

// An MS-OVBA CompressedContainer from `start` to the end of `buf`, or null when it is not one. Every copy token is
// checked against the chunk it copies within, every chunk against 4,096 bytes, and the output against the member cap.
function decompressOvba(buf: Uint8Array | undefined, start: number): Uint8Array | null {
  if (!buf || !(start < buf.length) || buf[start] !== 0x01) return null;
  let out = new Uint8Array(4096);
  let n = 0;
  const grow = (need: number): boolean => {
    if (n + need <= out.length) return true;
    if (n + need > memberInline) return false;
    const next = new Uint8Array(Math.min(memberInline, Math.max(out.length * 2, n + need)));
    next.set(out.subarray(0, n));
    out = next;
    return true;
  };
  let p = start + 1;
  while (p < buf.length) {
    if (p + 2 > buf.length) return null;
    const header = u16(buf, p);
    if (((header >>> 12) & 7) !== 3) return null;
    const chunkEnd = Math.min(p + (header & 0x0fff) + 3, buf.length);
    const chunkStart = n;
    let q = p + 2;
    if ((header & 0x8000) === 0) {
      if (q + 4096 > buf.length || !grow(4096)) return null;
      out.set(buf.subarray(q, q + 4096), n);
      n += 4096;
      p = q + 4096;
      continue;
    }
    while (q < chunkEnd) {
      const flags = buf[q++]!;
      for (let bit = 0; bit < 8 && q < chunkEnd; bit++) {
        if (((flags >>> bit) & 1) === 0) {
          if (!grow(1)) return null;
          out[n++] = buf[q++]!;
          continue;
        }
        if (q + 2 > chunkEnd) return null;
        const token = u16(buf, q);
        q += 2;
        const difference = n - chunkStart;
        let bitCount = 4;
        while (1 << bitCount < difference) bitCount++;
        const lengthMask = 0xffff >>> bitCount;
        const length = (token & lengthMask) + 3;
        const offset = (token >>> (16 - bitCount)) + 1;
        if (offset > difference || difference + length > 4096 || !grow(length)) return null;
        for (let k = 0; k < length; k++, n++) out[n] = out[n - offset]!;
      }
    }
    if (n - chunkStart > 4096) return null;
    p = chunkEnd;
  }
  return out.slice(0, n);
}

type CfbEntry = {
  readonly name: string;
  readonly type: number;
  readonly left: number;
  readonly right: number;
  readonly child: number;
  readonly start: number;
  readonly size: number;
};
type Cfb = {
  readonly root: CfbEntry;
  readonly children: (parent: CfbEntry) => CfbEntry[] | null;
  readonly data: ReadonlyMap<CfbEntry, Uint8Array>;
};

const cfbMagic = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
const endOfChain = 0xfffffffe;
const noStream = 0xffffffff;

// A compound file's directory and each stream's bytes, or null when it is not one: a bad header, or a FAT, DIFAT,
// mini FAT or stream chain that leaves the file, loops or ends early. Every chain is walked here, so a stream read
// never fails later.
function readCfb(b: Uint8Array): Cfb | null {
  if (b.length < 512 || cfbMagic.some((x, i) => b[i] !== x) || u16(b, 0x1c) !== 0xfffe) return null;
  const major = u16(b, 0x1a);
  const shift = u16(b, 0x1e);
  if (!((major === 3 && shift === 9) || (major === 4 && shift === 12)) || u16(b, 0x20) !== 6) return null;
  const ss = 1 << shift;
  if (b.length < ss) return null;
  const nSectors = Math.floor((b.length - ss) / ss);
  const sector = (n: number): Uint8Array => b.subarray(ss * (n + 1), ss * (n + 2));
  const ids = (s: Uint8Array): number[] => Array.from({ length: s.length / 4 }, (_, i) => u32(s, 4 * i));
  const nFat = u32(b, 0x2c);
  const cutoff = u32(b, 0x38);
  if (nFat > nSectors || cutoff !== 4096) return null;

  const fatSectors = ids(b.subarray(0x4c, 0x200)).slice(0, Math.min(nFat, 109));
  const seen = new Set<number>();
  for (let s = u32(b, 0x44), k = u32(b, 0x48); fatSectors.length < nFat; k--) {
    if (k <= 0 || s >= nSectors || seen.has(s)) return null;
    seen.add(s);
    const list = ids(sector(s));
    fatSectors.push(...list.slice(0, -1).slice(0, nFat - fatSectors.length));
    s = list[list.length - 1] ?? endOfChain;
  }
  if (fatSectors.some((s) => s >= nSectors)) return null;
  const fat = fatSectors.flatMap((s) => ids(sector(s)));

  const chain = (table: readonly number[], start: number, limit: number): number[] | null => {
    const out: number[] = [];
    const visited = new Set<number>();
    for (let s = start; s !== endOfChain; s = table[s] ?? endOfChain) {
      if (s >= limit || s >= table.length || visited.has(s)) return null;
      visited.add(s);
      out.push(s);
    }
    return out;
  };
  const gather = (
    list: readonly number[],
    read: (s: number) => Uint8Array,
    unit: number,
    size: number,
  ): Uint8Array | null => {
    if (list.length * unit < size) return null;
    const out = new Uint8Array(list.length * unit);
    list.forEach((s, i) => {
      out.set(read(s), i * unit);
    });
    return out.subarray(0, size);
  };

  const dirChain = chain(fat, u32(b, 0x30), nSectors);
  if (!dirChain || !dirChain.length) return null;
  const dirBytes = gather(dirChain, sector, ss, dirChain.length * ss);
  if (!dirBytes) return null;
  const entries: CfbEntry[] = [];
  const utf16 = decoder("utf-16le");
  for (let at = 0; at + 128 <= dirBytes.length; at += 128) {
    const e = dirBytes.subarray(at, at + 128);
    const nameLen = u16(e, 0x40);
    const name = nameLen >= 2 && nameLen <= 64 && nameLen % 2 === 0 ? utf16.decode(e.subarray(0, nameLen - 2)) : "";
    const high = u32(e, 0x7c);
    entries.push({
      name,
      type: e[0x42]!,
      left: u32(e, 0x44),
      right: u32(e, 0x48),
      child: u32(e, 0x4c),
      start: u32(e, 0x74),
      size: major === 3 ? u32(e, 0x78) : high >= 0x200000 ? Number.NaN : high * 0x100000000 + u32(e, 0x78),
    });
  }
  const root = entries[0];
  if (!root || root.type !== 5) return null;

  const miniChain = root.size > 0 ? chain(fat, root.start, nSectors) : [];
  const miniStream = miniChain && gather(miniChain, sector, ss, root.size);
  const miniFatChain = u32(b, 0x40) > 0 ? chain(fat, u32(b, 0x3c), nSectors) : [];
  if (!miniStream || !miniFatChain) return null;
  const miniFat = miniFatChain.flatMap((s) => ids(sector(s)));
  const nMini = Math.floor(miniStream.length / 64);
  const data = new Map<CfbEntry, Uint8Array>();
  for (const e of entries) {
    if (e.type !== 2) continue;
    if (!Number.isFinite(e.size)) return null;
    const bytes =
      e.size === 0
        ? new Uint8Array(0)
        : e.size < cutoff
          ? gather(chain(miniFat, e.start, nMini) ?? [], (s) => miniStream.subarray(64 * s, 64 * s + 64), 64, e.size)
          : gather(chain(fat, e.start, nSectors) ?? [], sector, ss, e.size);
    if (!bytes) return null;
    data.set(e, bytes);
  }

  // A storage's children: its child's red-black tree, walked by the siblings. A loop or a reference past the directory
  // is not a tree.
  const children = (parent: CfbEntry): CfbEntry[] | null => {
    const out: CfbEntry[] = [];
    const stack = [parent.child];
    const visited = new Set<number>();
    while (stack.length) {
      const i = stack.pop() as number;
      if (i === noStream) continue;
      const entry = entries[i];
      if (!entry || visited.has(i)) return null;
      visited.add(i);
      out.push(entry);
      stack.push(entry.left, entry.right);
    }
    return out;
  };
  return { root, children, data };
}

// A storage's child of one name and type, compared without regard to case as CFB names are; undefined when the
// storage's tree is not one.
function childNamed(cfb: Cfb, parent: CfbEntry, name: string, type: number): CfbEntry | null | undefined {
  const list = cfb.children(parent);
  if (!list) return undefined;
  return list.find((e) => e.type === type && e.name.toUpperCase() === name.toUpperCase()) ?? null;
}

// Text in the project's code page where the platform decodes it, else windows-1252: names and source are matched,
// never run.
function codePageDecoder(cp: number): Decoder {
  const label =
    cp === 65001
      ? "utf-8"
      : cp === 10000
        ? "macintosh"
        : cp === 932
          ? "shift_jis"
          : cp === 936
            ? "gbk"
            : cp === 949
              ? "euc-kr"
              : cp === 950
                ? "big5"
                : `windows-${cp}`;
  try {
    return decoder(label);
  } catch {
    return decoder("windows-1252");
  }
}

type DirModule = {
  nameRaw: Uint8Array;
  nameUnicode?: Uint8Array;
  streamRaw?: Uint8Array;
  streamUnicode?: Uint8Array;
  offset?: number;
};

// The `dir` stream's records (MS-OVBA 2.3.4.2): the project's name and code page, and each module's names and source
// offset. Every record is an id, a 32-bit size and that many bytes, except PROJECTVERSION (0x0009), whose size field is
// a fixed 4 followed by 6 bytes. Null when a record runs past the stream.
function parseVbaDir(d: Uint8Array) {
  let codePage = 1252;
  let projectRaw: Uint8Array | null = null;
  const modules: DirModule[] = [];
  let cur: DirModule | null = null;
  for (let p = 0; p < d.length; ) {
    if (p + 6 > d.length) return null;
    const id = u16(d, p);
    const size = id === 0x0009 ? 6 : u32(d, p + 2);
    if (p + 6 + size > d.length) return null;
    const data = d.subarray(p + 6, p + 6 + size);
    p += 6 + size;
    if (id === 0x0010) break;
    if (id === 0x0003 && size >= 2) codePage = u16(data, 0);
    else if (id === 0x0004) projectRaw = data;
    else if (id === 0x0019) {
      cur = { nameRaw: data };
      modules.push(cur);
    } else if (cur && id === 0x0047) cur.nameUnicode = data;
    else if (cur && id === 0x001a) cur.streamRaw = data;
    else if (cur && id === 0x0032) cur.streamUnicode = data;
    else if (cur && id === 0x0031 && size >= 4) cur.offset = u32(data, 0);
    else if (id === 0x002b) cur = null;
  }
  const text = codePageDecoder(codePage);
  const utf16 = decoder("utf-16le");
  const pick = (uni: Uint8Array | undefined, raw: Uint8Array | undefined): string | null =>
    uni?.length ? utf16.decode(uni) : raw ? text.decode(raw) : null;
  return {
    text,
    project: projectRaw ? text.decode(projectRaw) : null,
    modules: modules.map((m) => ({
      name: pick(m.nameUnicode, m.nameRaw),
      stream: pick(m.streamUnicode, m.streamRaw),
      offset: m.offset,
    })),
  };
}

type ProjectAnswer =
  | VbaProject
  | (MemberUnread & { readonly part: PartName })
  | { readonly ok: false; readonly code: VbaCode; readonly part: PartName };

export async function readVbaProject(source: Source, container: Container, partName: string): Promise<ProjectAnswer> {
  const part = normalizePartName(partName);
  try {
    const read = await readPart(source, container, part);
    if (!read.ok) return { ok: false, code: read.code, ...keyOf(read), part };
    const cfb = readCfb(read.bytes);
    if (!cfb) return { ok: false, code: "cfb-invalid", part };
    const vba = childNamed(cfb, cfb.root, "VBA", 1);
    if (vba === undefined) return { ok: false, code: "cfb-invalid", part };
    if (!vba) return { ok: false, code: "vba-dir-absent", part };
    if (childNamed(cfb, vba, "dir", 2) === undefined) return { ok: false, code: "cfb-invalid", part };
    return await readVbaStreams(part, async (name) => {
      const entry = childNamed(cfb, vba, name, 2);
      return (entry && cfb.data.get(entry)) ?? null;
    });
  } catch {
    return { ok: false, code: "cfb-invalid", part };
  }
}

export async function readVbaStreams(
  partName: string,
  stream: (name: string) => Promise<Uint8Array | null>,
): Promise<VbaProject | { readonly ok: false; readonly code: VbaCode; readonly part: PartName }> {
  const part = normalizePartName(partName);
  const packed = await stream("dir");
  if (packed === null) return { ok: false, code: "vba-dir-absent", part };
  const dirBytes = decompressOvba(packed, 0);
  const dir = dirBytes && parseVbaDir(dirBytes);
  if (!dir) return { ok: false, code: "vba-dir-unreadable", part };

  const autoRunMatchers = matchersOf(vbaAutorunNames);
  const suspiciousMatchers = matchersOf(vbaSuspiciousKeywords);
  const modules: VbaModule[] = [];
  const undetermined: { module: string | null; code: NonNullable<VbaModule["code"]> }[] = [];
  for (const m of dir.modules) {
    const held = m.stream == null ? null : await stream(m.stream);
    const sourceBytes =
      held && m.offset !== undefined && Number.isSafeInteger(m.offset) ? decompressOvba(held, m.offset) : null;
    if (!sourceBytes) {
      const code = held ? "module-source-undecompressable" : "module-stream-absent";
      modules.push({ name: m.name, stream: m.stream, read: false, code, autoRun: [], suspicious: [] });
      undetermined.push({ module: m.name, code });
      continue;
    }
    const text = dir.text.decode(sourceBytes);
    modules.push({
      name: m.name,
      stream: m.stream,
      read: true,
      code: null,
      autoRun: found(autoRunMatchers, text),
      suspicious: found(suspiciousMatchers, text),
    });
  }
  const union = (table: readonly string[], key: "autoRun" | "suspicious"): string[] =>
    table.filter((n) => modules.some((m) => m[key].includes(n)));
  return {
    ok: true,
    part,
    project: dir.project,
    modules,
    autoRun: union(vbaAutorunNames, "autoRun"),
    suspicious: union(vbaSuspiciousKeywords, "suspicious"),
    undetermined,
  };
}
