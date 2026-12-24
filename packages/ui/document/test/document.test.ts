// What these screens say and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import * as acquisition from "@civicsmith/intake-acquisition";
import * as capture from "@civicsmith/intake-capture";
import * as sources from "@civicsmith/intake-sources";
import * as content from "@civicsmith/slice-content";
import * as contradiction from "@civicsmith/slice-contradiction";
import * as inquiry from "@civicsmith/slice-inquiry";
import { actsIn, keysIn, misnamed, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { document } from "../src/document.ts";
import { OPS } from "../src/ops.ts";

const MEMBER = {
  member: "ana",
  active: true,
  administrator: false,
  founder: false,
  capabilities: ["contribute"],
  expertise: [],
  cover: null,
};
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const refused = (code: string): Reading<never> => ({ is: "refused", refusal: { code }, op: null });
const WAITING: Reading<never> = { is: "waiting" };

type Given = { readonly memory?: object; readonly readings?: Readonly<Record<string, Reading<never>>> };
/** A screen as it stands with what is given, by the words it says and the acts it offers; and all it is made of, as text. */
function drawn<R, M>(screen: Screen<R, M>, { memory, readings = {} }: Given = {}) {
  const view = screen.draw({
    address: { subject: "INFO-1", within: null, secret: null },
    beside: null,
    me: MEMBER,
    // What a test doesn't give is still being asked for.
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? WAITING }),
    memory: { ...screen.memory, ...memory },
    remember: () => {},
    offers: () => true,
    go: () => {},
    print: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    choose: () => {},
    device: { own: false, left: null },
    team: null,
  } as unknown as ScreenView<R, M>);
  return { keys: keysIn(view) as readonly string[], acts: actsIn(view), text: JSON.stringify(view) };
}

const AT = "2026-10-04T16:12:00.000Z";
const HELD = {
  document: "INFO-1",
  capture: "3b9f4c1e7b02c210",
  bytes: 1,
  uncaptured: null,
  name: "policy.pdf",
  mediaType: null,
  note: null,
  address: "https://city.example/policy.pdf",
  addressCut: false,
  entered: AT,
  state: "verified",
  setAside: null,
  weighing: { classification: "fact", criticality: "crucial", by: "ana" },
  grade: {
    letter: "B",
    rests: "fetched",
    by: null,
    coAttested: false,
    owed: ["timestamp"],
    lowered: false,
    unprotected: false,
    gap: "no_replayable_archive",
  },
  page: null,
  source: null,
  heldFrom: null,
  limitedTo: null,
  cutFrom: null,
  servedWith: null,
  redactedFrom: null,
  redacted: null,
  repeats: null,
  repeatedBy: 0,
};
const holding = (over: object = {}, ...each: readonly Reading<never>[]) => yes({ given: { ...HELD, ...over }, each });
const TEXT = {
  document: "INFO-1",
  state: { text: "read", complete: "partial", picturesUnread: false, onlyPictures: false, overLimit: false },
  releases: [],
  better: [],
  again: null,
  reading: null,
};
const unit = (page: number, text: string, over: object = {}) => ({
  unit: page + 1,
  kind: "body",
  says: "document",
  place: { kind: "pdf-page", ref: `page ${page + 1}`, page },
  text,
  lead: "",
  hidden: false,
  producers: [],
  machineRead: false,
  ...over,
});
const words = (...items: readonly object[]) => yes({ items, next: null, stillReading: false, releases: [] });
const page = (...items: readonly unknown[]) => ({ items, next: null });

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is asked for by its own name", () => {
  const ops = { ...acquisition, ...capture, ...sources, ...content, ...contradiction, ...inquiry };
  assert.deepEqual(misnamed(OPS, ops as unknown as Parameters<typeof misnamed>[1]), []);
});

// canon:a91wgz — Document
test("words a machine read are labeled so, and the document's own are not", () => {
  const reading = (...units: readonly object[]) =>
    drawn(document, { readings: { document: holding(), text: yes(TEXT), words: words(...units) } }).keys;
  const [own, machine] = [unit(0, "Its own."), unit(0, "Read off a picture.", { unit: 9, machineRead: true })];
  assert.ok(!reading(own).some((key) => key.startsWith("screen.document.machine-read")));
  assert.ok(reading(machine).includes("screen.document.machine-read-says"));
  assert.equal(reading(own, machine).filter((key) => key === "screen.document.machine-read").length, 1);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a page with no words says why, and shows none of the next page's", () => {
  const { keys, text } = drawn(document, {
    memory: { page: 6 },
    readings: {
      document: holding(),
      text: yes(TEXT),
      words: words(unit(7, "Words of page eight.")),
      unread: yes(page({ of: "page", page: 6, why: "no-ocr-worker", refusal: null, owed: true })),
    },
  });
  assert.equal(keys.filter((key) => key === codeWord("acquisition", "no-ocr-worker")).length, 2);
  assert.ok(!text.includes("Words of page eight."));
});

