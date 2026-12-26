// Another team's copy as this one meets it: the pages it serves as data, its files by digest, and its docket, each put
// where the team's browser is answered from. A case changes what is published, then has it served again.
import assert from "node:assert/strict";
import { docketStatement, NS_DOCKET, NS_RATIFY } from "@civicsmith/found-signatures";
import { canonicalJson, type JsonValue, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import {
  DOCKET_FORMAT,
  type DocketEntry,
  type PublishedEntry,
  type Stamp,
  writeDocketEntry,
} from "@civicsmith/slice-public-docket";
import {
  type LaterMissing,
  type PageTarget,
  PUBLIC_FORMAT,
  publicDataPath,
  publicPath,
} from "@civicsmith/slice-public-read";
import { CASE, type Key, newKey, overDigest, type Packed, pathOf, sign, TEAM } from "./case.ts";
import type { Beneath, Page } from "./world.ts";

type World = Pick<Beneath, "pages" | "hosts">;

const PROJECT = "PROJ-2026-4k7m2p9qa3xtn6bw";
const PUBLISHED = "2026-09-03T10:00:00Z";
const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);

export type Body = DocketEntry["body"];
type Edition = {
  readonly pack: Packed;
  readonly key: Key;
  archives: "being_written" | "written";
  /** What its page lists as stamped on it by the docket's entries, signed by nobody. */
  stamps: Stamp[];
};

export class Publisher {
  readonly w: World;
  readonly host: string;
  readonly key: Key;
  slug: string = TEAM;
  /** The keys its page lists. */
  keys: { readonly key: string; readonly revoked: boolean | null }[];
  readonly editions: Edition[] = [];
  readonly entries: PublishedEntry[] = [];
  /** How many entries a page of its docket holds. */
  pageOf = 100;
  stake: JsonValue = "stake_none";
  /** What its pages say may be missing of the case, left out of them where it is `undefined`, as an older release does. */
  laterMissing: LaterMissing | null | undefined = null;
  constructor(w: World, host: string, key: Key) {
    this.w = w;
    this.host = host;
    this.key = key;
    this.keys = [{ key: key.key, revoked: false }];
    w.hosts.add(host);
  }
  static async at(w: World, host = "harbor.example.org"): Promise<Publisher> {
    return new Publisher(w, host, await newKey());
  }

