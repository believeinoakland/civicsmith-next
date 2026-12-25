// Where an office came from: the rules of the team's places, a member, or what an administrator said of it.

import type { HeldPlace } from "@civicsmith/kernel-instance";
import type { OfficeState } from "@civicsmith/substrate-organisations";
import {
  type Ask,
  called,
  look,
  moment,
  type Reading,
  said,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { placeNamed } from "./from-places.ts";
import { OPS } from "./ops.ts";
import { entityNamed, gapless, inLine, type Named, named } from "./parts.ts";

/** How each office of a page stands, with the names of those that another was corrected to. */
export type OriginsRead = Named<readonly OfficeState[]>;
/** Asks it of all of them at once: 200 at most, which is more than a page of any list here. */
export const askOrigins = (offices: readonly string[]): Ask<OriginsRead> =>
  named(look(OPS.officesAsHeld, { offices }), (all) => ({
    entities: all.flatMap(({ readAs, latest }) => [readAs, latest?.correctedTo ?? null].filter((one) => one !== null)),
  }));

/** What is said of one of them. */
// canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function originSaid(
  origins: Reading<OriginsRead> | undefined,
  office: string,
  places: Reading<readonly HeldPlace[]> | undefined,
): View {
  if (origins === undefined || origins.is === "waiting") return said("screen.places.office-waiting");
  const one = origins.is === "read" ? origins.value.given.find((other) => other.office === office) : undefined;
  if (origins.is !== "read" || one === undefined) return said("screen.places.office-unread");
  const { seeded, latest, readAs } = one;
  const by: ViewPart =
    seeded !== null
      ? together(said("screen.places.office-filled"), gapless, placeNamed(places, seeded.rule.profile))
      : latest === null
        ? said("screen.places.office-named")
        : null;
  if (latest === null) return inLine(by);
  const { correctedTo } = latest;
  const act: View =
    correctedTo === null
      ? said({ key: "screen.places.office-confirmed", values: { member: latest.by } })
      : together(
          said("screen.places.office-really"),
          gapless,
          entityNamed(origins.value.names, correctedTo),
          called(", "),
          said({ key: "screen.places.office-corrected", values: { member: latest.by } }),
        );
  // Who said that this is another said nothing of what that other was corrected to after.
  const onward: ViewPart =
    correctedTo === null || readAs === null || readAs === correctedTo
      ? null
      : together(said("screen.places.office-onward"), gapless, entityNamed(origins.value.names, readAs));
  return inLine(by, together(act, gapless, moment(latest.at)), onward);
}
