// The words of the one message this service writes to a person: Bob, told of a mark he did not make.
import type { Trigger } from "../contract.ts";
import type { Told } from "./state.ts";

const BECAUSE: { readonly [T in Trigger]: string } = {
  provider_retires_it: "its provider has announced the day it ends",
  answers_changed: "its answers have changed",
  another_model_answered: "another model answered in its place",
  team_results_differ: "teams' test results differ from Civicsmith's own",
  errors_reported: "teams report errors or refusals",
  failed_retest: "it failed a part of Civicsmith's test that it had passed",
};
const MEANS: { readonly [standing: string]: string } = {
  watch: "It is still offered, and teams see that it is being watched.",
  lapsed: "It takes no new work. Nothing it already made changes.",
  retired: "It takes no new work. Nothing it already made changes.",
};

export const toldWords = ({ of, id, standing, because, at }: Told): { subject: string; text: string } => ({
  subject: `List of AIs: ${id} is marked ${standing}`,
  text: [
    `The ${of === "ai" ? "AI" : "plan"} ${id} was marked ${standing} at ${at}, because ${BECAUSE[because as Trigger]}.`,
    MEANS[standing] ?? "",
    "Bringing it back is your decision.",
  ].join("\n\n"),
});
