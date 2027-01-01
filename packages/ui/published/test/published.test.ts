// What these screens say, ask and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { caseRatifyStatement, NS_RATIFY } from "@civicsmith/found-signatures";
import { type CaseDocument, writeCaseDocument } from "@civicsmith/slice-case-document";
import * as docket from "@civicsmith/slice-docket-inbox";
import * as publicRead from "@civicsmith/slice-public-read";
import * as reviewCopies from "@civicsmith/slice-review-copies";
import {
  type Address,
  actsIn,
  handedAddress,
  keysIn,
  misnamed,
  type Reading,
  readReviewSecret,
  reviewSecret,
  type Screen,
  type ScreenView,
  screenAddress,
} from "@civicsmith/ui-shell";
import {
  AT,
  CHECKER_PROGRAM,
  completeAddress,
  entryAddress,
  fileAt,
  KEYS_FILE,
  specificationAt,
} from "../src/addresses.ts";
import { publishedCase, publishedEdition } from "../src/case.ts";
import { checkSignature } from "../src/checking.ts";
import { publicDocket } from "../src/docket.ts";
import { DOCKET_OPS } from "../src/docket-ops.ts";
import { OPS } from "../src/ops.ts";
import { PAGE } from "../src/parts.ts";
import { reviewCopy } from "../src/review.ts";

const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const shaOf = (text: string): string => createHash("sha256").update(text).digest("hex");
const CASE = "CASE-2026-0001-harbor-lease";
const AT_ONCE = "2026-09-18T17:00:00.000Z";
const ANA = { level: "name", name: "ana-ruiz" };
const LETTER = shaOf("the letter");

type Given = {
  readonly address?: Partial<Address>;
  readonly memory?: object;
  readonly readings?: Readonly<Record<string, Reading<never>>>;
  readonly offers?: boolean;
};
/** A screen as it stands with what is given, by the words it says and the acts it offers; and all of it, as text. */
function drawn<R, M>(screen: Screen<R, M>, { address, memory, readings = {}, offers = true }: Given) {
  const view = screen.draw({
    address: { subject: null, within: null, secret: null, ...address },
    beside: null,
    me: null,
    readings,
    memory: { ...screen.memory, ...memory },
    remember: () => {},
    offers: () => offers,
    team: "Harbor Watch",
  } as unknown as ScreenView<R, M>);
  return { keys: keysIn(view) as readonly string[], acts: actsIn(view), text: JSON.stringify(view) };
}
/** What a screen asks at an address, as text. */
const asks = <R, M>(screen: Screen<R, M>, address: Partial<Address>, memory: object = {}): string =>
  JSON.stringify(
    screen.asks(
      { subject: null, within: null, secret: null, ...address },
      { ...screen.memory, ...memory },
      null,
      null,
      () => 0,
    ),
  );

const own = (text: string) => [{ text, cites: [], as: "own_reason" }];
const level = {
  outcome: "searched",
  subjects: 1,
  looked: 1,
  neverLooked: 0,
  undetermined: 0,
  unidentified: 0,
  lastLooked: AT_ONCE,
};
const graded = (letter: string) => ({ state: "graded", letter, sourceWithheld: false });
const strength = (capture: string, connection: string) => ({
  capture: graded(capture),
  connection: graded(connection),
  testimony: { state: "unrated", letter: null },
});
/** A case that rests on one letter from a source it doesn't name. */
const stated = (over: object = {}): CaseDocument =>
  ({
    format: "civicsmith-case/1",
    language: "en",
    method: { grading: "civicsmith-grading/1", checks: "civicsmith-checks/1" },
    team: { slug: "harbor-watch", address: "https://example.org/harbor-watch" },
    case: CASE,
    edition: 2,
    project: "PROJ-2026-4k7m2p9qa3xtn6bw",
    title: "The harbor lease",
    addressed: { to: "the Port Board", for: "a public vote" },
    area: "Port and harbor",
    risk: "undetermined",
    stakes: { team: null, matter: null },
    relatedWork: [],
    previous: null,
    publisher: ANA,
    preparedAt: AT_ONCE,
    statementWriter: { by: ANA, from: "draft" },
    acknowledgments: { read: [], leftOut: { writer: 1, publisher: 0, undetermined: 0 }, draft: null },
    statements: {
      says: own("The lease had no vote."),
      why_this_subject: own("Nobody looked."),
      scope: own("One lease."),
      left_out: own("We left out the amendment."),
      acknowledgment: own("We expected carelessness."),
      what_changed: own("The date."),
    },
    account: own("It was approved."),
    machineDrafts: [],
    exclusions: [],
    bar: { capture: "B", connection: "C", declaredAt: AT_ONCE, reason: "So that others can check it" },
    findings: [{ key: "lease", role: "relied_on", edition: 1, sha256: shaOf("finding"), strength: strength("B", "B") }],
    chain: [
      {
        key: "lease",
        inquiry: "INQ-2026-0001-harbor-lease",
        question: "Was the lease put to a vote?",
        version: "first",
        claim: "The lease was approved without a vote",
        againstOffice: {
          office: "Port Board",
          criteria: { says: "To vote.", legs: [0] },
          condition: { says: "It did not.", legs: [0] },
          cause: "not_established",
          effect: null,
          recommendation: null,
        },
        falsifier: { stated: "Minutes that record a vote" },
        legs: [
          {
            role: "supports",
            ground: null,
            facts: {
              own: { capture: [{ kind: "document_capture", letter: "B" }], connection: [] },
              hunch: false,
              independentOf: [],
              applied: [],
            },
            target: { kind: "content", document: "INFO-2026-7h3k9m2x5q8d4w6r", address: "a" },
            version: { capture: LETTER },
            passages: [
              {
                capture: LETTER,
                extent: { kind: "document", ref: "all" },
                chain: null,
                quoted: "No vote was held.",
                address: "a",
              },
            ],
          },
        ],
        grounds: [],
        independence: { state: "not_asked", shared: [] },
        appliedToClaim: [],
        concludedUnder: "in_force",
        dividedFrom: null,
      },
    ],
    materials: [
      {
        is: "member_document",
        sha256: LETTER,
        document: "INFO-2026-7h3k9m2x5q8d4w6r",
        title: "A letter about the lease",
        text: null,
        custody: [
          { who: { withheld: true, reason: "They fear for their job" }, did: "handed it over", day: "2024-03-09" },
        ],
        travels: { as: "cleaned_copy", copy: shaOf("cleaned"), nothingToClean: false },
        author: { withheld: true, reason: "They fear for their job" },
        source: {
          withheld: true,
          reason: "They fear for their job",
          knows: { notSafeToSay: true },
          genuine: null,
          receipts: [{ fingerprint: shaOf("receipt"), day: "2024-03-09" }],
        },
        origin: null,
        archivedCopy: null,
        attestations: [{ by: "member", credit: ANA, signed: null, day: "2024-03-09", knowsSource: true }],
        captureGrade: "B",
        selfAttested: { by: ANA, day: "2024-03-10", reason: "No authority answered" },
        releases: [],
        sealed: true,
        earlierTimestamp: "left_out",
      },
    ],
    calculations: [],
    searched: { at: AT_ONCE, levels: { meaning: level, content: level, documents: level, internet: level }, looks: [] },
    timeline: { theyDid: [], weDid: [] },
    actions: [],
    determinations: [],
    outcomes: [],
    lens: { sets: [], statements: [], fingerprint: shaOf(""), pinsNotAdopted: [] },
    contradictions: [],
    people: [],
    ties: [],
    comments: [],
    thinking: [],
    ...over,
  }) as unknown as CaseDocument;

