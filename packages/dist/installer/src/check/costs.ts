// What a copy will cost its team, and what it will be without. Every price is Cloudflare's own page's to say.
import type { Cost, Plan, Unbound, Without } from "../../contract.ts";
import type { Permission } from "../cloudflare/call.ts";
import { type CopyThere, putUp, type Release } from "./there.ts";

const PRICES = "https://developers.cloudflare.com";
/** Workers Paid, in dollars a month, and the most room an image of a provider's program takes. */
const [PAID_PLAN, IMAGE_MOST] = [5, 2];

// canon:98qqtz — Get ready: a plain guide, one numbered step each, with a button to the exact provider page
// canon:3wfedb — An instance runs on the provider's paid plan, and the installer refuses a free account
export function costsOf({ aiPrograms }: Plan): readonly Cost[] {
  const byUse = { charged: "by_use", dollars: null, gigabytes: null } as const;
  const containers = `${PRICES}/containers/pricing/`;
  return [
    {
      ...{ of: "paid_plan", charged: "each_month", dollars: PAID_PLAN, gigabytes: null },
      at: `${PRICES}/workers/platform/pricing/`,
    },
    { of: "record", ...byUse, at: `${PRICES}/durable-objects/platform/pricing/` },
    { of: "files", ...byUse, at: `${PRICES}/r2/pricing/` },
    { of: "containers", ...byUse, at: containers },
    ...(aiPrograms.length === 0
      ? []
      : [{ of: "images", ...byUse, gigabytes: aiPrograms.length * IMAGE_MOST, at: containers } as const]),
  ];
}

/** The members that a copy of this release is without from the first: those its main program doesn't call. */
// canon:th776m — An absent member is stated, per member, at install and at update, never silently, with a named consequence
export const withoutFrom = ({ programs }: Release): readonly Without[] =>
  Object.values(programs).flatMap(({ settings: { program, calledAs } }): Without[] =>
    program === "main" || calledAs !== null ? [] : [{ member: program, why: "not_called_yet" }],
  );

/** What each program could be bound to and won't be, but for what the copy holds already, which an update leaves.
 *  `bindings` is what each program of the copy's is bound to. */
// canon:th776m — An absent member is stated, per member, at install and at update, never silently, with a named consequence
export function unboundIn(
  release: Release,
  there: CopyThere["bindings"],
  { granted }: Pick<Permission, "granted">,
): readonly Unbound[] {
  return putUp(release).flatMap(({ program, bindings }) => {
    const said = there.get(program);
    const held = new Set(said?.ok === true ? said.value.map(({ name }) => name) : []);
    const store = bindings.find((one) => one.is === "value" && one.value === "key_store")?.name;
    const whyNot = (one: (typeof bindings)[number]): Unbound["why"] | null => {
      if (one.is === "private_network") return "network";
      if (one.name === store) return "key_store";
      if (one.is === "secret" && one.secret === "given" && store !== undefined && one.name === `${store}_TOKEN`)
        return "key_store";
      const isGateway = one.is === "value" && (one.value === "ai_gateway" || one.value === "search_gateway");
      return isGateway && !granted.includes("gateways") ? "declined" : null;
    };
    const lacking = bindings
      .filter(({ name }) => !held.has(name))
      .flatMap((one) => {
        const why = whyNot(one);
        return why === null ? [] : [{ name: one.name, why }];
      });
    return (["network", "key_store", "declined"] as const).flatMap((why): Unbound[] => {
      const names = lacking.filter((one) => one.why === why).map(({ name }) => name);
      return names.length === 0 ? [] : [{ program, bindings: names, why }];
    });
  });
}