  address(path: string): string {
    return `https://${this.host}${path}`;
  }
  /** The address of the case's page as a member copies it. */
  casePage(edition: number | null = null): string {
    return this.address(publicPath({ at: "case", case: CASE, edition }));
  }
  fileAt(digest: string): string {
    return this.address(publicPath({ at: "file", sha256: digest as Sha256Hex }));
  }
  serve(path: string, page: Page): void {
    this.w.pages.set(this.address(path), page);
  }
  #data(target: PageTarget, page: object): void {
    const whole = { format: PUBLIC_FORMAT, address: this.address("/"), identity: this.identity(), ...page };
    this.serve(publicDataPath(target), {
      type: "application/json",
      body: bytes(canonicalJson(whole as unknown as JsonValue)),
    });
  }
  identity() {
    return {
      team: { slug: this.slug, displayName: "Harbor Watch" },
      domain: null,
      logo: null,
      stake: { says: "Two of us rent a berth", since: PUBLISHED },
    };
  }

  /** Publishes an edition, and serves it with all it has. */
  publish(pack: Packed, more: Partial<Pick<Edition, "key" | "archives" | "stamps">> = {}): this {
    this.editions.push({
      pack,
      key: this.key,
      archives: "written",
      stamps: [],
      ...more,
    });
    return this.refresh();
  }
  #standing(one: Edition) {
    const last = this.editions.at(-1);
    const newest = last === undefined || last === one ? null : last.pack.document.edition;
    const withdrawn = one.stamps.some(({ is }) => is === "withdrawn");
    return { newest, withdrawn, deletedBy: null, stamps: one.stamps, withheld: [] };
  }
  /** Serves every page and file as things stand now. */
  refresh(): this {
    this.#data(
      { at: "team" },
      { at: "team", account: null, keys: { keys: this.keys, owners: { copiedAt: PUBLISHED, current: true } } },
    );
    const listed = this.editions.map((one) => ({
      edition: one.pack.document.edition,
      document: sha256(one.pack.text),
      publishedAt: PUBLISHED,
      standing: this.#standing(one),
    }));
    for (const one of this.editions) {
      const { pack, key, archives } = one;
      const { edition } = pack.document;
      const page = {
        at: "case",
        edition: {
          case: CASE,
          edition,
          project: PROJECT,
          sha256: sha256(pack.text),
          key: key.key,
          signedAt: PUBLISHED,
          publishedAt: PUBLISHED,
          delivered: "by_signer",
          displayName: "Harbor Watch",
          document: { shown: "whole", text: pack.text },
          links: [],
          standing: this.#standing(one),
        },
        findings: [],
        signatures: [
          {
            over: "case",
            statement: "the statement signed",
            namespace: NS_RATIFY,
            signature: new TextDecoder().decode(this.#signature(pack)),
          },
        ],
        matterStake: this.stake,
        ...(this.laterMissing === undefined ? {} : { laterMissing: this.laterMissing }),
        editions: listed,
        caseFile: {
          manifest: sha256(pack.manifestText),
          completeEdition: sha256("the complete edition"),
          files: pack.files.size,
          archives:
            archives === "being_written"
              ? { state: archives }
              : { state: archives, parts: pack.parts.map((its) => ({ sha256: sha256(its), bytes: its.length })) },
          filesDeleted: one.stamps.flatMap((stamp) =>
            stamp.is === "document_deleted"
              ? [...pack.files.keys()]
                  .filter((path) => path.includes(stamp.material))
                  .map((path) => ({ path, by: { case: CASE, entry: stamp.entry } }))
              : [],
          ),
        },
        docketEntries: this.entries.length,
      };
      this.#data({ at: "case", case: CASE, edition } as PageTarget, { ...page, asked: "this_edition" });
      if (one === this.editions.at(-1))
        this.#data({ at: "case", case: CASE, edition: null } as PageTarget, { ...page, asked: "newest" });
      const files = [bytes(pack.manifestText), ...pack.files.values(), ...(archives === "written" ? pack.parts : [])];
      for (const its of files) this.w.pages.set(this.fileAt(sha256(its)), { body: its, etag: `"${sha256(its)}"` });
    }
    for (let from = 0; from === 0 || from < this.entries.length; from += this.pageOf) {
      const next = from + this.pageOf < this.entries.length ? `after-${from + this.pageOf}` : null;
      const after = from === 0 ? null : `after-${from}`;
      this.#data({ at: "docket", case: CASE, after } as PageTarget, {
        at: "docket",
        case: CASE,
        after,
        title: "The harbor lease",
        matterStake: this.stake,
        ...(this.laterMissing === undefined ? {} : { laterMissing: this.laterMissing }),
        namespace: NS_DOCKET,
        editions: listed,
        entries: this.entries.slice(from, from + this.pageOf),
        next,
      });
    }
    return this;
  }
  #signature(pack: Packed): Uint8Array {
    return pack.files.get(pathOf({ is: "case_signature" })) ?? assert.fail("no signature of the case document");
  }

  /** Places an entry on the docket, signed and after the last, and serves it; a case may change what is listed. */
  async place(
    body: object,
    over: {
      readonly edition?: unknown;
      readonly key?: Key;
      readonly previous?: Sha256Hex | null;
      readonly entry?: number;
      readonly team?: string;
    } = {},
  ): Promise<PublishedEntry> {
    const last = this.entries.at(-1);
    const entry = over.entry ?? (last?.entry ?? 0) + 1;
    const doc = {
      format: DOCKET_FORMAT,
      team: over.team ?? this.slug,
      case: CASE,
      entry,
      previous: over.previous === undefined ? (last?.sha256 ?? null) : over.previous,
      date: "2026-12-20",
      edition: over.edition ?? 1,
      body: { shelf: "listed", ...body },
    } as unknown as DocketEntry;
    const text = writeDocketEntry(doc);
    const key = over.key ?? this.key;
    const statement = docketStatement(CASE, entry, overDigest(sha256(text)));
    assert.ok(statement.ok);
    const placed = {
      entry,
      date: doc.date,
      kind: doc.body.kind,
      sha256: sha256(text),
      key: key.key,
      publishedAt: PUBLISHED,
      delivered: "by_signer",
      takenBack: null,
      copyDeleted: null,
      says: { text, entry: doc, signature: await sign(key, NS_DOCKET, statement.bytes) },
    } as unknown as PublishedEntry;
    this.entries.push(placed);
    this.refresh();
    return placed;
  }
}