const HEAD = {
  format: "civicsmith-public/1",
  address: null,
  identity: { team: { slug: "harbor-watch", displayName: "Harbor Watch" }, domain: null, logo: null, stake: null },
};
const STANDING = { newest: null, withdrawn: false, stamps: [] };
const opening = (over: object = {}) => ({
  key: "lease",
  question: "INQ-2026-0001-harbor-lease",
  role: "relied_on",
  bar: { capture: "B", connection: "C" },
  strength: strength("B", "B"),
  against: { stands: "meets" },
  ...over,
});
/** A case's page over a text, and beside it what other editions say of its finding. */
function paged(document: { readonly text: string }, over: object = {}, published: readonly object[] = []) {
  const edition = {
    case: CASE,
    edition: 2,
    project: "PROJ-2026-4k7m2p9qa3xtn6bw",
    sha256: shaOf(document.text),
    key: "AAAA",
    signedAt: AT_ONCE,
    publishedAt: AT_ONCE,
    delivered: "by_signer",
    displayName: null,
    links: [],
    standing: STANDING,
    document,
  };
  const given = {
    ...HEAD,
    at: "case",
    asked: "newest",
    edition,
    listsCorrected: [],
    findings: [opening()],
    againstOffice: [],
    signatures: [],
    matterStake: "stake_none",
    editions: [{ edition: 2, document: edition.sha256, publishedAt: AT_ONCE, standing: STANDING }],
    caseFile: { manifest: "m", completeEdition: "c", files: 1, archives: { state: "being_written" }, filesDeleted: [] },
    documentsTaken: [],
    removed: null,
    laterMissing: null,
    docketEntries: 0,
    ...over,
  };
  const finding = { ...HEAD, at: "finding", question: "q", published, next: null };
  const seals = { ...HEAD, at: "seals", openings: [], next: null };
  return { given, each: [yes(finding), yes(seals)] };
}
const whole = (over: object = {}) => ({ text: writeCaseDocument(stated(over)) });
/** The same with the line of its facts alone, so that nothing on the page is there as the signed text's own words. */
const bare = (over: object = {}) => ({ text: JSON.stringify(stated(over)) });
const page = (value: unknown, memory: object = {}) =>
  drawn(publishedCase, { address: { subject: CASE }, memory, readings: { page: yes(value) } });

/** A review copy of a draft that states a case, as its reader is given it, and the evidence in it. */
function copied(over: object = {}) {
  const { statements, title, addressed, area, account, relatedWork, ...evidence } = stated(over);
  const { left_out, ...others } = statements;
  const copy = {
    lastDay: null,
    acknowledged: false,
    comments: [],
    told: "may_be_published_by_name",
    againstOffice: [],
    copy: {
      edition: "first",
      statement: { stamp: "p", sentences: left_out, exclusions: [] },
      missing: { judged: "undetermined", missing: [], more: false },
      words: { title, addressed, area, account, relatedWork, statements: { ...others, says: null } },
      evidence: { facts: { ...evidence, people: null }, undrawn: ["people"] },
      drawn: { drawn: true, at: AT_ONCE, moved: [] },
      began: [],
      unshown: [],
      absent: [],
      removed: [],
      covered: [],
      changed: AT_ONCE,
    },
  };
  return { copy, evidence };
}

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is asked for by its own name", () => {
  const ops = { ...publicRead, ...reviewCopies } as unknown as Parameters<typeof misnamed>[1];
  assert.deepEqual(misnamed(OPS, ops), []);
  assert.deepEqual(misnamed(DOCKET_OPS, docket as unknown as Parameters<typeof misnamed>[1]), []);
});

test("the addresses are the public door's own, and a page asks for no more than the door gives", () => {
  const { publicPath, PUBLIC_PAGE_MOST } = publicRead;
  const of = CASE as never;
  const digest = LETTER as never;
  assert.equal(screenAddress(AT.case), publicPath({ at: "cases", after: null }));
  assert.equal(screenAddress(AT.case, { subject: CASE }), publicPath({ at: "case", case: of, edition: null }));
  assert.equal(
    screenAddress(AT.edition, { subject: CASE, within: "2" }),
    publicPath({ at: "case", case: of, edition: 2 }),
  );
  assert.equal(screenAddress(AT.docket, { subject: CASE }), publicPath({ at: "docket", case: of, after: null }));
  assert.equal(entryAddress({ case: CASE, entry: 3 }), publicPath({ at: "entry", case: of, entry: 3 }));
  assert.equal(completeAddress(CASE, 2), publicPath({ at: "complete_edition", case: of, edition: 2 }));
  assert.equal(fileAt(LETTER), publicPath({ at: "file", sha256: digest }));
  assert.equal(KEYS_FILE, publicPath({ at: "keys" }));
  assert.equal(CHECKER_PROGRAM, publicPath({ at: "program" }));
  for (const format of ["civicsmith-case/1", "civicsmith-weekly-seal/1"] as const)
    assert.equal(specificationAt(format), publicPath({ at: "specification", format }));
  assert.ok(PAGE <= PUBLIC_PAGE_MOST);
});

