// What the contract's types must refuse. The compiler is the test: a line below that starts to compile fails the
// type-check, and so does one that must compile and stops to.

import type { Op } from "@civicsmith/kernel-ops";
import type {
  AcceptanceGiven,
  AcceptedWorkFacts,
  acceptImported,
  addFile,
  EditionShown,
  ExpungedPlace,
  ImportAct,
  ImportedFinding,
  PublisherMove,
  putPiece,
  withdrawAcceptance,
} from "../contract.ts";

type Asked<O> = O extends Op<infer In, infer _Out, infer _Code, infer _Kind> ? In : never;
type Answered<O> = O extends Op<infer _In, infer Out, infer _Code, infer _Kind> ? Out : never;
type Refused<O> = O extends Op<infer _In, infer _Out, infer Code, infer _Kind> ? Code : never;
type Yes<T extends true> = T;
type No<T extends false> = T;
type Has<T, K extends PropertyKey> = K extends keyof T ? true : false;
type Takes<T, V> = [V] extends [T] ? true : false;

export type Refusals = [
  // canon:ba6par — The partner team
  Yes<Has<AcceptedWorkFacts, "shown">>,
  Yes<Has<AcceptedWorkFacts, "caveats">>,
  // canon:bdshj6 — A package from another team proves integrity, not authorship
  Yes<Has<Extract<NonNullable<EditionShown["check"]>["keys"], { readonly readAt: unknown }>, "givenBy">>,
  // canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
  Yes<Takes<ImportedFinding["published"], null>>,
  Yes<Takes<Refused<typeof acceptImported>, "only_beneath">>,
  // canon:343836 — A write over a stale base is never silently applied
  No<Has<Answered<typeof withdrawAcceptance>, "seen">>,
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  No<Takes<Extract<ImportAct, { readonly did: "expunged" }>["what"], "applied">>,
  // canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
  No<Has<Extract<PublisherMove, { readonly happened: "withdrawn" }>, "takenBack">>,
  // canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
  Yes<Takes<AcceptedWorkFacts["missing"][number]["says"], null>>,
  Yes<Has<AcceptanceGiven, "counts">>,
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  Yes<Takes<ExpungedPlace, { readonly at: "docket_entry"; readonly entry: number }>>,
  Yes<Has<Extract<ExpungedPlace, { readonly at: "applied" }>, "application">>,
  // canon:qc8z3p — Accept or reject another team's work into our body of work
  Yes<Takes<Asked<typeof acceptImported>["checked"], string>>,
  No<Takes<Asked<typeof acceptImported>["checked"], null>>,
  // canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
  No<Takes<Asked<typeof acceptImported>["credit"], null>>,
  // canon:xh1y8s — Every contract item has a doc comment with its promise; its refusal codes are listed once, in its type
  Yes<Takes<Refused<typeof addFile>, "capability_missing">>,
  Yes<Takes<Refused<typeof putPiece>, "capability_missing">>,
];
