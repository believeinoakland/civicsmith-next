// The docket's tests' world: the docket itself, started over everything beneath it, and a published case; and what a
// test of it states, files and brings in.
import assert from "node:assert/strict";
import type { InformationId } from "@civicsmith/intake-capture";
import { beginUpload, captureAddress, putUploadPart } from "@civicsmith/intake-gathering";
import { MEMBER_SIGN_INS_PACKAGE } from "@civicsmith/intake-member-sign-ins";
import { recordGiver, recordWithdrawal } from "@civicsmith/intake-sources";
import { approveRedaction, redactDocument, redactionsOf, registerRestingReader } from "@civicsmith/intake-withholding";
import { type Id, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { parseStoreName, purge, type Transaction, transact } from "@civicsmith/kernel-store";
import type { EditionRef, EntryBody } from "@civicsmith/slice-public-docket";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import {
  aboveOf,
  actor,
  type World as Beneath,
  bytesOf,
  type CallerName,
  startBeneathDocket,
  value,
} from "@civicsmith/world-docket";
import { OFFICE, published } from "@civicsmith/world-docket/cases";
import { nextEntry, placeEntry } from "@civicsmith/world-published/publishers";
import {
  DOCKET_PACKAGE,
  type Docket,
  type Filed,
  type FilingAct,
  type FilingShown,
  type FilingStated,
  fileToDocket,
  type RestsHeld,
  readFiling,
  registerSoldTexts,
  restingReader,
  type SoldTextKnown,
  type SoldTextReader,
  startDocket,
} from "../../contract.ts";

const ABOVE = aboveOf([DOCKET_PACKAGE, MEMBER_SIGN_INS_PACKAGE]);

const unpacked = (base64: string): Uint8Array => Uint8Array.from(atob(base64), (one) => one.charCodeAt(0));
/** An archive of two letters; the same with a street covered in the first; and the words of the second, which both
 *  hold alike. */
export const ARCHIVE = unpacked(
  "UEsDBBQAAAAAAAAAIlzSlZf9OwAAADsAAAAKAAAAbGV0dGVyLnR4dERlYXIgdGVhbSwgSSBsaXZlIGF0IDEyIEVsbSBTdHJlZXQgYW5kIHRoZSBsZWFzZSBpcyB3cm9uZy4KUEsDBBQAAAAAAAAAIlyYm2Z8PgAAAD4AAAAJAAAAb3RoZXIudHh0VGhlIHNlY29uZCBsZXR0ZXIgaW4gdGhlIGFyY2hpdmUgc2F5cyB0aGF0IHRoZSBsZWFzZSBpcyBmaW5lLgpQSwECFAMUAAAAAAAAACJc0pWX/TsAAAA7AAAACgAAAAAAAAAAAAAAgAEAAAAAbGV0dGVyLnR4dFBLAQIUAxQAAAAAAAAAIlyYm2Z8PgAAAD4AAAAJAAAAAAAAAAAAAACAAWMAAABvdGhlci50eHRQSwUGAAAAAAIAAgBvAAAAyAAAAAAA",
);
export const COVERED_ARCHIVE = unpacked(
  "UEsDBBQAAAAAAAAAIlwsjiJYNwAAADcAAAAKAAAAbGV0dGVyLnR4dERlYXIgdGVhbSwgSSBsaXZlIGF0IFtjb3ZlcmVkXSBhbmQgdGhlIGxlYXNlIGlzIHdyb25nLgpQSwMEFAAAAAAAAAAiXJibZnw+AAAAPgAAAAkAAABvdGhlci50eHRUaGUgc2Vjb25kIGxldHRlciBpbiB0aGUgYXJjaGl2ZSBzYXlzIHRoYXQgdGhlIGxlYXNlIGlzIGZpbmUuClBLAQIUAxQAAAAAAAAAIlwsjiJYNwAAADcAAAAKAAAAAAAAAAAAAACAAQAAAABsZXR0ZXIudHh0UEsBAhQDFAAAAAAAAAAiXJibZnw+AAAAPgAAAAkAAAAAAAAAAAAAAIABXwAAAG90aGVyLnR4dFBLBQYAAAAAAgACAG8AAADEAAAAAAA=",
);
export const UNCOVERED = "The second letter in the archive says that the lease is fine.\n";

type Kind = FilingStated["kind"];
type Of<K extends Kind> = Extract<FilingStated, { readonly kind: K }>;

/** What a test does with the docket, beside what the world beneath it does. */
export type Shown = FilingShown & { readonly history: readonly FilingAct[] };
type Own = {
  readonly docket: Docket;
  /** The published case of bo's project that everything is filed on. */
  readonly edition: EditionRef;
  /** What a filing of that kind states, sound as it stands, but for what is given in place of it. */
  readonly states: <K extends Kind>(kind: K, over?: Partial<Of<K>>) => Of<K>;
  readonly on: (document: string | null, came?: NonNullable<RestsHeld>["came"]) => RestsHeld;
  readonly file: (stated: FilingStated, rests: RestsHeld, who?: CallerName) => Promise<Filed>;
  /** A filing as a member reads it. */
  readonly shown: (filing: string, who?: CallerName) => Promise<Shown>;
  /** What filing answers: the code it refuses with, or how it stands. */
  readonly filing: (stated: FilingStated, rests: RestsHeld, who?: CallerName) => Promise<string>;
  /** A letter's words, another each time. */
  readonly letter: () => string;
  /** A page fetched from an address that serves one already. */
  readonly fetchedAt: (address: string) => Promise<InformationId>;
  /** Has the team make a redacted copy of a document and open it, and answers the copy. */
  readonly redacted: (
    document: string,
    removes: "security" | "identity",
    copy: string | Uint8Array,
  ) => Promise<InformationId>;
  /** Purges one document, and with it all that is kept by it. */
  readonly purged: (document: string) => Promise<void>;
  /** Runs what a package above does with the docket, in a transaction of its own. */
  readonly above: <T>(work: (tx: Transaction) => Outcome<T, string>) => Outcome<T, string>;
  /** Places an entry on the case's public docket, signed by its owner, and answers its number; with the document whose
   *  captured copy it states, `null` for none. */
  readonly placed: (body: EntryBody, brings?: string | null) => Promise<number>;
  /** Says that a new source gave one arrival of a document that ann brought in, and answers the source. */
  readonly gave: (document: string, arrived: string) => Promise<string>;
  /** Says what is known from now on of a standard that is sold in a document; until then nothing of one is in any. */
  readonly sold: (
    document: string,
    known: Omit<SoldTextKnown, "lookWith" | "lacking">,
    lookWith?: readonly string[],
    lacking?: SoldTextKnown["lacking"],
  ) => void;
  /** Whose a document was said to be, as it was last asked what is known of such a standard in it: the team's, for a case,
   *  or a sender's, with what of theirs is public there. */
  readonly whose: (document: string) => string | readonly string[] | undefined;
  /** Records that a source took everything back, now. */
  readonly withdrew: (source: string) => Promise<unknown>;
};
export type World = Beneath & Own;

export async function world(state: DurableObjectState, env: CasesEnv): Promise<World> {
  const w: Beneath = await startBeneathDocket(state, env, { above: ABOVE, resting: [DOCKET_PACKAGE.name] });
  const { publicDocket, ...gives } = w.gives;
  const { store, ops } = w.holds(DOCKET_PACKAGE);
  const docket = value(startDocket({ ...gives, docket: publicDocket, store, ops, record: w.recordOf(DOCKET_PACKAGE) }));
  const known = new Map<string, SoldTextKnown>();
  const nothing = { heldBack: false, whole: false, lookWith: [], lacking: null };
  const whose = new Map<string, string | readonly string[]>();
  const reads: SoldTextReader = (asked) =>
    asked.map((one) => {
      whose.set(one.document, "case" in one ? one.case : one.sentHere());
      return known.get(one.document) ?? nothing;
    });
  value(registerSoldTexts(docket, reads));
  value(registerRestingReader(w.gives.withholding, DOCKET_PACKAGE.name, restingReader(docket)));
  await w.open();
  const { finding: _, ...edition } = await published(w);

  // ---- what is stated ----

  const everyone = { ...edition, reason: "It answers what the case says." };
  const outside = () => ({
    ...everyone,
    received: w.today(),
    origin: null,
    contests: false,
    namesPrivatePerson: false,
    where: { on: "public" } as const,
  });
  const usual: { readonly [K in Kind]: () => Of<K> } = {
    response: () => ({
      ...outside(),
      kind: "response",
      from: { who: "subject", name: OFFICE },
      inPlaceOf: null,
      homeDetails: "none",
    }),
    statement: () => ({ ...outside(), kind: "statement", from: { who: "subject", name: OFFICE }, homeDetails: "none" }),
    reaction: () => ({
      ...outside(),
      kind: "reaction",
      from: { who: "other", name: "The Harbor Post" },
      summary: null,
    }),
    outcome: () => ({
      ...everyone,
      kind: "outcome",
      outcome: "success",
      on: w.today(),
      says: "The Board voted on the lease.",
      drafted: null,
      origin: null,
      printed: null,
    }),
    disclosure: () => ({
      ...everyone,
      kind: "disclosure",
      says: "One of us worked for the Port.",
      drafted: null,
      origin: null,
      printed: null,
    }),
  };
  const states = <K extends Kind>(kind: K, over: Partial<Of<K>> = {}): Of<K> => ({ ...usual[kind](), ...over });
  const on = (document: string | null, came: NonNullable<RestsHeld>["came"] = null): RestsHeld =>
    document === null ? null : { document, came };

  const file = (stated: FilingStated, rests: RestsHeld, who: CallerName = "ann") =>
    w.done(who, fileToDocket, { states: stated as never, rests });
  async function filing(stated: FilingStated, rests: RestsHeld, who: CallerName = "ann"): Promise<string> {
    const answer = await w.ask(who, fileToDocket, { states: stated as never, rests });
    return answer.ok ? answer.value.stands.is : answer.code;
  }

  const shown = (one: string, who: CallerName = "ann"): Promise<Shown> => w.done(who, readFiling, { filing: one });

  // ---- what is brought in ----

  let letters = 0;
  const letter = (): string => {
    letters += 1;
    return `Dear team, this is letter ${letters} about the lease.\n`;
  };
  async function fetchedAt(address: string): Promise<InformationId> {
    const outcome = await w.done("ann", captureAddress, {
      address,
      page: "as_served",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
      archiveSave: "declined",
      signIn: null,
    });
    assert.ok(outcome.outcome === "captured");
    await w.settle();
    return outcome.document as InformationId;
  }
  async function redacted(
    document: string,
    removes: "security" | "identity",
    copy: string | Uint8Array,
  ): Promise<InformationId> {
    const bytes = typeof copy === "string" ? bytesOf(copy) : copy;
    const { upload } = await w.done("ann", beginUpload, {
      sha256: sha256(bytes),
      bytes: bytes.length,
      name: typeof copy === "string" ? "copy.txt" : "copy.zip",
      mediaType: null,
      arrival: { came: "given", from: "made by hand", where: null },
      evidence: "document",
      letter: "B",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
      limitedTo: null,
    } as never);
    await w.done("ann", putUploadPart, { upload, index: 0, bytes });
    const place = { at: "metadata", field: "Author" } as const;
    const removals = [{ place, class: removes, reason: "it is not for everybody" }];
    await w.done("ann", redactDocument, { document, removals, copy: { made: "by_member", upload } });
    await w.settle();
    const { redactions } = await w.done("ann", redactionsOf, { document });
    const [made] = redactions;
    assert.ok(made !== undefined);
    const approve = { redaction: made.redaction, copyTo: "team", reason: "the rest can be read" } as const;
    const approved = await w.done("ann", approveRedaction, approve);
    assert.ok(approved.approved !== null);
    return approved.approved.document;
  }

  async function purged(document: string): Promise<void> {
    const target = { form: "bundle", bundle: document as Id<string> } as const;
    value(await purge(w.store, value(parseStoreName("oakland-team")), target));
  }
  const above = <T>(work: (tx: Transaction) => Outcome<T, string>): Outcome<T, string> => {
    const producedBy = { component: "@civicsmith/slice-above" as never, version: "1.0.0" };
    return transact(w.aboveStore, { producedBy, actor: actor("bo") }, work);
  };
  async function placed(body: EntryBody, brings: string | null = null): Promise<number> {
    const p = { docket: publicDocket, publication: w.publication, clock: w.clock, team: "oakland-team" as never };
    const by = { ctx: await w.as("bo"), member: actor("bo"), key: w.keyOf("bo") };
    return placeEntry(p, by, nextEntry(p, edition.case, body, { edition: edition.edition }), {
      brings: brings as Id<string> | null,
    });
  }
  async function gave(document: string, arrived: string): Promise<Id<string>> {
    const reason = "They told me so.";
    const { source } = await w.done("ann", recordGiver, { document, arrived, giver: "someone_new", reason });
    assert.ok(source !== null);
    return source;
  }
  const withdrew = (source: string) =>
    w.done("ann", recordWithdrawal, {
      source,
      of: "everything",
      given: new Date(w.clock.now()).toISOString(),
      evidence: { words: "They wrote to us.", cites: null },
    });

  return Object.assign(w, {
    docket,
    edition,
    states,
    on,
    file,
    shown,
    filing,
    letter,
    fetchedAt,
    redacted,
    purged,
    above,
    placed,
    gave,
    sold: (
      document: string,
      its: Omit<SoldTextKnown, "lookWith" | "lacking">,
      lookWith: readonly string[] = [],
      lacking: SoldTextKnown["lacking"] = null,
    ) => void known.set(document, { ...its, lookWith: lookWith as readonly Id<string>[], lacking }),
    whose: (document: string) => whose.get(document),
    withdrew,
  });
}