// canon:t5sg25 — A citation names an edition, and is never silently redirected
test("an address that names an edition is never answered by asking for the newest", () => {
  assert.match(asks(publishedCase, { subject: CASE }), /"edition":null/);
  assert.match(asks(publishedEdition, { subject: CASE, within: "2" }), /"edition":2/);
  assert.doesNotMatch(asks(publishedEdition, { subject: CASE, within: "two" }), /"edition":null/);
  const standing = { ...STANDING, newest: 3 };
  const { given, each } = paged(whole());
  const { keys, text } = page({ given: { ...given, edition: { ...given.edition, standing } }, each });
  assert.ok(keys.includes("screen.published.superseded"));
  assert.ok(text.includes(publicRead.publicPath({ at: "case", case: CASE as never, edition: 3 })));
});

// canon:681g39 — On the public page each finding opens with its role and the project's bar, then its grades against the bar
// canon:5ph26k — A case has no strength of its own
// canon:nh6ewp — The published form of an obligation-against-act finding
test("a finding gives its role, the bar, its own grades, and those another case gives it under that case", () => {
  const other = (over: object) => ({
    in: { case: "CASE-2026-0002-other", edition: 1 },
    title: "Another case",
    claim: "x",
    opening: opening(over),
    standing: STANDING,
    removed: null,
    laterMissing: null,
  });
  const differs = page(paged(whole(), {}, [other({ strength: strength("C", "C") })]));
  for (const key of ["screen.published.bar", "screen.published.cause-not-established", "screen.published.elsewhere"])
    assert.ok(differs.keys.includes(key), key);
  assert.ok(differs.text.includes("The lease was approved without a vote"));
  assert.ok(!page(paged(whole(), {}, [other({})])).keys.includes("screen.published.elsewhere"));
});

// canon:jwzyms — The document states the acknowledgments of the statement, or that only its author acknowledged it
test("who else read what is left out is a list, nobody, or what the edition can't say", () => {
  const readers = (read: readonly object[], undetermined: number, publisher = 0) =>
    page(paged(whole({ acknowledgments: { read, leftOut: { writer: 0, publisher, undetermined }, draft: null } })));
  const said = ["screen.published.readers-none", "screen.published.readers-untold"];
  const which = ({ keys }: { readonly keys: readonly string[] }) => said.filter((key) => keys.includes(key));
  const listed = readers([{ by: { recipient: "Pat Doe" }, at: AT_ONCE }], 0);
  assert.deepEqual(which(listed), []);
  assert.ok(listed.text.includes("Pat Doe"));
  assert.deepEqual(which(readers([], 0)), ["screen.published.readers-none"]);
  assert.deepEqual(which(readers([], 1)), ["screen.published.readers-untold"]);
  // The publisher's own reading, and those nobody can tell of, are in no list.
  const alone = readers([], 0, 1);
  assert.deepEqual(which(alone), []);
  assert.ok(alone.keys.includes("screen.published.readers-publisher-alone"));
  const more = readers([{ by: { recipient: "Pat Doe" }, at: AT_ONCE }], 1);
  assert.ok(more.keys.includes("screen.published.readers-more-untold"));
});

// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
test("a contradiction whose other side was not seen is told with the one side alone, and one with how a rule stood, or when an event was, as that", () => {
  const which = (at: object) => {
    const contradiction = {
      ...{ findings: ["lease"], standing: "not_shown", publisherSays: null, sides: [{ at, says: "No vote." }] },
      acknowledged: { by: ANA, at: AT_ONCE },
    };
    const { keys } = page(paged(whole({ contradictions: [contradiction] })));
    return ["side-hidden", "side-hidden-rule", "side-hidden-event", "side-other"].map((one) =>
      keys.includes(`screen.published.${one}`),
    );
  };
  assert.deepEqual(which({ to: "leg", finding: "lease", leg: 0 }), [true, false, false, false]);
  assert.deepEqual(which({ to: "determination", item: 0 }), [false, true, false, false]);
  assert.deepEqual(which({ to: "timeline", lane: "they_did", item: 0 }), [false, false, true, false]);
});

// canon:g2hjvc — The disclosure reaches one level, and says so
test("a case and its review copy say how far contradictions were looked for, and name the findings beneath its own, with none disclosed too", () => {
  const [lease] = stated().chain as unknown as readonly [{ readonly legs: readonly [Record<string, unknown>] }];
  const { version: _version, passages: _passages, ...leg } = lease.legs[0];
  const legOn = (target: object, rests: object = {}) => ({ ...leg, target, ...rests });
  const asked = "INQ-2026-0003-minutes";
  const minutes = { ...lease, key: "minutes", inquiry: asked, question: "Were minutes kept?" };
  const resting = (...legs: readonly object[]) => ({ ...lease, legs });
  const published = legOn(
    { kind: "published_case", case: "CASE-2025-0001-old", edition: 3, finding: "INQ-2025-0001-old" },
    { published: { address: "https://example.org/old" } },
  );
  const accepted = legOn(
    { kind: "imported_finding", imported: "IMP-2026-0001-pier", edition: 1, finding: "f1" },
    {
      accepted: {
        ...{ team: "Pier Watch", case: "CASE-9", edition: 1, address: "https://example.org/pier" },
        ...{ shownTheirs: true, recreated: "recreated", missing: [], unconfirmed: [], openIssues: [] },
        accepted: { by: ANA, at: AT_ONCE, reason: "We read it" },
      },
    },
  );
  const disclosed = {
    findings: ["lease"],
    standing: "not_shown",
    acknowledged: { by: ANA, at: AT_ONCE },
    publisherSays: null,
    sides: [{ at: { to: "leg", finding: "lease", leg: 0 }, says: "No vote." }],
  };
  const secret = reviewSecret({ project: "PROJ-1", grant: "GRANT-1", secret: "a/b" });
  const said = ["reach", "beneath", "unshown", "none"].map((one) => `screen.published.contradictions-${one}`);
  const [reach, below, unshown, none] = said as [string, string, string, string];
  for (const [chain, tells, names] of [
    [[lease], [], []],
    [[resting(legOn({ kind: "inquiry", inquiry: asked })), minutes], [below], ["Were minutes kept?"]],
    [[resting(published, accepted)], [below], ["INQ-2025-0001-old", "CASE-2025-0001-old", "Pier Watch", "f1"]],
    [[resting(legOn({ kind: "inquiry", inquiry: asked }))], [unshown], []],
  ] as const)
    for (const contradictions of [[disclosed], []]) {
      const facts = { chain, contradictions };
      const copy = yes(copied(facts).copy);
      for (const { keys, text } of [
        page(paged(bare(facts))),
        drawn(reviewCopy, { address: { secret }, readings: { copy } }),
      ]) {
        const told = [reach, ...tells, ...(contradictions.length === 0 ? [none] : [])];
        assert.deepEqual(
          keys.filter((key) => said.includes(key)),
          told,
        );
        const part = text.slice(text.indexOf(reach), text.indexOf("screen.published.lens"));
        for (const name of names) assert.ok(part.includes(name), name);
        assert.ok(!part.includes(asked));
      }
    }
});

// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
test("a document nothing outside vouches for says so, and one from an unnamed source says what is held back and why", () => {
  const { keys, text } = page(paged(whole()));
  for (const key of [
    "screen.published.self-attested",
    "screen.published.unnamed",
    "screen.published.knows-unsafe",
    "screen.published.supported-apart-not",
    "screen.published.no-timestamp",
    "screen.published.earlier-left-out",
  ])
    assert.ok(keys.includes(key), key);
  assert.ok(!keys.includes("screen.published.co-attested"));
  assert.ok(text.includes("No authority answered") && text.includes(shaOf("receipt")));
});

// canon:bas156 — Published case
test("the print of a case draws what it rests on, whom it names, and the findings beneath its own", () => {
  const plain = stated();
  const facts = {
    ...plain,
    chain: [...plain.chain, { ...plain.chain[0], key: "beneath", claim: "The Board met in private" }],
    people: [{ name: "Pat Doe", basis: "consent", cites: [] }],
  };
  const { text, keys } = page(paged(bare(facts)), { printing: true });
  for (const words of ["The Board met in private", "Pat Doe", "No vote was held.", "No authority answered"])
    assert.ok(text.includes(words), words);
  assert.ok(keys.includes("screen.published.beneath"));
});

// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
test("an edition named elsewhere says what has become of it, and one a document was destroyed in says so in its place", () => {
  const withdrawn = { ...STANDING, withdrawn: true };
  const { given, each } = paged(whole());
  const editions = [...given.editions, { ...given.editions[0], edition: 1, standing: withdrawn }];
  const head = page({ given: { ...given, editions }, each });
  assert.ok(head.keys.includes("public-docket.withdrawn"));
  const other = {
    in: { case: "CASE-2026-0002-other", edition: 1 },
    title: "Another case",
    claim: "x",
    opening: opening({ strength: strength("C", "C") }),
    standing: withdrawn,
    removed: null,
    laterMissing: null,
  };
  assert.ok(page(paged(whole(), {}, [other])).keys.includes("public-docket.withdrawn"));
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  const went = {
    at: AT_ONCE,
    is: "document_deleted",
    entry: 8,
    ground: "unlawful_to_hold",
    material: LETTER,
    reason: "x",
  };
  const caseFile = {
    ...given.caseFile,
    filesDeleted: [{ path: "materials/x/original", by: { case: CASE, entry: 8 } }],
  };
  const documentsTaken = [{ at: 0, deleted: { case: CASE, entry: 8 } }];
  const without = {
    ...given,
    caseFile,
    documentsTaken,
    edition: { ...given.edition, standing: { ...STANDING, stamps: [went] } },
  };
  const [before, after] = [page({ given, each }), page({ given: without, each })];
  assert.ok(after.text.includes(entryAddress({ case: CASE, entry: 8 })));
  const count = (keys: readonly string[], key: string) => keys.filter((one) => one === key).length;
  assert.equal(count(after.keys, "public-docket.unlawful_to_hold"), 2, "on the edition, and in the document's place");
  assert.ok(after.keys.includes("screen.published.deleted"));
  assert.ok(after.keys.includes("screen.published.files-deleted") && after.text.includes("materials/x/original"));
  assert.ok(before.text.includes(fileAt(shaOf("cleaned"))) && !after.text.includes(fileAt(shaOf("cleaned"))));
  // canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
  const removed = { by: [went], conclusions: "unchanged", next: 3 };
  const named = page(paged(whole(), {}, [{ ...other, standing: { ...STANDING, stamps: [went] }, removed }]));
  for (const key of ["public-docket.document_deleted", "publication.unchanged", "screen.published.removed-next"])
    assert.ok(named.keys.includes(key), key);
  assert.ok(named.text.includes(publicRead.publicPath({ at: "case", case: other.in.case as never, edition: 3 })));
  const last = page(paged(whole(), { removed: { ...removed, next: null } })).keys;
  assert.ok(last.includes("screen.published.removed-none"));
  const places = [{ at: { case: CASE, edition: 2 }, deletedBy: { case: CASE, entry: 8 } }];
  const { keys } = drawn(publishedCase, {
    address: { subject: CASE },
    memory: { held: { sha256: LETTER } },
    readings: {
      page: yes({ given, each }),
      held: yes({ ...HEAD, sha256: LETTER, found: "published", places, laterMissing: [] }),
    },
  });
  assert.ok(keys.includes("screen.published.file-was-here"));
  assert.ok(!keys.includes("screen.published.file-here"));
});

