// A finding of a case that is checked and held, which is the least that a determination may rest on. The walk leaves the
// case out, but without this nobody can hold an act beside its rules, and the screen `matter` has nothing to open.
import type { Person } from "../test/copy.ts";
import { until } from "./until.ts";

const CLAIM = "The contract for the decking was signed before the Selectboard approved it.";
type Part = { readonly stamp: string };
type Want = { readonly want: string; readonly shown?: string; readonly for?: object };
type Checked = { readonly ready: boolean; readonly over: string | null; readonly wants: readonly Want[] };

/** Asks, answers and concludes a question over a page of minutes that the program fetched, for the team and for the project; writes the draft of a
 *  case on it; and has it checked and prepared. Answers the prepared case and the finding. */
export async function heldFinding(ann: Person, project: string, document: string) {
  const does = <T = { readonly [key: string]: never }>(op: string, args: object) => ann.does<T>(op, args);
  const none = { drafted: null };
  const place = { kind: "doc-para", ref: "¶2", para: 1 };
  const address = await until("the page in use", async () => {
    const said = await ann.asks({ op: "mark_citable", args: { document, place, quote: null } });
    return said.ok ? (said.value as { readonly written: { readonly address: string } }).written.address : null;
  });
  const { text } = await does<{ text: { digest: string } }>("read_content", { document, address });
  await does("attest_text", { document, address, shown: text.digest, compared: "I read it beside the page." });
  const { question } = await does<{ question: string }>("open_question", {
    question: "Was contract 2026-14 approved before it was signed?",
    ...{ project, about: [], requirement: null, acknowledged: [], ...none },
  });
  const { leg } = await does<{ leg: { leg: string } }>("cite_leg", {
    question,
    rests: { document, place },
    role: "supports",
    stated: { capture: null, connection: null },
    ...{ hunch: false, note: null, limited: false, ...none },
  });
  const { seen } = await does<{ seen: string }>("read_question", { question });
  const written = await does<{ seen: string }>("write_version", {
    ...{ question, seen, derivedFrom: null, name: "first", description: "What the minutes say.", claim: CLAIM },
    ...{ legs: [leg.leg], grounds: [], regroupedWhy: null, ...none },
  });
  await does("conclude_question", {
    ...{
      question,
      seen: written.seen,
      version: "first",
      falsifier: { stated: "Minutes of an earlier vote." },
      ...none,
    },
    againstOffice: { against: false },
  });
  const { stance } = await does<{ stance: { act: string } }>("draw_on_question", { project, question });
  await does("conclude_for_project", {
    ...{ project, question, version: "first", was: stance.act, falsifier: { none: true }, falsifierDrafted: null },
    ...{ againstOffice: { against: false }, comment: null, limited: false, seen: null },
  });

  const { draft } = await does<{ draft: string }>("start_case_draft", { project, case: null, title: null });
  const on = { project, draft };
  async function write(words: Readonly<Record<string, unknown>>): Promise<void> {
    const { parts } = await does<{ parts: Readonly<Record<string, Part>> }>("read_case_draft", on);
    const put = Object.entries(words).map(([part, one]) => ({
      part,
      words: one,
      began: null,
      over: parts[part]?.stamp,
    }));
    await does("write_case_draft", { ...on, parts: put });
  }
  await write({ findings: [{ question, role: "relied_on" }] });
  const { shown, found } = await does<{ shown: string; found: readonly { key: string }[] }>("home_details", {
    ...{ ...on, document },
  });
  await does("check_home_details", {
    ...{ ...on, document, shown, notPersonal: found.map(({ key }) => key), marked: [], lists: false, publicAt: null },
  });
  const credit = { level: "team" };
  await does("choose_credit", { on: { ...on, for: "publishing" }, credit, reason: "It is the team's." });
  const says = (text: string, as = "fact") => [{ text, cites: [{ to: "finding", question }], as, framedBy: null }];
  await write({
    title: "The contract for the decking",
    addressed: { to: "The Port Ellery Selectboard", for: "An answer in public" },
    area: "Harbor",
    says: says(CLAIM),
    why_this_subject: says("We chose it since a member asked who had approved the price.", "own_reason"),
    scope: says("It covers the one contract.", "own_reason"),
    acknowledgment: says("We could be wrong about when the vote was taken.", "opinion"),
    account: says(CLAIM),
    left_out: { sentences: says("We left out the rent of the pier.", "own_reason"), exclusions: [] },
  });
  await does("ready_evidence", { ...on, after: null });
  // Each want that a member answers by their own word is answered, until the case is ready: its copy of the paper is made
  // meanwhile, in the program's own time.
  let refused = 0;
  for (let turns = 0; turns < 40; turns++) {
    const checked = await does<Checked>("check_case", { ...on, opens: "team" });
    if (checked.ready) {
      const prepared = { ...on, opens: "team", noUndeclaredTie: true, over: checked.over };
      const said = await ann.asks({ op: "prepare_case", args: prepared });
      if (said.ok) {
        const { written } = said.value as { readonly written: { readonly preparation: string } };
        return { from: "held" as const, preparation: written.preparation, finding: question };
      }
      // What it was checked over may have moved since: it is checked again, and given up the third time.
      console.log(`prepare_case was refused: ${said.code}`);
      if (++refused === 3) return null;
    }
    for (const { want, shown: over, for: whose } of checked.wants) {
      if (want === "credit") await does("choose_credit", { on: { ...on, for: whose }, credit, reason: "As above." });
      const of =
        want === "marking_confirmed"
          ? { marking: true }
          : want === "self_attested_acknowledged"
            ? { selfAttested: document, reason: "The board publishes nothing else." }
            : null;
      if (of !== null) await does("acknowledge_for_case", { ...on, shown: over, of });
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
    if (turns === 39) console.log(`the case isn't ready: ${JSON.stringify(checked).slice(0, 2000)}`);
  }
  return null;
}
