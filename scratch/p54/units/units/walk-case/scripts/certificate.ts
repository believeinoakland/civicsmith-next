// Whether the certificates among the papers come to what the plan says of walk 1, steps 1 to 4.
import { readFileSync } from "node:fs";
import { copyAt } from "/home/user/walk-case/packages/e2e/journeys/here/places.ts";
import { member } from "./person.ts";
const copy = process.argv[2] ?? "";
const kept = JSON.parse(readFileSync(`${copyAt(copy)}/documents.json`, "utf8"));
const [ann, ben] = [await member(copy, "ann"), await member(copy, "ben")];
const of = { ...kept.act, portion: null };
const read = async (when: string) => {
  const { norm } = await ann.does<any>("read_norm_answers", of);
  console.log(when, norm.reads, norm.answers.map((a: any) => `${a.question}=${a.reads?.reads}/${a.reads?.why}`).join(" "));
  return norm;
};
const document = kept["certificate-2026-09-02.docx"];
const piece = async (at: number) => ({ document, address: (await ann.does<any>("mark_citable", { document, place: { kind: "doc-para", ref: `¶${at + 1}`, para: at }, quote: null })).address });
const [dated, mark, noVote, noOrder] = [await piece(0), await piece(1), await piece(2), await piece(3)];
for (const [question, shows] of [["approved_first", noVote], ["named_in_order", noOrder]] as const)
  await ann.does("lay", { ...of, question, drafted: null, lays: { lays: "keeper", shows, day: null, votes: null, of: { document, as: "clerks_certificate", marks: [mark], dated } } });
await read("laid");
await ann.does("say_handed", { ...of, document, from: "the Town Clerk's office", on: "2026-09-03" });
const norm = await read("said");
const word = norm.answers.find((a: any) => a.question === "approved_first").laid[0].handed.said.act;
await ben.does("agree_handed", { ...of, document, word });
await read("agreed");