// canon:krb8v7 — A published case is revised only as a new edition
test("in a copy put back every page about a case, and a file held, says that something later may be missing", () => {
  const compare = { numbers: "to_compare", since: AT_ONCE };
  const lost = { numbers: "later_lost", edition: 3, entry: 4 };
  const at = { address: { subject: CASE } };
  const entry = {
    entry: 1,
    date: "2026-12-20",
    kind: "response_withdrawn",
    sha256: LETTER,
    key: "AAAA",
    publishedAt: AT_ONCE,
    delivered: "by_signer",
    takenBack: null,
    copyDeleted: null,
    says: {
      text: "{}",
      signature: "x",
      entry: {
        edition: 2,
        body: {
          kind: "response_withdrawn",
          shelf: "listed",
          withdrawn: "2026-12-19",
          says: "A response was withdrawn.",
        },
      },
    },
  };
  const lists = { matterStake: "stake_none", next: null, editions: [] };
  const listed = {
    case: CASE,
    title: "The harbor lease",
    newest: 2,
    publishedAt: AT_ONCE,
    standing: STANDING,
    firstReliedOn: null,
    matterStake: "stake_none",
  };
  const drawings = (laterMissing: object | null) => [
    page(paged(whole(), { laterMissing })),
    page(paged(whole(), { laterMissing }), { printing: true }),
    page(paged(whole(), { laterMissing }), { floor: { capture: "A", connection: null } }),
    drawn(publishedCase, { readings: { cases: yes({ ...HEAD, cases: [{ ...listed, laterMissing }], next: null }) } }),
    drawn(publicDocket, {
      ...at,
      readings: { docket: yes({ ...HEAD, ...lists, title: "The harbor lease", entries: [entry], laterMissing }) },
    }),
    drawn(publicDocket, {
      address: { subject: CASE, within: "1" },
      readings: { entry: yes({ ...HEAD, ...lists, entry, laterMissing }) },
    }),
  ];
  for (const [state, key] of [
    [compare, "public-docket.to_compare"],
    [lost, "public-docket.later_lost"],
  ] as const)
    for (const [i, { keys }] of drawings(state).entries()) assert.ok(keys.includes(key), `${key} ${i}`);
  for (const { keys } of drawings(null)) assert.ok(!keys.some((key) => /to_compare|later/.test(key)));
  // Nothing is said to be all there is where something may be missing.
  const bare = { ...HEAD, ...lists, title: "The harbor lease", entries: [], laterMissing: compare };
  const taken = { by: [{ is: "document_deleted" }], conclusions: "unchanged", next: null };
  for (const keys of [
    page(paged(whole(), { laterMissing: compare, removed: taken })).keys,
    drawn(publicDocket, { ...at, readings: { docket: yes(bare) } }).keys,
  ]) {
    assert.ok(keys.includes("screen.published.corrections-none-here"));
    for (const key of ["corrections-none", "removed-none"]) assert.ok(!keys.includes(`screen.published.${key}`), key);
  }
  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  assert.ok(drawings(null)[5]?.text.includes("2026-12-19"));
  const asked = (answer: object) =>
    drawn(publishedCase, {
      ...at,
      memory: { held: { sha256: LETTER } },
      readings: { page: yes(paged(whole())), held: yes({ ...HEAD, sha256: LETTER, ...answer }) },
    }).keys;
  const places = [{ at: { case: CASE, edition: 2 }, path: "x" }];
  assert.ok(asked({ found: "published", places, laterMissing: [CASE] }).includes("screen.published.file-later"));
  assert.ok(asked({ found: "not_published", putBackAt: AT_ONCE }).includes("screen.published.file-put-back"));
});

// canon:nh6ewp — The published form of an obligation-against-act finding
test("a determination that an act fell short of nothing says nothing of a cause", () => {
  const judged = (outcome: string) => {
    const act = { what: "The vote", named: ACT_NAMED, office: "Port Board", when: null, actedBy: [] };
    const norm = {
      title: "Charter",
      citedAs: "s. 1",
      portion: null,
      outcome,
      asked: { says: "Vote.", shownBy: [] },
      done: null,
    };
    const one = { act, norms: [norm], cause: "not_established", by: ANA, at: AT_ONCE, rests: [] };
    return page(paged(bare({ chain: [], determinations: [one] }))).keys;
  };
  assert.ok(judged("noncompliant").includes("screen.published.cause-not-established"));
  assert.ok(!judged("compliant").includes("screen.published.cause-not-established"));
});

const MINUTES = shaOf("the minutes");
const SAYS = "The contract is for $72,000. The documents show that the rule was not followed.";
const NAMED = {
  norm: "LAW-2026-0001-contracts",
  title: "Contracts",
  citedAs: "Code, section 12",
  portion: null,
  words: "No contract over $50,000 is signed before the council approves it.",
  heldIn: [],
  inForce: { answer: "in_force", because: "its own text" },
  binding: { answer: "binds", body: "the city", because: "it is the city's own law" },
  rows: [],
};
/** A rule that a case states an outcome of, a passage laid before one question and a record looked through for another. */
const ruled = (over: object = {}) => {
  const read = (words: string, text = "own") => ({
    passage: { document: LETTER, extent: { kind: "pdf-page", ref: "p. 3", page: 2 } },
    words,
    text,
  });
  const of = (as: string) => ({ document: LETTER, as, marks: [], copy: "B", had: "otherwise", dated: "2026-03-03" });
  const question = (key: string, asks: string, record: string | null = null) => ({
    question: key,
    asks,
    quotes: ["contract over $50,000"],
    kinds: [{ document: "contract", calls: "the signed contract" }],
    record,
    ways: [],
  });
  const reads = (key: string, is: string) => ({
    question: key,
    reads: is,
    shown: [],
    gave: [],
    outranked: [],
    brought: [],
    handed: [],
  });
  const look = {
    looked: "looked-1",
    listed: [
      {
        of: of("contract"),
        through: "whole",
        days: [{ day: "2026-02-24", read: read("meets on the 24th") }],
        year: null,
        begins: "2026-01-01",
        reaches: "2026-03-31",
      },
    ],
    held: [],
    terms: [{ term: "number", read: read("24-118") }],
  };
  const laid = {
    laid: "laid-1",
    of: of("contract"),
    shows: read("not to exceed $72,000", "machine"),
    day: null,
    votes: null,
    elsewhere: [],
    through: "whole",
    sums: { each: [{ read: read("$90,000"), said: "The price of another contract" }], through: "whole" },
  };
  // What the keeper of the record wrote, as the office handed it to the team.
  const had = { handed: { from: "the Harbour Clerk", on: "2026-03-11", agreed: true } };
  const kept = { ...laid, laid: "laid-2", of: { ...of("contract"), had }, sums: null };
  return {
    ...NAMED,
    list: { list: "contracts", version: 1, sha256: shaOf("the list") },
    part: { key: "vote", speaksOf: "the vote", notLookedAt: ["who signed", "its price"] },
    questions: [
      question("amount", "Is it over $50,000?"),
      question("vote", "Did the council approve it?", "the approved minutes"),
      question("notice", "Was notice given?"),
    ],
    answers: [
      { question: "amount", laid: [laid], looks: [], keeper: [] },
      { question: "vote", laid: [], looks: [look], keeper: [kept] },
    ],
    leftOut: [{ question: "vote", document: MINUTES, why: "another_act", says: "it is on another berth" }],
    by: {
      place: { profile: "port-ellery", sha256: shaOf("the place") },
      corrected: [],
      level: "city",
      act: { first: "2026-03-03", last: "2026-03-03" },
      actShownBy: [read("signed on March 3, 2026")],
      dated: [],
    },
    worked: { states: { is: "not_followed" }, reads: [reads("amount", "yes"), reads("vote", "no")] },
    says: SAYS,
    ...over,
  };
};
const ACT_NAMED = {
  ...{ kind: "signing", days: null, office: { name: "Port Board", numbers: [] }, concerned: [], parties: [] },
  ...{ within: null, rows: [], settles: false },
};
const acted = (rules: readonly object[] | undefined, over: object = {}) => ({
  determination: "DETR-2026-2k7m2p9qa3xtn6bw",
  act: {
    ...{ what: "The signing of the lease", named: ACT_NAMED, office: "Port Board", when: null },
    actedBy: ["Pat Doe"],
  },
  rests: [{ from: "this_case", finding: "lease" }],
  norms: [],
  ...(rules !== undefined && { rules }),
  cause: "not_established",
  effect: null,
  by: ANA,
  at: AT_ONCE,
  ...over,
});
const RULE_KEY = /^screen\.published\.(?:act|rule|against|list-corrected)/;

