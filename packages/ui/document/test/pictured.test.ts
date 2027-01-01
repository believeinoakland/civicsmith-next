// A photo on its own document's page; what is said of one that a member made; and a look at the source that isn't settled.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { UnreadItem } from "@civicsmith/intake-text";
import type { PhotoShown } from "@civicsmith/slice-renditions";
import { document } from "../src/document.ts";
import { AT, BROUGHT, drawn, yes } from "./drawing.ts";

const PHOTO: PhotoShown = {
  document: BROUGHT.document as PhotoShown["document"],
  checked: "unchecked",
  publicBy: null,
  marks: [],
  copy: { is: "unmarked" },
  uncoverable: null,
};
const page = (...items: readonly unknown[]) => yes({ items, next: null, standings: [] });
const KEYS = ["photo-jpeg-unread", "photo-not-shown"].map((key) => `screen.document.${key}`);

// canon:a91wgz — Document
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a photo stands on its own page, and one that can't be shown there says so and leads to its file", () => {
  /** How often the photo is drawn, once being in what a published photo covers; and what is said in its place. */
  const shown = (mediaType: string | null, unread: readonly UnreadItem[] = [], name = BROUGHT.name) => {
    const { keys, text } = drawn(
      { ...BROUGHT, mediaType, name },
      { readings: { photo: yes(PHOTO), unread: page(...unread) } },
    );
    return [text.split('"screen.document.photo-picture"').length - 1, KEYS.filter((key) => keys.includes(key))];
  };
  const refused = { of: "page", page: 0, why: "refused", refusal: "unsupported-jpeg-process", owed: false };
  assert.deepEqual(shown("image/jpeg"), [2, []]);
  assert.deepEqual(shown("image/jpeg", [refused as UnreadItem]), [1, ["screen.document.photo-jpeg-unread"]]);
  assert.deepEqual(shown(null, [], "pier.JPG"), [2, []]);
  assert.deepEqual(shown("image/heic"), [1, ["screen.document.photo-not-shown"]]);
});

// canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
test("nobody is sent to the publisher of what a member made", () => {
  const says = (rests: string) => {
    const { keys } = drawn({ ...BROUGHT, grade: { ...BROUGHT.grade, letter: "C", rests } });
    return ["vouch-not", "vouch-not-made"].map((key) => keys.includes(`screen.document.${key}`));
  };
  assert.deepEqual(
    [says("member"), says("in_person")],
    [
      [true, false],
      [false, true],
    ],
  );
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
// canon:y353p0 — Alive means live: what changes shows promptly, unless the update would disrupt the member
test("a look whose find isn't settled is said to be so, and after Look now the source's standing is asked again", () => {
  const held = { ...BROUGHT, address: "https://city.example/rules.pdf" };
  const looked = (found: object) =>
    drawn(held, {
      readings: {
        document: yes({ given: held, each: [page()] }),
        watches: page({
          ...{ watch: "WATCH-1", project: null, running: { runs: true } },
          last: { at: AT, flagged: false, found },
        }),
      },
    });
  const [waiting, same] = [
    looked({ found: "waiting", for: "reading", since: AT }),
    looked({ found: "unchanged", by: "same_bytes" }),
  ];
  const unchanged = codeWord("operations", "unchanged");
  const said = ({ keys }: typeof waiting) =>
    ["screen.document.look-waiting", unchanged].map((key) => keys.includes(key));
  assert.deepEqual(
    [said(waiting), said(same)],
    [
      [true, false],
      [false, true],
    ],
  );
  waiting.acts.get("check_now")?.then?.({ written: null });
  assert.deepEqual(waiting.kept, [{ lookedNow: true }]);

  const isLive = (lookedNow: boolean) => {
    const address = { subject: held.document, within: null, secret: null };
    const asks = document.asks(address, { ...document.memory, lookedNow }, null, null, () => 0);
    return [asks.document, asks.watches].map((ask) => JSON.stringify(ask).includes('"live":true'));
  };
  assert.deepEqual(
    [isLive(false), isLive(true)],
    [
      [false, false],
      [true, true],
    ],
  );
});
