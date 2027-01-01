// The seed: one team of the made-up town, made through the program's own ops as its members would make it, and kept in
// a folder that every walker's copy is copied from.
//   node --no-warnings here/seed.ts
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Person, until } from "../test/copy.ts";
import { begun } from "./begun.ts";
import { ofTheCase } from "./case.ts";
import { started } from "./copy.ts";
import { APART, CONTRACT_FILE, TYPES } from "./papers.ts";
import { ADDRESS, CLAIM, PAPERS, PASSWORD, SEED } from "./places.ts";
import { REFUSED, recorded } from "./record.ts";
import { TURNED } from "./web.ts";

rmSync(SEED, { recursive: true, force: true });
const copy = await started(SEED);
const at = (path: string, init?: RequestInit) => copy.ask(`${ADDRESS}${path}`, init);
const someone = (): Person => new Person(at);
async function signedIn(handle: string): Promise<Person> {
  const person = someone();
  await person.does("sign_in", { handle, password: PASSWORD });
  person.password = PASSWORD;
  return person;
}

// ---- the team ----

await someone().does("claim", { oneTime: CLAIM, handle: "fay", password: PASSWORD });
const fay = await signedIn("fay");
await fay.does("choose_profiles", { profiles: ["test-port-ellery"] });
// The offices that the town's profile names, looked over by the founder as the setup asks.
const { created } = await fay.does<{ created: readonly { office: string; rule: { entry: string } }[] }>("seed_offices");
await fay.does("confirm_offices", { offices: created.map(({ office }) => office) });
const officeOf = (role: string): string => {
  const found = created.find(({ rule }) => rule.entry.startsWith(`counterparties/${role}/`));
  if (found === undefined) throw new Error(`the profile names no ${role}`);
  return found.office;
};
await fay.does("set_team_zone", { zone: "America/Halifax" });
await fay.does("set_display_name", { name: "Ellery Watch" });

async function letIn(handle: string, knows: readonly string[] = []): Promise<Person> {
  const { secret } = await fay.does<{ secret: string }>("invite_member", {
    cover: `the member called ${handle}`,
    capabilities: ["contribute", "create_projects"],
  });
  await someone().does("enroll", { invitation: secret, handle, password: PASSWORD });
  const person = await signedIn(handle);
  for (const label of knows) await person.does("declare_expertise", { label });
  return person;
}
const sol = await letIn("sol");
await fay.does("endorse_administrator", { candidate: { member: "sol" } });
const ann = await letIn("ann");
const ben = await letIn("ben");
const gil = await letIn("gil");
const cleo = await letIn("cleo");
await letIn("dan", ["accounting"]);

// ---- the project and its papers ----

const { project } = await ann.does<{ project: string }>("create_project", { name: "Pier 7", sight: null });
await ann.does("invite_to_project", { project, member: "ben" });
await ben.does("join_project", { project });

type State = { readonly text: string; readonly complete?: string };
/** Hands a paper in for a project, and answers its document. */
async function handed(
  by: Person,
  name: string,
  came: object,
  limitedTo: readonly string[] | null = null,
  forProject = project,
) {
  const bytes = new Uint8Array(readFileSync(join(PAPERS, name)));
  const { upload } = await by.does<{ upload: string }>("begin_upload", {
    sha256: createHash("sha256").update(bytes).digest("hex"),
    bytes: bytes.length,
    name,
    mediaType: TYPES[name.slice(name.lastIndexOf(".") + 1)],
    arrival: came,
    evidence: "document",
    letter: "B",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: forProject },
    limitedTo,
  });
  await by.does("put_upload_part", { upload, index: 0 }, bytes);
  return (await by.does<{ document: string }>("finish_upload", { upload })).document;
}
const clerk = { came: "given", from: "the clerk at the counter", where: null };
/** The minutes are the ones that the Town Clerk posts, so no giver stands behind them. */
const posted = (name: string) => ({
  came: "given",
  from: "the Town Clerk's minute book",
  where: { address: `https://minutes.port-ellery.example/papers/${name}` },
});
const documents: Record<string, string> = {};
/** A page of the made-up town, which the program fetches by itself. */
async function fetched(address: string): Promise<string> {
  const { document } = await ann.does<{ document: string }>("capture_address", {
    ...{ address, page: "as_served", archiveSave: "declined", signIn: null },
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project },
  });
  await until(`${address} in use`, async () => {
    const said = await ann.does<{ state: State }>("text_of", { document });
    return said.state.text === "read" ? said : null;
  });
  return document;
}
// First, since the work that the papers bring keeps the program busy for a minute.
const CLOSINGS = "www.port-ellery.example/harbour/closings";
documents["the closings' page"] = await fetched(`https://${CLOSINGS}`);
documents["the minutes' page"] = await fetched("https://minutes.port-ellery.example/entry/914");
documents["the potholes' page"] = await fetched("https://www.port-ellery.example/roads/potholes");
for (const name of readdirSync(PAPERS)
  .sort()
  .filter((one) => !APART.includes(one)))
  documents[name] = await handed(
    name.startsWith("reply") ? ben : ann,
    name,
    name.startsWith("minutes") ? posted(name) : clerk,
    name.startsWith("told") ? [project] : null,
  );