// canon:bas156 — Published case
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:nh6ewp — The published form of an obligation-against-act finding
test("a rule stands with Civicsmith's statement, what each question rests on and the team's word, and leads there from its finding", () => {
  const { againstOffice: _, ...found } = stated().chain[0] as unknown as Record<string, unknown>;
  const facts = { chain: [{ ...found, againstOffice: null }], determinations: [acted([ruled()])] };
  const over = { againstOffice: [{ finding: "lease", at: { determination: 0, norm: 0 }, as: "had_to_follow" }] };
  const value = paged(bare(facts), over);
  const { keys, text } = page(value);
  for (const key of [
    "against-had_to_follow",
    "against-cause_not_established",
    "rule-see",
    "rule-acted_by",
    "rule-read_by_machine",
    "rule-looked_not_held",
    "rule-nothing_laid",
    "rule-source_unnamed",
    "rule-sum_said",
    "rule-had_handed",
    "rule-left_out-another_act",
    "rule-teams_word",
    "rule-teams_word-handed",
    "rule-effect_not_stated",
    "rule-rests",
  ])
    assert.ok(keys.includes(`screen.published.${key}`), key);
  assert.equal(text.split(SAYS).length - 1, 2, "at the finding and at the rule, and the signed text is left out here");
  assert.ok(text.includes("the Harbour Clerk"));
  assert.ok(text.includes(fileAt(shaOf("the list"))) && text.includes(fileAt(shaOf("cleaned"))));
  const printed = page(value, { printing: true });
  assert.ok(!printed.text.includes('"details"') && printed.keys.includes("screen.published.rule-teams_word"));
  // With only findings of a strength shown the form stands whole, and nothing leads to a rule that isn't there.
  const part = page(value, { floor: { capture: "C", connection: "C" } });
  assert.ok(part.text.includes(SAYS));
  for (const key of ["rule-see", "rule-at", "act", "rule-of_rules"])
    assert.ok(!part.keys.includes(`screen.published.${key}`), key);
});

// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
test("a rule of which no outcome is stated says why by its fixed word, and one held back tells nothing more", () => {
  const of = (none: string, over: object = {}) =>
    page(paged(bare({ determinations: [acted([{ ...NAMED, none, ...over }])] }))).keys.filter((key) =>
      RULE_KEY.test(key),
    );
  const row = { requires: "a vote", did: null };
  for (const [none, over] of [
    ["no_list", { rows: [row] }],
    ["other_wording", {}],
    ["other_body", {}],
    ["other_citation", {}],
    ["overridden", { overriddenBy: ["Charter, section 3"] }],
    ["words_unread", { words: null, heldIn: [] }],
    ["unread", {}],
    ["removed", {}],
  ] as const)
    assert.ok(of(none, over).includes(`screen.published.rule-none-${none}`), none);
  assert.deepEqual(
    of("held_back").map((key) => key.replace("screen.published.", "")),
    [
      "acts",
      "rule-of_rules",
      "act",
      "rule-acted_by",
      "rule",
      "rule-none-held_back",
      "rule-words",
      "rule-force-in_force",
      "rule-binding-binds",
      "rule-set_by",
    ],
  );
});

// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
test("what was left out though it points the other way stands beneath its act and among what the case leaves out", () => {
  const { norm, title, citedAs, portion } = NAMED;
  const NOTHING = { rules: [], evidence: [], suggestions: [], events: [], ends: [], others: false, othersAside: false };
  const drawnBy = (left: object) =>
    page(paged(bare({ determinations: [acted([ruled()])], leftOut: { ...NOTHING, ...left } }))).keys.filter((key) =>
      /left_out_|rule-(?:part|whole)/.test(key),
    );
  const against = "screen.published.rule-left_out_against";
  const others = "screen.published.rule-left_out_others";
  const whole = "screen.published.rule-whole";
  assert.deepEqual(drawnBy({ rules: [{ at: 0, norm, title, citedAs, portion, part: null }] }), [
    ...[against, whole],
    ...[against, whole],
  ]);
  assert.deepEqual(drawnBy({ others: true }), [others]);
});

// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
test("a reason left out of what is opened of the project's thinking is said to be left out", () => {
  const one = { is: "ruled_out", text: "Did the board follow its charter?", by: ANA, at: AT_ONCE };
  const drawn = (why: unknown) => page(paged(bare({ thinking: [{ ...one, why }] })));
  const key = codeWord("case-document", "says_of_a_rule");
  assert.ok(drawn({ leftOut: "says_of_a_rule" }).keys.includes(key));
  const given = drawn("The minutes show it");
  assert.ok(given.text.includes("The minutes show it") && !given.keys.includes(key));
});

// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
test("a rule that a harm or a cure names stands there with the part it speaks of, or that it speaks of all of it", () => {
  const carried = { on: "2024-03-10", says: "It voted", shownBy: [], carriedBy: ANA, carriedAt: AT_ONCE };
  const [breach, curedBy] = [0, 1].map((determination) => ({ determination, norm: 0 }));
  const { keys, text } = page(
    paged(
      bare({
        determinations: [acted([ruled()]), acted([ruled({ part: null })])],
        outcomes: [
          { ...carried, is: "harm_addressed", consequence: "HARM-2026-2k7m2p9qa3xtn6bw", breach, how: null },
          { ...carried, is: "cure", breach, curedBy },
        ],
      }),
    ),
  );
  const times = (of: string) => keys.filter((key) => key === `screen.published.${of}`).length;
  assert.deepEqual([times("rule-part"), times("rule-whole")], [2, 1]);
  assert.ok(text.includes("the vote") && text.includes("who signed; its price"));
});

// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
test("a list corrected since is told beside the edition, at its rule and above, and one that isn't is told of nowhere", () => {
  const listsCorrected = [{ list: "contracts", version: 1, by: 3, why: ["It counted the day of the act."] }];
  const other = { list: "notice", version: 1, sha256: shaOf("another list") };
  const text = bare({ determinations: [acted([ruled(), ruled({ list: other })])] });
  const count = (over: object, memory: object = {}) =>
    page(paged(text, over), memory).keys.filter((key) => key === "screen.published.list-corrected").length;
  assert.equal(count({ listsCorrected }), 2);
  assert.equal(count({ listsCorrected }, { floor: { capture: "C", connection: "C" } }), 1);
  assert.equal(count({}), 0);
});

// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
// canon:krxpqp — A review copy, from outside
test("a draft whose rules aren't worked out says that they aren't drawn, covers a statement wherever it stands, and leads to no file", () => {
  const secret = reviewSecret({ project: "PROJ-1", grant: "GRANT-1", secret: "a/b" });
  const review = (determinations: unknown, againstOffice: readonly object[] = []) => {
    const { copy } = copied({ determinations });
    return drawn(reviewCopy, { address: { secret }, readings: { copy: yes({ ...copy, againstOffice }) } });
  };
  for (const none of [null, [acted(undefined)]]) {
    const { keys } = review(none);
    assert.ok(keys.includes("screen.published.rule-not-drawn"));
    assert.ok(!keys.some((key) => key.startsWith("screen.published.rule-none")));
  }
  const covered = "The contract is of ▮▮▮.";
  const place = { finding: "lease", at: { determination: 0, norm: 0 }, as: "had_to_follow" };
  const { keys, text } = review([acted([ruled({ says: covered })])], [place]);
  assert.ok(!keys.includes("screen.published.rule-not-drawn"));
  const above = text.slice(0, text.indexOf("screen.review-outside.all-fields"));
  assert.equal(above.split(covered).length - 1, 2);
  assert.ok(!text.includes("/public/files/"));
});

// canon:7xjzw9 — A published child names its parent and its siblings
test("a finding whose question was divided names the published questions beside it", () => {
  const [lease] = stated().chain;
  const dividedFrom = { parent: "not_published", siblings: ["INQ-2026-0002-other"], othersNotPublished: false };
  const { given, each } = paged(whole({ chain: [{ ...lease, dividedFrom }] }));
  const other = { in: { case: "CASE-2026-0002-other", edition: 1 }, title: "Another case", claim: "The other half" };
  const found = {
    ...HEAD,
    at: "finding",
    question: "INQ-2026-0002-other",
    published: [{ ...other, standing: STANDING, removed: null, laterMissing: null }],
  };
  const { text, keys } = page({ given, each: [each[0], yes({ ...found, next: null }), each[1]] });
  assert.ok(keys.includes("screen.published.divided-parent-not"));
  assert.ok(text.includes("The other half"));
});

// canon:yc0jhz — On screen the lens opens collapsed; in print it is always full
test("the case to print has nothing left to open, and says whether it is whole", () => {
  const folds = ({ text }: { readonly text: string }) => text.split('"details"').length - 1;
  const printed = page(paged(whole()), { printing: true });
  assert.ok(folds(page(paged(whole()))) > 0);
  assert.equal(folds(printed), 0);
  assert.ok(printed.keys.includes("screen.published.print-whole"));
  const part = page(paged(whole()), { printing: true, floor: { capture: "A", connection: null } });
  assert.ok(part.keys.includes("screen.published.print-part"));
});

test("a reader's minimum leaves out what falls below it, on either side, and what shows no grade there", () => {
  const strengths = [
    strength("A", "C"),
    strength("B", "B"),
    { ...strength("A", "A"), capture: { state: "undetermined", letter: null } },
  ];
  const value = paged(whole(), { findings: strengths.map((one) => opening({ strength: one })) });
  const { text } = page(value, { floor: { capture: "B", connection: "B" } });
  assert.deepEqual(
    [...text.matchAll(/"article-finding-(\d)"/g)].map(([, at]) => at),
    ["1"],
  );
});

/** A signature as `ssh-keygen -Y sign` makes one, and the key it is by. */
async function signed(message: Uint8Array): Promise<{ readonly key: string; readonly signature: string }> {
  const field = (given: string | Uint8Array): Buffer => {
    const its = Buffer.from(given as never);
    const size = Buffer.alloc(4);
    size.writeUInt32BE(its.length);
    return Buffer.concat([size, its]);
  };
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const raw = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
  const wire = Buffer.concat([field("ssh-ed25519"), field(raw)]);
  const said = [field(NS_RATIFY), field(""), field("sha512")];
  const over = Buffer.concat([Buffer.from("SSHSIG"), ...said, field(createHash("sha512").update(message).digest())]);
  const made = new Uint8Array(await crypto.subtle.sign("Ed25519", pair.privateKey, over));
  const version = Buffer.from([0, 0, 0, 1]);
  const its = field(Buffer.concat([field("ssh-ed25519"), field(made)]));
  const blob = Buffer.concat([Buffer.from("SSHSIG"), version, field(wire), ...said, its]).toString("base64");
  const lines = blob.match(/.{1,70}/g)?.join("\n");
  return {
    key: wire.toString("base64"),
    signature: `-----BEGIN SSH SIGNATURE-----\n${lines}\n-----END SSH SIGNATURE-----\n`,
  };
}

// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
test("the signature is checked over the text shown, this case and edition, and the edition's key", async () => {
  const { given } = paged(whole());
  const statement = caseRatifyStatement(CASE, 2, given.edition.sha256 as never);
  const { key, signature } = await signed(statement);
  const over = { over: "case", statement: new TextDecoder().decode(statement), namespace: NS_RATIFY, signature };
  const with_ = (edition: object, signatures: readonly object[] = [over]) =>
    checkSignature({ ...given, edition: { ...given.edition, key, ...edition }, signatures } as never);
  assert.equal(await with_({}), "fits");
  assert.equal(await with_({ document: { text: "another" } }), "text_differs");
  assert.equal(await with_({ edition: 3 }), "does_not_fit");
  assert.equal(await with_({ key: (await signed(statement)).key }), "does_not_fit");
  // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
  assert.equal(await with_({}, []), "cannot_tell");
});

