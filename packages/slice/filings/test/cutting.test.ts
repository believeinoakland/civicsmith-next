// Finding a passage in the text of a letter that was sent, and cutting it out of that alone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Blank, bared, bareWords, cutOut, located, type Place, passageMark } from "../src/cutting.ts";

const SECRET = "a secret of this copy";
const placed = (words: string, is: "goes" | "gone" | "stays" = "goes"): Place => {
  const bare = bareWords(words);
  const known = { length: bare.length, digest: passageMark(bare, SECRET), secret: SECRET };
  return is === "stays" ? { ...known, is } : { ...known, is, of: "inf_x" as never };
};
/** What is left of a document, `<gone>` where a passage was. */
const left = (document: string, blank: Blank, own = [blank.before, blank.after], days: string[] = []): string => {
  const found = located(bared(document), [blank], own, days)?.found ?? assert.fail("a text too long");
  return cutOut(bared(document), found)
    .map((part) => (typeof part === "string" ? part : "<gone>"))
    .join("");
};

const LAW =
  "Government Code section 7920.000 and the sections that follow it, called the California Public Records Act";
const PASSAGE = `On the third of May the clerk wrote that no record of the meeting was kept, and that under ${LAW} nobody had to say so to those who had asked for it in writing twice before.`;
const HEAD = "The Port Watch, 3 Main Street";
const before = `Dear Clerk,\nWe ask under ${LAW}, for what follows.\n\nYou said: `;
const after = "\nPlease answer within ten days.\nThe Port Watch";
const LETTER: Blank = { before, places: [placed(PASSAGE)], after };

// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
test("a passage goes whole though the letter's own words share some of it, and those stay", () => {
  const page = "\nPage 2 of 3, The Port Watch\n";
  for (const head of ["", page])
    assert.equal(
      left(`${HEAD}\n${before}${head}${PASSAGE}${after}`, LETTER),
      `${HEAD}\n${before}${head}<gone>${after}`,
    );
  const broken = PASSAGE.replace(" no record", `${page}no record`);
  assert.equal(
    left(`${HEAD}\n${before}${broken}${after}\n\nDear Mayor: ${PASSAGE} Goodbye.`, LETTER),
    `${HEAD}\n${before}<gone>${page}${after}\n\nDear Mayor: <gone> Goodbye.`,
  );
  const theirs = `Office under ${LAW}, 12 Main Street\n`;
  const short: Blank = { before: "You said: ", places: [placed(PASSAGE)], after: "\nYours" };
  assert.equal(left(`${theirs}You said: ${PASSAGE}\nYours`, short), `${theirs}You said: <gone>\nYours`);
  const other = `Whoever asks under ${LAW} is told that nothing is there, said the mayor.`;
  const both = { ...short, places: [placed(PASSAGE), placed(other, "stays")] };
  assert.equal(left(`You said: ${PASSAGE} ${other}\nYours`, both), `You said: <gone> ${other}\nYours`);
});
test("a little of a passage that stands by itself goes where the rest of it isn't found, and stays where it is", () => {
  const little = PASSAGE.slice(-90, -5);
  assert.ok(3 * bareWords(little).length < bareWords(PASSAGE).length);
  const rewritten = `${HEAD}\n\nTo the clerk. Among other things we were told: ${little} We disagree with all of it.`;
  const cut = left(rewritten, LETTER);
  assert.ok(cut.includes("<gone>") && !cut.includes("asked for it"), cut);
  const both = `${before}${PASSAGE}${after}\n\nFrom the rules of the council: ${little} So it says.`;
  assert.equal(left(both, LETTER), both.replace(PASSAGE, "<gone>"));
  // Where it can't be told how far the passage reaches, that is said.
  const [place] = LETTER.places;
  const unsure = (text: string) => located(bared(text), [LETTER], [before, after], [])?.unsure;
  assert.deepEqual([unsure(rewritten), unsure(both)], [[place], []]);
});
test("a passage that a break of any length parts goes whole, also a word of it past the break, and all of the break stays", () => {
  const notes = Array.from({ length: 30 }, (_, one) => `Note ${one}: what the City said of seat ${one * 7919}`);
  const page = `\n${notes.join("\n")}\n`;
  const short = "No lease was published.";
  for (const [says, follows] of [
    [PASSAGE, after],
    [PASSAGE, ""],
    [short, after],
  ] as const) {
    const blank: Blank = { before, places: [placed(says)], after: follows };
    const words = says.split(" ");
    for (const at of [1, Math.floor(words.length / 2), words.length - 1]) {
      const broken = `${words.slice(0, at).join(" ")}${page}${words.slice(at).join(" ")}`;
      assert.equal(left(`${before}${broken}${follows}`, blank), `${before}<gone>${page}${follows}`, `${at} of ${says}`);
    }
  }
});
test("each place of a passage goes whole, though breaks part several of them, or it isn't quite as it was", () => {
  const page = (of: number) =>
    `\n${Array.from({ length: 30 }, (_, one) => `Note ${one + of}: what the City said of seat ${(one + of) * 7919}`).join("\n")}\n`;
  const broken = (says: string, at: number, by: string) => {
    const space = says.indexOf(" ", at);
    return `${says.slice(0, space)}${by}${says.slice(space + 1)}`;
  };
  // Two blanks have it, and an exhibit says it again within a line, each on two pages.
  const short = "The lease was never put out to bid, we were told in May.";
  for (const says of [short, PASSAGE]) {
    const between = "\nAnd the mayor said: ";
    const blanks: Blank[] = [
      { before, places: [placed(says)], after: between },
      { before: between, places: [placed(says)], after },
    ];
    const text = (one: string, two: string, three: string) =>
      `${before}${one}${between}${two}${after}\n\nThe clerk wrote: ${three} So it stands.`;
    const given = bared(text(broken(says, 20, page(0)), broken(says, 12, page(50)), broken(says, 8, page(90))));
    const found = located(given, blanks, [before, between, after], [])?.found ?? [];
    const kept = cutOut(given, found).map((part) => (typeof part === "string" ? part : "<gone>"));
    assert.equal(kept.join(""), text(`<gone>${page(0)}`, `<gone>${page(50)}`, `<gone>${page(90)}`));
  }
  // Over three pages, all that stands on them stays.
  const long = Array.from({ length: 40 }, (_, one) => `Seat ${one} was let for ${one * 7919} dollars`).join(". ");
  const pages = broken(broken(long, 900, page(50)), 300, page(0));
  const three: Blank = { before, places: [placed(long)], after };
  assert.equal(left(`${before}${pages}${after}`, three), `${before}<gone>${page(0)}${page(50)}${after}`);
  // A letter that isn't there any more is no letter of the words before it.
  const one: Blank = {
    before,
    places: [placed("Statement somebody notice released budget school. Told sent.")],
    after,
  };
  const says = "Statement somebody notice eleased budget school. Told sent.";
  assert.equal(left(`${before}${says}${after}`, one), `${before}<gone>${after}`);
  const again = `${before}${PASSAGE}${after}\n\nThe clerk: ${PASSAGE.replace("Records", "Recrds").replace("meeting", "meting")} So it stands.`;
  assert.equal(left(again, LETTER), `${before}<gone>${after}\n\nThe clerk: <gone> So it stands.`);
});
test("a passage goes from where it stands once more too, changed, misread or parted there, and nothing beside it does", () => {
  const notes = `\n${Array.from({ length: 30 }, (_, one) => `Note ${one}: what the City said of seat ${one * 7919}`).join("\n")}\n`;
  const said = "The lease was never put out to bid, we were told in May.";
  const cases: readonly (readonly [says: string, again: string, left?: string])[] = [
    // One of a few lines, with a letter changed, gone or put in on each.
    [
      PASSAGE,
      PASSAGE.replace("clerk", "clark").replace("Code", "Coed").replace("called", "caled").replace("asked", "askked"),
    ],
    // One of a line, and one with a letter more in a word near its end.
    [said, said.replace("lease", "leese")],
    [said, said.replace("told", "tolled")],
    // One of under 32 letters, parted by more than a page's foot.
    ["No lease was published in May.", `No lease was${notes}published in May.`, `<gone>${notes}`],
  ];
  for (const [says, again, rest = "<gone>"] of cases) {
    const text = (one: string, two: string) => `${before}${one}${after}\n\nThe clerk wrote to us: ${two} So it stands.`;
    assert.equal(left(text(says, again), { before, places: [placed(says)], after }), text("<gone>", rest), again);
  }
  // Twice within a few lines, the first with a letter gone near its end and the second changed near its beginning.
  const near = (one: string, two: string) => `${before}${one}${after}\nIt was so: ${two} Yours`;
  const blank: Blank = { before, places: [placed(said)], after };
  assert.equal(
    left(near(said.replace("told", "tld"), said.replace("lease", "leases")), blank),
    near("<gone>", "<gone>"),
  );
  // A page's head before it stays, though something is written into its first line.
  const head = "\nPage 2 of 3, The Port Watch\n";
  const written = PASSAGE.replace("the clerk", "the clerk (or somebody of the office)");
  assert.equal(left(`${before}${head}${written}${after}`, LETTER), `${before}${head}<gone>${after}`);
});
test("of what a machine read it is said where some of a passage may stand misread, and a text that repeats without end is given up", () => {
  const said = "The lease was never put out to bid, we were told in May.";
  const place = placed(said);
  const read = (text: string, isRead: boolean) =>
    located(bared(text), [{ before, places: [place], after }], [before, after], [], isRead);
  const exhibit = Array.from({ length: 12 }, (_, one) => `Seat ${one * 7919} was let that year`).join(". ");
  const clean = `${before}${said}${after}\n\n${exhibit}`;
  assert.deepEqual(read(clean, true)?.unsure, []);
  // Its own words were read badly, and there is more than those say.
  const poor = clean.replace("Dear Clerk", "Daer C1erk").replace("answer", "answar").replace("follows", "fo11ows");
  assert.deepEqual([read(poor, true)?.unsure, read(poor, false)?.unsure], [[place], []]);
  // The first line of it once more, the rest being lost at the foot of a page: in typed text that may be a name alone.
  const cut = `${before}${PASSAGE}${after}\n\n${exhibit}\n${PASSAGE.slice(0, 45)}`;
  const once = (isRead: boolean) => {
    const got = located(bared(cut), [LETTER], [before, after], [], isRead);
    return [got?.found.length, got?.isSomeLeft];
  };
  assert.deepEqual(
    [once(true), once(false)],
    [
      [2, false],
      [1, true],
    ],
  );
  const same: Blank = { before, places: [placed("a".repeat(300))], after };
  assert.equal(located(bared(`${before}${"a".repeat(200_000)}${after}`), [same], [before, after], []), null);
});
test("where a passage was taken out by hand, or cut short, a line it shares with each page stays on them all", () => {
  const foot = "City of Oakland Agenda Report for the Regular Meeting of the Council held at the Hall";
  const passage = `${PASSAGE} ${foot} and nothing more would be said of it by anybody at the desk in all the years to come.`;
  const blank: Blank = { before, places: [placed(passage)], after };
  const pages = [1, 2].map((one) => `\nPage ${one} says ${one * 104_729} and more\n${foot} ${one}\n`).join("");
  const rewritten = `Dear Clerk,\nWe ask for something else.\nThe Port Watch${pages}`;
  assert.equal(left(rewritten, blank), rewritten);
  // Two that are left of it in one line are no line that stands there twice.
  const two = `They told us: ${passage.slice(0, 90)}, and much more of the kind besides, which we leave out here: ${passage.slice(-90)}`;
  const cut = left(`Dear Clerk,\n${two}\nBye`, blank);
  assert.ok(!cut.includes("of May the clerk") && !cut.includes("at the desk"), cut);
  const shorter = left(`${before}${passage.slice(0, 150)}${after}${pages}`, blank);
  assert.equal(shorter.replace(/\s*<gone>\s*/, "<gone>"), `${before}${after}${pages}`.replace(/ \n/, "<gone>"));
});
test("a line that a passage has and hundreds of pages have too stays on those, and is looked through at once", () => {
  const foot = "City of Oakland Agenda Report for the Regular Meeting of the Council Item 12";
  const says = Array.from({ length: 90 }, (_, one) => `Item ${one} was put off for the ${one * 7919}th time`).join(
    ". ",
  );
  const pages = Array.from({ length: 300 }, (_, one) => `\nPage ${one} says ${one * 104_729}\n${foot}`).join("");
  const passage = `${says} ${foot} ${says.slice(100, 900).trim()}`;
  const blank: Blank = { before: "You said: ", places: [placed(passage)], after: ". Goodbye now" };
  const since = Date.now();
  assert.equal(left(`You said: ${passage}. Goodbye now${pages}`, blank), `You said: <gone>. Goodbye now${pages}`);
  assert.ok(Date.now() - since < 10_000);
});
test("brackets of the letter's own that hold the day of a removal are no note of one", () => {
  const gone: Blank = { before: "You said: ", places: [placed(PASSAGE, "gone")], after };
  const copy = (said: string) => `[Seen on 2026-12-27]\nYou said: ${said}${after}`;
  assert.equal(left(copy("[Removed on 2026-12-27.]"), gone, undefined, ["2026-12-27"]), copy("<gone>"));
});
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
test("nothing that a passage is known by is told by the words alone, or by a sum that others' words give away", () => {
  const sums = (secret: string) =>
    (passageMark(bareWords(PASSAGE), secret).match(/.{23}/g) ?? []).map((one) => one.slice(0, 7));
  assert.ok(sums(SECRET).every((one, at) => one !== sums("another")[at]));
  // As they would be bare, no more than the prime they are of.
  assert.ok(sums(SECRET).some((one) => Number.parseInt(one, 16) > 67_108_859));
});