/** Waits until a paper was read, and says how far. */
async function readBy(by: Person, name: string, document: string): Promise<void> {
  const state = await until(`the reading of ${name}`, async () => {
    const said = await by.asks({ op: "text_of", args: { document } });
    const now = said.ok ? (said.value as { readonly state: State }).state : { text: said.code };
    if ((now as { why?: unknown }).why === "awaiting_scan") return null;
    return now.text === "waiting" ||
      now.text === "reading" ||
      (now.text === "read" && now.complete !== "whole" && !name.endsWith("jpg"))
      ? null
      : now;
  }).catch((late: Error) => {
    REFUSED.push(late.message);
    return { text: late.message };
  });
  console.log(name, document, JSON.stringify(state));
}
for (const [name, document] of Object.entries(documents)) await readBy(ann, name, document);
// The contract is a document of its own once it was cut from the archive that the clerk handed over.
type Entry = { readonly name: string; readonly state: { readonly entry: string; readonly document?: string | null } };
const contractCut = async (): Promise<string | null> => {
  const asked = { document: documents[CONTRACT_FILE.archive], state: null, after: null, limit: 50 };
  const { entries } = await ann.does<{ entries: { items: readonly Entry[] } }>("archive_entries", asked);
  return entries.items.find(({ name }) => name === CONTRACT_FILE.contract)?.state.document ?? null;
};
/** An archive is opened once the program is through with the papers that came before it, so it's given five minutes. */
const inItsTurn = (times: number): Promise<string> =>
  until("the contract cut from its archive", contractCut).catch((late: Error) => {
    if (times === 1) throw late;
    return inItsTurn(times - 1);
  });
documents[CONTRACT_FILE.contract] = await inItsTurn(5);
await readBy(ann, CONTRACT_FILE.contract, documents[CONTRACT_FILE.contract] ?? "");
const { on, things, act } = await recorded({ fay, ann, ben, stranger: someone() }, project, documents);
await begun(
  { ann, ben, stranger: someone() },
  project,
  documents,
  { ...things, board: officeOf("Selectboard"), clerk: officeOf("Town Clerk") },
  async () => {
    writeFileSync(join(SEED, TURNED), `${CLOSINGS}\n`);
    documents["the closings' page, as changed"] = await fetched(`https://${CLOSINGS}`);
    return documents["the closings' page, as changed"];
  },
);
Object.assign(
  documents,
  await ofTheCase({ ann, ben, sol, gil, cleo }, act, documents[CONTRACT_FILE.contract] ?? "", async (by, ...paper) => {
    const document = await handed(by, ...paper);
    await readBy(by, paper[0], document);
    return document;
  }),
);
// What Civicsmith now states of the signing: only the two questions that a certificate answers may stand open.
type Read = { readonly question: string; readonly reads: { readonly reads: string } | null };
const { norm } = await ann.does<{
  norm: { inForce: { answer: string }; binds: { answer: string }; reads: string; answers: readonly Read[] };
}>("read_norm_answers", { ...act, portion: null });
const each = norm.answers.map(({ question, reads }) => `${question}: ${reads?.reads}`);
console.log(`the signing: ${norm.inForce.answer}, ${norm.binds.answer}, ${norm.reads}; ${each.join(", ")}`);
writeFileSync(join(SEED, "subjects.json"), JSON.stringify(on, null, 2));
writeFileSync(join(SEED, "documents.json"), JSON.stringify({ project, act, ...documents }, null, 2));
await copy.stop();
// Said last, where it isn't overlooked: each is something that a walker won't find.
for (const one of REFUSED) console.log(`NOT IN THE SEED: ${one}`);
if (REFUSED.length > 0) process.exitCode = 1;
