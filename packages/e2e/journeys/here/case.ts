// What the walk of the case begins from, beside all that the seed holds: a second owner, so that an edition needs two; the
// contract brought to the questions it settles, and no certificate yet; a project of Gil's that nobody else may find, with
// a paper by which the contract was signed on another day; papers that the walks of the docket and of the hold take in
// hand; and three private notes of Cleo's. Each is made by ops, as a member would make it.
import type { Person } from "../test/copy.ts";
import { done } from "./record.ts";

/** The act that is held beside its rule, and the project in which it is. */
export type Act = Readonly<Record<"project" | "event" | "office" | "norm", string>>;
export type Hand = (
  by: Person,
  name: string,
  came: object,
  limitedTo: readonly string[] | null,
  project: string,
) => Promise<string>;

const given = (from: string) => ({ came: "given", from, where: null });
const paragraph = (document: string, at: number) => ({
  document,
  extent: { kind: "doc-para", ref: `¶${at + 1}`, para: at },
});

export async function ofTheCase(
  { ann, ben, sol, gil, cleo }: Readonly<Record<"ann" | "ben" | "sol" | "gil" | "cleo", Person>>,
  { project, event, office, norm }: Act,
  /** The signed contract as it was cut from the clerk's archive. */
  contract: string,
  /** Hands a paper in, and answers its document once it was read. */
  hand: Hand,
): Promise<Readonly<Record<string, string>>> {
  // ---- a second owner ----

  await done(ann, "invite_to_project", { project, member: "sol" });
  await done(sol, "join_project", { project });
  await done(ann, "agree_owner", { project, member: "sol", reason: "What we publish needs two of us." });

  // ---- the contract, brought to what it settles ----

  const piece = async (at: number) => ({
    document: contract,
    address: await done(
      ann,
      "mark_citable",
      { document: contract, place: paragraph(contract, at).extent, quote: null },
      (said) => said.address,
    ),
  });
  const of = { project, event, office, norm, portion: null };
  const signed = await piece(1);
  const brings = async (question: string, at: number) =>
    done(ann, "lay", {
      ...{ ...of, question, drafted: null },
      lays: {
        ...{ lays: "passage", shows: await piece(at), day: null, votes: null },
        of: { document: contract, as: "signed_contract", marks: [signed], dated: null },
      },
    });
  await brings("over_limit", 4);
  await brings("with_public_body", 5);

  // ---- Gil's own project, and what he heard ----

  const own = await done(gil, "create_project", { name: "Harbour hearsay", sight: "hidden" }, (said) => said.project);
  const heard = await hand(gil, "heard-at-the-harbour.docx", given("a hand of Dray and Sons"), [own], own);
  const passage = paragraph(heard, 1);
  const day = { value: "2026-09-16", precision: "day", zone: "America/Halifax" };
  const datedFact = await done(
    gil,
    "ask_for_date",
    { passage, kind: "signed", value: day, method: "read" },
    ({ id }) => id,
  );
  await done(gil, "attest_event", { event, attestation: { datedFact, passage } });

  // ---- papers that came to the team ----

  const papers: Record<string, string> = { "heard-at-the-harbour.docx": heard };
  for (const [name, from, limitedTo] of [
    ["letter-wilf-dray.docx", "Wilf Dray", null],
    ["house.jpg", "a neighbor", null],
    ["letter-of-a-lawyer.docx", "a messenger", null],
    ["told-of-the-decking.docx", "a harbour hand", [project]],
  ] as const)
    papers[name] = await hand(ben, name, given(from), limitedTo, project);

  // ---- Cleo's notes ----

  for (const text of [
    "Ask what the boards cost the other towns.",
    "I was at the pier on 2 September 2026, and the decking was being lifted.",
    "Buy a new notebook.",
  ])
    await done(cleo, "write_note", { text });
  return { "Harbour hearsay": own, ...papers };
}
