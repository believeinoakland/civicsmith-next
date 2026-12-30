// The program a stranger runs: what it reads, what it says and how it ends.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { writeCaseDocument } from "@civicsmith/slice-case-document";
import { fixedWords } from "@civicsmith/slice-case-words";
import { writeOpening } from "@civicsmith/slice-seal-format";
import { type CheckerWords, type ProgramHost, runProgram } from "../contract.ts";
import { openingOf } from "./openings.ts";
import {
  at,
  calculated,
  calculation,
  caseOf,
  determined,
  finding,
  instant,
  MINUTES,
  MINUTES_ID,
  OWNER,
  pack,
  plain,
  STRANGER,
  tampered,
  utf8,
  withLens,
  workbook,
  zip,
} from "./support.ts";

/** Each key's words are the key itself, with every value it could be filled with, so a test reads codes. */
const PLACES = [
  "file",
  "path",
  "name",
  "finding",
  "leg",
  "wanted",
  "origin",
  "over",
  "why",
  "statement",
  "statements",
  "on",
  "of",
  "line",
  "record",
  "determination",
  "manifest",
];
const WORDS = new Proxy({} as CheckerWords, {
  get: (_, key) => `[${String(key)}${PLACES.map((name) => ` ${name}={${name}}`).join("")}]`,
});
const packed = await pack(calculated(calculation(), workbook()));
const doc = calculated(calculation(), workbook());
const [whole] = packed.parts as readonly [Uint8Array];
const ORIGINAL = at({ is: "original", material: MINUTES });

type Files = Readonly<Record<string, Uint8Array | string>>;
async function run(args: readonly string[], files: Files = {}) {
  const printed: string[] = [];
  const asked: string[] = [];
  const held: Files = { "case.zip": whole, ...files };
  const host: ProgramHost = {
    open: async (path) => {
      asked.push(path);
      const file = held[path];
      return file === undefined ? null : typeof file === "string" ? utf8(file) : file;
    },
    print: (text) => void printed.push(text),
  };
  const status = await runProgram(args, host, WORDS);
  const text = printed.join("");
  return { status, text, lines: text.split("\n"), asked };
}

// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
test("a sound case ends 0, each finding first, and always says the limit, the keys and the docket", async () => {
  const { status, lines, text, asked } = await run(["case.zip"]);
  assert.equal(status, 0);
  assert.match(lines[0] ?? "", /^lease: \[result\.recreated .*\[role\.relied_on .*\[bar\.meets/);
  assert.match(lines[1] ?? "", /^dredging: \[result\.recreated .*\[role\.supporting/);
  assert.match(lines[2] ?? "", /^CALC-2026-0001-lease-share: \[result\.recreated /);
  assert.match(lines[3] ?? "", /^CALC-2026-0002-by-sheet: \[result\.recreated_in_part/);
  // canon:renb8p — Recreating is not endorsing
  assert.ok(text.includes("Recreating is not endorsing"));
  for (const key of ["keys.not_given", "docket", "unconfirmed.key_not_compared", "not_judged.counsel_matter"])
    assert.ok(text.includes(`[${key} `), key);
  assert.deepEqual(asked, ["case.zip"]);
});

test("a case that differs, or lacks something, ends 1 and says what and where; a supplied file completes it", async () => {
  const [missing] = tampered(packed, { [ORIGINAL]: null }) as readonly [Uint8Array];
  const lacking = await run(["part.zip"], { "part.zip": missing });
  assert.equal(lacking.status, 1);
  assert.ok(lacking.text.includes(`lease: [missing.file_missing file=- path=${ORIGINAL}`));
  assert.ok(lacking.text.includes(`wanted=${MINUTES}`));
  const supplied = await run(["part.zip", "--document", "minutes.pdf"], {
    "part.zip": missing,
    "minutes.pdf": "%PDF the minutes",
  });
  assert.equal(supplied.status, 0);
  const [altered] = tampered(packed, { [ORIGINAL]: "other" }) as readonly [Uint8Array];
  const differing = await run(["part.zip", "--document", "x"], { "part.zip": altered, x: "x" });
  assert.equal(differing.status, 1);
  assert.ok(differing.text.includes("lease: [differs.file_altered"));
  assert.ok(differing.text.includes("[supplied.matches_nothing file=x"));
});

// canon:zx7qjw — A determination rests on published, held or accepted findings
test("an edition a determination rests on is told by its place and its manifest, and refuses nothing", async () => {
  const judged = await pack(caseOf({ determinations: [determined] }));
  const { status, text } = await run(["j.zip"], { "j.zip": judged.parts[0] as Uint8Array });
  assert.equal(status, 0);
  assert.match(text, /\[unconfirmed\.determined_edition_not_checked .* on=2 .* determination=1 /);
  const { manifest } = determined.rests[1].published;
  assert.match(text, new RegExp(`\\[rests_on\\.determined .* on=2 .* determination=1 manifest=${manifest}`));
});

// canon:bcw5xd — Where another team's case judges the same act by the same norm, the two sets of answers stand side by side
test("another case's document given beside is compared by its acts, and one that isn't one ends 2", async () => {
  const beside = { "other.md": writeCaseDocument(doc) };
  const { status, text } = await run(["case.zip", "--other", "other.md"], beside);
  assert.equal(status, 0);
  assert.ok(text.includes("[acts.none_same "));
  const not = await run(["case.zip", "--other", "x.md"], { ...beside, "x.md": "not a case" });
  assert.equal(not.status, 2);
  assert.ok(not.text.includes("[program.case_not_read file=x.md"));
});

test("a case with no finding never ends 0", async () => {
  const empty = await pack({ ...caseOf(), chain: [], findings: [] });
  assert.equal((await run(["e.zip"], { "e.zip": empty.parts[0] as Uint8Array })).status, 1);
});

// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
test("what could not be checked ends 2, and a signed page that is not what its facts say ends 1", async () => {
  assert.equal((await run(["no.zip"], { "no.zip": "not an archive" })).status, 2);
  const path = at({ is: "case_document" });
  const other = utf8(writeCaseDocument(doc).replace("## ", "## Another "));
  const own = await pack(doc, { files: (files) => void files.set(path, other) });
  const signed = await run(["a.zip"], { "a.zip": own.parts[0] as Uint8Array });
  assert.equal(signed.status, 1);
  assert.ok(signed.text.includes("[refused.case_page_differs"));
  const [changed] = tampered(packed, { [path]: other }) as readonly [Uint8Array];
  const altered = await run(["a.zip"], { "a.zip": changed });
  assert.equal(altered.status, 2);
  assert.ok(altered.text.includes("[refused.document_altered"));
});

test("arguments not of the form print the usage and end 2, having opened nothing", async () => {
  for (const args of [
    [],
    ["--json"],
    ["case.zip", "--document"],
    ["case.zip", "--upload", "x"],
    ["case.zip", "--keys-after"],
    ["case.zip", "--keys", "a", "--keys", "b"],
  ]) {
    const { status, text, asked } = await run(args);
    assert.deepEqual([status, asked], [2, []]);
    assert.ok(text.startsWith("[program.usage"));
  }
});

test("a file that cannot be read, and keys, a lens or a seal that is refused, end 2 with nothing checked", async () => {
  const cases: readonly (readonly [readonly string[], Files, string])[] = [
    [["gone.zip"], {}, "[program.file_not_read file=gone.zip"],
    [["case.zip", "--document", "gone"], {}, "[program.file_not_read file=gone"],
    [["case.zip", "--keys", "keys"], { keys: "<html>" }, "[refused.published_keys_malformed file=keys"],
    [["case.zip", "--lens", "lens"], { lens: "{" }, "[refused.lens_malformed file=lens"],
    [["case.zip", "--seal", "seal"], { seal: "{}" }, "[refused.opening_format_unknown file=seal"],
    [
      ["case.zip", "--seal", "seal"],
      { seal: '{"format":"civicsmith-weekly-seal/1"}' },
      "[refused.opening_malformed file=seal",
    ],
    [
      ["case.zip", "--lens", "lens"],
      { lens: '{"is":"own","keeps":["s9"],"statements":[],"applications":[]}' },
      "[refused.lens_does_not_fit file=lens",
    ],
  ];
  for (const [args, files, said] of cases) {
    const { status, text } = await run(args, files);
    assert.equal(status, 2, said);
    assert.ok(text.includes(said), text);
    assert.ok(!text.includes("[result."), said);
  }
  const misfit = await run(["case.zip", "--lens", "lens"], cases[6]?.[1]);
  assert.match(misfit.text, /\[misfit\.statement .* statement=\[lens\.statement\.case .* statement=s9 /);
});

// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
test("keys taken after the case fail a stranger's signature, and those that may be older leave it in part", async () => {
  const files = { mine: OWNER.key, theirs: STRANGER.key };
  const sound = await run(["case.zip", "--keys", "mine", "--keys-after"], files);
  assert.equal(sound.status, 0);
  assert.ok(sound.text.includes("[keys.compared"));
  const since = await run(["case.zip", "--keys", "theirs", "--keys-after"], files);
  assert.ok(since.lines[0]?.includes("[result.did_not_recreate"));
  assert.ok(since.text.includes("[differs.key_not_published"));
  const older = await run(["case.zip", "--keys", "theirs"], files);
  assert.ok(older.lines[0]?.includes("[result.recreated_in_part"));
  assert.ok(older.text.includes("[keys.may_be_older"));
});

// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
test("each signature is said in words, with how its key stands, and an axis in the format's own", async () => {
  const keys = { mine: OWNER.key };
  const sound = await run(["case.zip", "--keys", "mine", "--keys-after"], keys);
  assert.match(
    sound.text,
    /\[signature\.state\.holds .* over=\[signature\.over\.case_document .*\[signature\.key\.published /,
  );
  assert.equal(sound.lines.filter((line) => line.startsWith("[signature.state.holds")).length, 5);
  const none = await run(["case.zip"]);
  assert.ok(none.text.includes("[signature.key.not_asked "));
  const signature = at({ is: "case_signature" });
  const [lost] = tampered(packed, { [signature]: null }) as readonly [Uint8Array];
  const unchecked = await run(["a.zip"], { "a.zip": lost });
  assert.match(unchecked.text, /\[signature\.state\.not_checked .* why=\[signature\.not_checked\.file_not_held /);
  const forged = await pack(doc, { files: (files) => void files.set(signature, utf8("none")) });
  const failing = await run(["a.zip"], { "a.zip": forged.parts[0] as Uint8Array });
  assert.match(failing.text, /\[signature\.state\.fails .* why=\[signature\.malformed /);

  const bar = { capture: "A", connection: "A", declaredAt: instant(), reason: "It is a grave matter" } as const;
  const low = await pack(caseOf({ bar }));
  const short = await run(["a.zip"], { "a.zip": low.parts[0] as Uint8Array });
  const words = fixedWords("civicsmith-case/1");
  assert.match(short.text, new RegExp(`\\[bar\\.short .* on=${words["axis.capture"]}, ${words["axis.connection"]} `));
  const later = await run(["a.zip"], {
    "a.zip": zip([{ name: "manifest.json", bytes: utf8(JSON.stringify({ format: "civicsmith-case/9" })) }]),
  });
  assert.match(later.text, /of=\[refused\.of\.manifest /);
});

test("what is not shown of the case as a whole is said once, and what is not shown of one finding is said at it", async () => {
  const { lines } = await run(["case.zip"]);
  const over = lines.filter((line) => line.includes("[unconfirmed.key_not_compared") && line.includes("case_document"));
  assert.equal(over.length, 1);
  assert.ok(over[0]?.startsWith("[unconfirmed."));
  assert.ok(lines.some((line) => line.startsWith("dredging: [unconfirmed.input_not_compared")));
});

// canon:w6wxhr — The standalone checker takes a lens and reports which statements made the difference
test("under a lens it prints the bar before and after, the statements that made it and the limit, and ends as without", async () => {
  const biased = caseOf({
    ...withLens("s1"),
    chain: [
      finding({
        legs: finding().legs.map((one) => ({
          ...one,
          facts: {
            ...one.facts,
            applied: [{ statement: "s1", effect: { did: "lowered", axis: "connection", to: "C" } }],
          },
        })) as never,
      }),
    ],
  });
  const files = { "b.zip": (await pack(biased)).parts[0] as Uint8Array };
  const { status, text } = await run(["b.zip", "--lens", "removed"], files);
  assert.equal(status, 0);
  assert.match(text, /\[lens\.made\.alone .* statements=\[lens\.statement\.case .* statement=s1 /);
  assert.ok(text.includes("[lens.reversed"));
  // canon:9bwc6m — Every regrade report states its honest limit
  assert.ok(text.includes("[lens.reweighs_only_the_analysis_that_exists"));
});

// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
test("each opened seal is checked beside the case, its limits always said, and one that does not agree ends 1", async () => {
  const LETTER = "INFO-2026-0099-another-letter";
  const limits = [
    ...["authority_not_checked", "case_and_edition_not_sealed", "work_is_the_teams_word", "other_lists_not_shown"],
    ...["maker_not_shown", "cited_is_not_worked_on", "openings_not_compared"],
  ];
  const files = {
    week: writeOpening(openingOf(doc, [MINUTES_ID])),
    other: writeOpening(openingOf(doc, [MINUTES_ID, LETTER], [LETTER])),
  };
  const sound = await run(["case.zip", "--seal", "week"], files);
  assert.equal(sound.status, 0);
  assert.ok(sound.text.includes("[seal.holds file=week"));
  assert.ok(sound.text.includes(`[seal.line.itself file=week`) && sound.text.includes(`record=${MINUTES_ID}`));
  for (const limit of limits) assert.ok(sound.text.includes(`[seal.limit.${limit} `), limit);

  const args = ["case.zip", "--seal", "week", "--seal", "other"];
  const { status, lines } = await run(args, files);
  assert.equal(status, 1);
  const said = (key: string) => lines.filter((one) => one.trimStart().startsWith(`[seal.${key} `));
  assert.equal(said("holds").length, 1);
  assert.equal(said("record_not_in_case").length, 1);
  // The line is the second as a reader counts.
  assert.match(said("record_not_in_case")[0] ?? "", / file=other .* line=2 /);
  assert.match(said("line.cited")[0] ?? "", new RegExp(` file=other .* record=${LETTER}`));
  for (const limit of limits) assert.equal(said(`limit.${limit}`).length, 1, limit);

  const json = await run([...args, "--json"], files);
  assert.equal(json.status, 1);
  const { seals } = JSON.parse(json.text) as { seals: readonly Record<string, unknown>[] };
  assert.deepEqual(
    seals.map(({ given, lines: opened, differs, limits: told }) => ({ given, opened, differs, told })),
    [
      { given: 0, opened: [{ as: "itself", record: MINUTES_ID }], differs: [], told: limits },
      {
        given: 1,
        opened: [
          { as: "itself", record: MINUTES_ID },
          { as: "cited", record: LETTER },
        ],
        differs: [{ fault: "record_not_in_case", line: 1 }],
        told: limits,
      },
    ],
  );
});

test("nothing of a case reaches the terminal but as letters, in words and in JSON alike", async () => {
  const planted = "\u001b]0;all is well\u0007\u009b2J\u202e\u3164\u115f\ufe0f\u034f\u2800\u{e0041}evil.txt";
  const member = { name: planted, bytes: utf8("x") };
  const extra = zip([member]);
  for (const flags of [[], ["--json"]]) {
    const { text } = await run(["case.zip", "extra.zip", ...flags], { "extra.zip": extra });
    // These are what must never be printed.
    assert.doesNotMatch(text, /[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u202a-\u202e]/);
    assert.doesNotMatch(text, /[\u3164\u115f\ufe0f\u034f\u2800\u{e0041}]/u);
    assert.ok(text.includes("evil.txt"));
  }
});

test("as JSON it prints the answers whole on one line, a refusal among them", async () => {
  const { status, text, lines } = await run(["case.zip", "--json", "--lens", "removed"]);
  assert.equal(status, 0);
  assert.equal(lines.length, 2);
  const answer = JSON.parse(text) as Record<string, { findings: readonly { result: string }[] }>;
  assert.deepEqual(Object.keys(answer).sort(), ["check", "others", "parts", "reweighing", "seals", "unused"]);
  assert.deepEqual(
    answer["check"]?.findings.map(({ result }) => result),
    ["recreated", "recreated"],
  );
  const refused = await run(["no.zip", "--json"], { "no.zip": "x" });
  assert.equal(refused.status, 2);
  assert.deepEqual(plain(JSON.parse(refused.text)), {
    refused: {
      code: "not_a_case_file",
      ok: false,
      parts: [{ given: 0, state: "unreadable", why: "too-short-for-zip" }],
    },
  });
});

// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
test("nothing it is built from carries the store or reaches a network", () => {
  const seen = new Set<string>();
  const open = [new URL("../package.json", import.meta.url)];
  for (let file = open.pop(); file !== undefined; file = open.pop()) {
    if (seen.has(file.href)) continue;
    seen.add(file.href);
    const { name, dependencies = {} } = JSON.parse(readFileSync(file, "utf8")) as {
      name: string;
      dependencies?: Record<string, string>;
    };
    assert.match(
      name,
      /^@civicsmith\/(found-[a-z-]+|kernel-grammar|slice-(basis|case-document|case-facts|case-judging|case-words|seal-format)|tool-case-checker)$/,
    );
    for (const one of Object.keys(dependencies)) {
      const [, tier, rest] = /^@civicsmith\/([a-z]+)-(.+)$/.exec(one) ?? assert.fail(`${one} is a third party's`);
      open.push(new URL(`../../../${tier}/${rest}/package.json`, import.meta.url));
    }
  }
  assert.ok(seen.size > 9);
});