// canon:cn9keg — The docket has three shelves
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
test("a docket keeps reactions apart, and takes a response only where one can be sent and once its sender was told how", () => {
  const entry = (n: number, body: object) => ({
    entry: n,
    date: "2026-09-20",
    kind: "reaction",
    sha256: LETTER,
    takenBack: null,
    copyDeleted: null,
    says: { text: "", signature: "", entry: { edition: 2, body } },
  });
  const captured = {
    sha256: LETTER,
    sealed: false,
    copy: null,
    origin: "o",
    grade: null,
    archived: "a",
    carried: false,
  };
  const from = { who: "other", name: "The Harbor Post" };
  const reaction = entry(1, {
    kind: "reaction",
    shelf: "reactions",
    from,
    received: "2026-09-20",
    summary: "s",
    captured,
  });
  const value = {
    ...HEAD,
    title: "The harbor lease",
    matterStake: "stake_none",
    entries: [reaction],
    editions: [],
    next: null,
    laterMissing: null,
  };
  const at = { address: { subject: CASE } };
  const readings = { docket: yes(value) };
  const { keys, acts } = drawn(publicDocket, { ...at, readings });
  assert.ok(keys.includes("screen.docket-public.reactions-say"));
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  const shows = (copyDeleted: object | null) => {
    const reply = { kind: "response", shelf: "listed", from, received: "2026-09-20" };
    const one = { ...entry(1, { ...reply, captured: { ...captured, carried: true } }), copyDeleted };
    return drawn(publicDocket, { ...at, readings: { docket: yes({ ...value, entries: [one] }) } }).text;
  };
  assert.ok(shows(null).includes(fileAt(LETTER)) && !shows({ by: 2, date: "2026-09-21" }).includes(fileAt(LETTER)));
  assert.ok(keys.includes("screen.docket-public.answer-go"));
  assert.deepEqual(acts, []);
  assert.ok(!drawn(publicDocket, { ...at, readings, offers: false }).keys.includes("screen.docket-public.answer"));
  const free = { bounds: { perSender: 5, inAll: 60, minutes: 60 }, inEffect: null };
  const door = {
    editions: [2],
    subjects: [],
    told: ["listed_whole"],
    bytesMax: 1,
    bounds: { claimed: free, unclaimed: free },
  };
  const answering = drawn(publicDocket, {
    ...at,
    readings: { ...readings, door: yes(door) },
    memory: { answering: true },
  });
  assert.deepEqual(answering.acts, [DOCKET_OPS.sendToDocket.name]);
  // canon:qvby4n — Whoever sends a response is told first that it will be listed, and that taking it back is told of too
  const sent = { receipt: "r", received: AT_ONCE };
  assert.ok(
    drawn(publicDocket, { ...at, readings, memory: { sent } }).keys.includes("docket-inbox.tell_us_to_take_back"),
  );
  // canon:3w96wr — A would-be knocker is told whenever a limit is in effect
  const other = { ...free.bounds, perSender: 7 };
  const bounds = { claimed: { ...free, bounds: other }, unclaimed: free };
  const { text } = drawn(publicDocket, {
    ...at,
    readings: { ...readings, door: yes({ ...door, bounds }) },
    memory: { answering: true },
  });
  assert.ok(text.includes('"sender":7') && text.includes('"sender":5'));
});

// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
// canon:zds795 — The statement of what was left out leads the review copy
test("a review copy is opened by what stands after its address's # alone, and leads with what is left out", () => {
  const link = { project: "PROJ-1", grant: "GRANT-1", secret: "a/b" };
  const secret = reviewSecret(link);
  const [path, after] = handedAddress("review_copy", secret).split("#");
  assert.equal(path, "/review");
  assert.deepEqual(readReviewSecret(decodeURIComponent(after ?? "")), link);
  assert.match(asks(reviewCopy, { secret }), /"grant":"GRANT-1"/);
  assert.equal(asks(reviewCopy, {}), "{}");
  assert.ok(drawn(reviewCopy, {}).keys.includes("screen.review-outside.no-link"));
  const { copy, evidence } = copied();
  const { keys, acts, text } = drawn(reviewCopy, { address: { secret }, readings: { copy: yes(copy) } });
  const first = (key: string): number => keys.indexOf(key);
  assert.ok(first("screen.review-outside.left-out") < first("screen.review-outside.missing"));
  assert.ok(first("screen.review-outside.missing") < first("screen.review-outside.draft"));
  // canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
  assert.ok(!keys.includes("screen.review-outside.missing-none"));
  assert.deepEqual(acts, [OPS.sendReading.name, OPS.sendReading.name]);
  assert.ok(!text.includes("GRANT-1"));
  // A part taken out was written, and what isn't in the copy is among what is missing from it.
  const gone = {
    ...copy.copy,
    statement: null,
    missing: { judged: "whole", missing: [], more: false },
    absent: ["relied_on"],
    removed: ["left_out"],
  };
  const less = drawn(reviewCopy, { address: { secret }, readings: { copy: yes({ ...copy, copy: gone }) } }).keys;
  for (const key of ["left-out-removed", "absent", "undrawn"])
    assert.ok(less.includes(`screen.review-outside.${key}`), key);
  for (const key of ["left-out-none", "missing-none"]) assert.ok(!less.includes(`screen.review-outside.${key}`), key);
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  const [finding] = evidence.findings as unknown as readonly { readonly key: string }[];
  const changed = { ...copy.copy, missing: gone.missing, evidence: { ...copy.copy.evidence, undrawn: [] } };
  for (const moved of [[], [finding?.key]]) {
    const one = { ...copy, copy: { ...changed, drawn: { ...changed.drawn, moved } } };
    const part = drawn(reviewCopy, { address: { secret }, readings: { copy: yes(one) } }).keys;
    const [said, none] = [
      part.includes("screen.review-outside.moved"),
      part.includes("screen.review-outside.missing-none"),
    ];
    assert.deepEqual([said, none], moved.length === 0 ? [false, true] : [true, false]);
  }
  // canon:n55d14 — Who may acknowledge the statement
  // What is covered is told, and nobody can say that they read a statement of which a sentence or an entry is covered whole.
  for (const [why, sent] of [
    ["contact", 2],
    ["not_shown", 1],
  ] as const) {
    const covered = [{ part: "left_out", place: { sentence: 0 }, why }];
    const one = { ...copy, copy: { ...copy.copy, covered } };
    const part = drawn(reviewCopy, { address: { secret }, readings: { copy: yes(one) } });
    assert.equal(part.acts.length, sent, why);
    assert.equal(part.keys.includes("screen.review-outside.left-out-covered"), sent === 1, why);
    assert.ok(part.keys.includes("screen.review-outside.covered") && part.keys.includes(`review-copies.${why}`), why);
  }
});