// canon:gh4hs4 — A captured page's outbound links are evidence, never blanked and never left live
test("a link out of the record opens only from the warning that the member is about to leave it", () => {
  const link = {
    index: 3,
    written: "https://elsewhere.example/a",
    address: "https://elsewhere.example/a",
    partition: "deferred",
    refused: null,
    furniture: { furniture: false, basis: null, by: null, at: AT },
    target: null,
    verdict: null,
  };
  const at = (leaving: number | null, over: object = {}) =>
    drawn(document, {
      memory: { leaving },
      readings: { document: holding(), links: yes({ given: page({ ...link, ...over }), each: [] }) },
    });
  const live = '"href":"https://elsewhere.example/a"';
  assert.ok(at(null).keys.includes("screen.document.none-held") && !at(null).text.includes(live));
  assert.ok(at(3).keys.includes("screen.document.leaving-says") && at(3).text.includes(live));
  assert.ok(!at(3, { address: "data:text/html,hello" }).text.includes('"href":"data:'));
});

// canon:02fp31 — See the versions the record holds of one address
test("two copies stand beside each other, the earlier first, with the words that only one has marked", () => {
  const version = (id: string, at: string) => ({
    document: id,
    capture: "c",
    at,
    last: at,
    by: "publisher",
    cut: false,
    repeats: null,
  });
  const versions = yes(page(version("INFO-1", AT), version("INFO-2", "2026-09-14T16:00:00.000Z")));
  const { text } = drawn(document, {
    memory: { view: "copies", against: { document: "INFO-2", earlier: true } },
    readings: {
      document: holding({}, versions),
      text: yes(TEXT),
      words: words(unit(0, "Closed when the crew is done and a supervisor confirms it.")),
      otherWords: words(unit(0, "Closed when the crew is done.")),
    },
  });
  assert.match(text, /"tag":"ins".{0,120}" and a supervisor confirms it"/);
  assert.ok(!text.includes('"tag":"del"'));
  assert.ok(text.indexOf("screen.document.the-other-copy") < text.lastIndexOf('screen.document.this-copy"'));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("what could not be read of a document is never said to be none", () => {
  const failed = refused("failed");
  const piece = {
    address: "A1",
    place: { kind: "pdf-page", ref: "page 1", page: 0 },
    madeBy: "member",
    stale: false,
    current: true,
    standing: { axis: "capture", mayClaim: "B" },
    useLimit: null,
    heldFrom: null,
  };
  const { keys } = drawn(document, {
    readings: {
      document: holding({}, failed),
      text: failed,
      resting: failed,
      links: failed,
      arrivals: failed,
      pieces: yes({ given: page(piece), each: [failed] }),
    },
  });
  for (const none of ["cited-by-none", "no-links", "no-arrivals", "only-version", "passages-none"])
    assert.ok(!keys.includes(`screen.document.${none}`), none);
  assert.ok(keys.includes("screen.document.marks-unread"));
});

// canon:6nq9zr — A stale mark, a qualifier and a tension are read wherever the side is shown, and never written onto it
test("a passage shows each mark that stands on it, and of a side the member can't see no way to it", () => {
  const marked = (mark: object) =>
    drawn(document, {
      readings: {
        document: holding(),
        pieces: yes({
          given: page({
            address: "A1",
            place: { kind: "document", ref: "the document" },
            madeBy: "member",
            standing: { axis: "capture", mayClaim: null },
            useLimit: null,
            heldFrom: null,
          }),
          each: [yes([{ marks: [{ candidate: "CTD-1", ...mark }], more: false }])],
        }),
      },
    }).keys;
  assert.ok(marked({ mark: "in_tension" }).includes("screen.document.see-both"));
  const unseen = marked({ mark: "unseen", project: "PROJ-1" });
  assert.ok(unseen.includes(codeWord("contradiction.side-mark.mark", "unseen")));
  assert.ok(!unseen.includes("screen.document.see-both"));
});

// canon:a91wgz — Document
test("a document held out of use says why and shows no words, and one kept to projects says who sees it", () => {
  const { keys } = drawn(document, {
    readings: {
      document: holding({ heldFrom: "awaiting_scan", limitedTo: ["PROJ-1"], state: "collected" }),
      text: yes({
        ...TEXT,
        state: { text: "held", why: "awaiting_scan", since: AT, limit: null, next: [] },
      }),
      words: refused("document_not_in_use"),
    },
  });
  for (const key of ["not-in-use", "collected", "limited", "nothing-to-read"])
    assert.ok(keys.includes(`screen.document.${key}`), key);
});
