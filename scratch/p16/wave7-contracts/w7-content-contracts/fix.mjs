import { readFileSync, writeFileSync } from "node:fs";
const D = "docs/engineering/slices/";
const edit = (f, list) => { let s = readFileSync(D + f, "utf8"); for (const [a, b] of list) {
  // a comment's words are matched whatever its line breaks; its paragraph is laid out anew below
  const re = new RegExp(a.split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(?:\\s+(?:\\*\\s+|//\\s+)?)"), "g");
  const n = [...s.matchAll(re)]; if (n.length !== 1) throw new Error(`${f}: ${n.length}: ${a.slice(0, 80)}`);
  s = s.slice(0, n[0].index) + b + s.slice(n[0].index + n[0][0].length); }
  if (f.endsWith(".ts")) {
    s = s.replace(/\/\*\*[\s\S]*?\*\//g, (c) => { if (!c.includes("\u0001") && c.split("\n").every((l) => l.length <= 120)) return c; return lay(c.slice(3, -2).split(/\n \*\n/).map((p) => p.replace(/\n \*  /g, " ")), "/**", " * ", " *", " */"); });
    const [head, ...rest] = s.split("\n\n"); s = [lay(head.split(/\n\/\/\n/).map((p) => p.replace(/^\/\/ /, "").replace(/\n\/\/ /g, " ")), "//", "//", "//", ""), ...rest].join("\n\n");
  }
  writeFileSync(D + f, s.replaceAll("\u0001", "")); };
function lay(pars, first, next, blank, end) { const out = [];
  pars.forEach((p, k) => { if (k) out.push(blank); let line = k ? next : first; const w = p.replaceAll("\u0001", "").trim().split(/\s+/);
    w.forEach((x, i) => { const last = end && k === pars.length - 1 && i === w.length - 1 ? 3 : 0; if (line.length + 1 + x.length + last > 120) { out.push(line); line = next; } line += " " + x; }); out.push(line); });
  return out.join("\n") + end; }
const M = "\u0001";
edit("splits/contracts/slice-renditions.ts", [
["Each says what it was made from. All are made by this program, but a translation, which names its model. A copy rests on its document's file and never on the text read of it, so a new reading changes none.",
 "A picture and a translation say what they were made from; a copy is asked for, and told of, by its document. All are made by this program, but a translation, which names its model. The file of a copy is made of its document's file and never of the text read of it, so a new reading changes none; the text that goes with a covered copy is of the current reading, and leaves out what it can't vouch for (`coveredText`)."],
["held out of use gives no picture and no copy, whatever was made before.", "held out of use gives no picture, no words and no copy, whatever was made before."],
["What is written once a file was read, made or put is written only where the document is still held, seen and in use, in the very turn that writes; where it is not, nothing is written, and the answer is what it would be if it were asked then. So nothing made of a document outlives its expunging.",
 "Once a call has waited, for a file to be read, made or put, or for words to be translated, it asks again, in the very turn that writes or answers, whether the document or the observation is still held, seen and in use. Where it is not, nothing is written, nothing of it is given, and the answer is what it would be if it were asked then. So nothing made of a document outlives its expunging, and none of it is shown to whoever may see it no more. A mark, or its withdrawal, recorded before such a wait stands: the act answers the photo as it stands then, or, to a call that sees it no more, as one that is not held."],
["gives nothing here: no picture is made of it, nobody looks through it, and it has no copy. A row of it travels as an extract (`extractOf` of `slice/registers`).",
 "gives no picture here, is not looked through, and has no copy. A passage of its rows is translated as any other is, and a row travels as an extract (`extractOf` of `slice/registers`)."],
["at the member's own asking and never as a page is drawn, at the reversible rung, since nothing of it is kept.", M + "at the member's own asking and never as a page is drawn, at the reversible rung, since nothing of it is kept. It is answered as **After waiting** at the head has it, though the words were sent and paid for by then."],
["Refused, it records nothing: `files_unavailable` is that the photo could not be read to place the areas. It is recorded as **After waiting** at the head has it.",
 M + "It is recorded, and answered, as **After waiting** at the head has it. Refused, it has recorded nothing, unless the call lost sight of the photo while the copy was made, which reads `document_unknown`; `files_unavailable` is that the photo could not be read to place the areas."],
["or waits where the files cannot be reached, the withdrawal standing.", M + "or waits where the files cannot be reached, the withdrawal standing; so it stands, and the answer is `mark_unknown`, where the call lost sight of the photo meanwhile."],
["at most `CONTENT_PAGE_MAX` documents", M + "at most `CONTENT_PAGE_MAX` (`slice/content`) documents"],
["whose copy now is another, or was at any time since, a mark having been made or withdrawn though the copy is again the one stated;",
 M + "whose copy now is another, or stands no more, or was another at any time since, a mark having been made or withdrawn though the copy is again the one stated;"],
["or finds the one made of the same places, and returns it; or refuses.", M + "or finds the one that stands of the same places, and returns it; or refuses. One made before the document came to count as a member's, or as fetched, stands no more, and is made anew, cleaned or not as the document now asks."],
["one in which a member covered an area or a page by hand, since no reading says which of its words stood there.",
 M + "one in which a member covered an area or a page by hand, since no reading says which of its words stood there; any of a picture that is covered whole, since the copy shows none of it; and one that may hold something covered whose words are not found there as often as it is covered there, as where a machine read them otherwise than they were found, or the document was read again since the copy was made."],
["however it is spaced or marked. What a member covered", M + "however it is spaced or marked, by its words as they were found when the copy was made. What a member covered"],
["is a member's from then on, and a cleaned copy of it is asked for.", M + "is a member's from then on: a cleaned copy of it is asked for, and a covered copy made of it before, which was not cleaned, stands no more."],
["// to be made of now: a photo of the marks that stand on it, a member's document of its file, a covered copy of its file // and the places a case covers.".replaceAll("// ", ""),
 "to be made of now: a photo of the marks that stand on it, a member's document of its file, a covered copy of its file,\n// the places a case covers, and whether the document is a member's, since the copy is then cleaned too."],
]);
let s = readFileSync(D + "splits/contracts/slice-renditions.ts", "utf8");
const line = (after, add) => { if (s.split(after).length !== 2) throw new Error(after); s = s.replace(after, () => after + add); };
line("//   none, not needed  what it counted as fetched by is expunged       asked for\n",
`//   any, but a        a member's document is fetched from its public  none, and none is needed: what a case stated of
//     photo's           source, or what it was cut or made from is      the copy lapses, and the document travels whole
`);
line("//   standing          a case covers other places                      standing, and another beside it\n",
`//   being made        its document comes to count as a member's, or   made anew in the same call, cleaned or not as the
//                       as fetched, meanwhile                           document then asks
//   standing          the same, once it stands                        none: made anew, cleaned or not, when next asked
//                                                                       for; what a case stated of it lapses
//   any               its document goes out of use, or is expunged,   as any other copy, above
//                       or a team's copy is put back
`);
writeFileSync(D + "splits/contracts/slice-renditions.ts", s);
edit("splits/contracts/slice-content.ts", [
["what was expunged under a litigation hold is, for administrators only.", M + "every expunging of an observation is too, with its ground, whose act it was and whether a litigation hold covered it, for administrators only."],
["whether an active profile lists a kind of lawful demand; the clock and the randomness.", M + "whether an active profile lists a kind of lawful demand; the packages that keep the ids of observations and must forget one that is expunged (`registerObservationForgetter`), none where that is left out; the clock and the randomness."],
["readonly demandKnown: (kind: string) => boolean;", "readonly demandKnown: (kind: string) => boolean;\n  readonly forgetters?: readonly PackageName[];"],
["The packages that keep its id beside it forget it in the same transaction (`registerObservationForgetter`), and the others are told by `observationsChangedAfter`.",
 M + "The packages that `ContentStart.forgetters` names forget it in the same transaction, and a throw by any undoes it whole; the others are told by `observationsChangedAfter`."],
["export type ObservationForgetterRegistered = \"observation_forgetter_registered\";", "export type ObservationForgetterRegistered = \"observation_forgetter_registered\";\n/** The package is not one of `ContentStart.forgetters`. */\nexport type ObservationForgetterUnexpected = \"observation_forgetter_unexpected\";"],
["there is one for each package. A package of another scope cannot join the transaction, and reads `observationsChangedAfter`.",
 M + "there is one for each package. While any that `ContentStart.forgetters` names has registered none, no observation is expunged: the act throws. A package of another scope cannot join the transaction, and reads `observationsChangedAfter`."],
["Outcome<true, ObservationForgetterRegistered>", "Outcome<true, ObservationForgetterRegistered | ObservationForgetterUnexpected>"],
]);
