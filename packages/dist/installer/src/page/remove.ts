// The pages of removing a copy: what would be deleted and what stays, each by its name; each thing as it goes; and how it
// ended. Nothing is said to be gone but what the installer told of, and nothing to stay but what it saw.
import {
  called,
  checked,
  field,
  form,
  heading,
  identifier,
  layout,
  list,
  loading,
  row,
  section,
  strong,
  tag,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import type { Removal } from "../../contract.ts";
import { nameOf } from "../cloudflare/names.ts";
import type { Fault } from "./asks.ts";
import type { Flow, Going, State } from "./flow.ts";
import { button, faultSaid, line, lines, type Own, own, says } from "./parts.ts";

const names = (all: readonly string[]): View => list(all.map((name) => identifier(name)));
/** A kind of thing with each of its names, or nothing where there is none. */
const named = (word: Own, all: readonly string[], ...more: readonly Own[]): ViewPart =>
  all.length === 0
    ? null
    : row({ key: word, words: strong(says(word)), says: lines(...more.map((one) => says(one)), names(all)) });

const isMistyped = (fault: Fault | null): boolean =>
  fault !== null && fault !== "unreached" && fault.code === "name_not_typed";

// ---- what goes ----

type Store = Removal["fileStores"][number];
function filesSaid({ files }: Store): View {
  if (!files.known) return says("remove.files-unknown");
  const { number: count, isAll } = files.value;
  return says(isAll ? "remove.files" : "remove.files-least", { count });
}
const storeSaid = (copy: string, store: Store): View =>
  row({
    key: store.name,
    words: strong(says(store.name === nameOf(copy, "captured") ? "remove.captured" : "remove.published")),
    says: lines(filesSaid(store), identifier(store.name)),
  });

// canon:3xrp5p — What the founder is told and offered when the account already holds a copy
function goesSaid({ copy, programs, containers, fileStores, gateways, images }: Removal): View {
  const { name, address, finished } = copy;
  return layout(
    "sheet",
    programs.includes(name)
      ? row({ key: "record", words: strong(says("remove.record")), says: says("remove.record-says") })
      : null,
    ...fileStores.map((store) => storeSaid(name, store)),
    address === null
      ? null
      : row({
          key: "address",
          words: strong(says("remove.address")),
          says: lines(says("remove.address-says"), identifier(address)),
        }),
    named("remove.programs", programs, ...(finished ? [] : (["remove.programs-note"] as const))),
    named("remove.containers", containers),
    named("remove.gateways", gateways),
    named("remove.images", images),
  );
}

// ---- what stays ----

/** What is left, by what was seen as the removal was read and as it was done. */
// canon:hcz2z9 — No install overwrites another instance's fleet
function staysSaid({ gateways, stays, strange }: Removal, going: Going | null): View {
  const left = [...new Set([...stays.gateways, ...(going?.stays ?? [])])];
  const { providers } = stays;
  // Without leave for gateways nobody looked which AI providers the account was told of.
  const unseen: Own | null =
    providers.length > 0 || gateways.length > 0
      ? null
      : left.length > 0
        ? "remove.stays-unlooked"
        : "remove.stays-unseen";
  return layout(
    "sheet",
    named("remove.stays-gateways", left, "remove.stays-gateways-says"),
    providers.length === 0
      ? null
      : row({
          key: "providers",
          words: strong(says("remove.stays-providers")),
          says: lines(says("remove.stays-providers-says"), list(providers.map((name) => called(name)))),
        }),
    unseen === null ? null : row({ key: "unseen", words: says(unseen) }),
    stays.containersUnseen ? row({ key: "containers", words: says("remove.stays-containers") }) : null,
    named("remove.stays-strange", strange, "remove.stays-strange-says"),
    row({ key: "keys", words: says("remove.stays-keys") }),
    row({ key: "account", words: says("remove.stays-account") }),
    row({ key: "copies", words: says("remove.stays-copies") }),
  );
}

// ---- as it goes ----

const goneSaid = (gone: readonly string[], left: readonly string[]): View =>
  layout(
    "sheet",
    ...gone.map((name) => row({ key: name, words: identifier(name), end: tag(own("remove.is-gone"), { as: "good" }) })),
    ...left.map((name) =>
      row({ key: name, words: identifier(name), end: tag(own("remove.is-left"), { as: "attention" }) }),
    ),
  );

/** What the page says beside a stop: whether anything may be gone. */
const NOTES = { made: "remove.stop-made", nothing: "remove.stop-nothing" } as const;

function ways(flow: Flow): View {
  return layout(
    "acts",
    button("remove.again", "remove.again-means", () => flow.readsRemoval(), { tone: "primary" }),
    button("remove.account", "accounts.again-means", () => flow.looksAnew()),
    button("leave", "leave-means", () => flow.leaves(), { tone: "quiet" }),
  );
}

/** What removing the copy would delete, and the one button that does; then each thing as it goes. */
// canon:3xrp5p — What the founder is told and offered when the account already holds a copy
export function remove(flow: Flow, state: State): ViewPart {
  const { kept, removal, going, fault, barred, isSlow, timesRead } = state;
  const name = kept.removing ?? "";
  if (going !== null && fault === null)
    return [
      heading(own("purpose"), own("remove.going", { name }), says("remove.going-says")),
      going.left === null ? loading : goneSaid(going.gone, going.left),
      isSlow ? layout("note", says("remove.slow")) : null,
    ];
  const head = heading(
    own("purpose"),
    own("remove.heading", { name }),
    fault === null || isMistyped(fault) ? says("remove.says") : null,
  );
  if (fault !== null && !isMistyped(fault))
    return [
      head,
      faultSaid(fault, kept.isRemoving, NOTES),
      going?.left === null || going === null ? null : goneSaid(going.gone, going.left),
      ways(flow),
    ];
  if (removal === null) return [head, loading];
  const { copy } = removal;
  const typed = `typed-${timesRead}`;
  return [
    head,
    kept.isRemoving ? layout("box", says("remove.begun")) : null,
    layout("note", says("check.in-account", { account: kept.account?.name ?? "", name })),
    section(own("remove.goes"), goesSaid(removal)),
    section(own("remove.stays"), staysSaid(removal, null)),
    section(own("remove.confirm"), [
      line("remove.export"),
      line("remove.no-way-back"),
      form(
        field({
          name: typed,
          label: own("remove.type"),
          help: own("remove.type-help", { name: copy.name }),
          takes: "line",
          autocomplete: "off",
        }),
        isMistyped(fault) ? checked(false, says("stop.name_not_typed")) : null,
        barred === null ? null : layout("box", says(barred === "elsewhere" ? "remove.elsewhere" : "work.old-browser")),
        layout(
          "acts",
          // Not the primary one, so that Enter in the field deletes nothing.
          button("remove.go", "remove.go-means", (given) => flow.removes(given.typed(typed).trim())),
          button("back", "remove.back-means", () => flow.looksAnew(), { tone: "quiet" }),
        ),
      ),
    ]),
  ];
}

// ---- the end ----

/** How a removal ended. A page that was opened again afterwards has no list to show, and says so. */
export function removed(flow: Flow, { kept, removal, going }: State): ViewPart {
  const isTold = removal !== null && going !== null;
  const stays = isTold ? new Set([...removal.stays.gateways, ...going.stays]) : new Set<string>();
  // What was to go and that no answer told of, as where one was lost on the way.
  const unseen = !isTold
    ? []
    : [
        ...[...removal.gateways, ...removal.containers, ...removal.images],
        ...[...removal.fileStores.map(({ name }) => name), ...removal.programs],
      ].filter((name) => !going.gone.includes(name) && !stays.has(name));
  return [
    heading(own("purpose"), own("removed.heading", { name: kept.removing ?? "" }), says("removed.says")),
    isTold ? null : line("removed.no-list"),
    !isTold || going.gone.length === 0
      ? null
      : section(own("removed.gone"), [
          goneSaid(going.gone, []),
          going.isLater ? layout("note", says("removed.earlier")) : null,
        ]),
    unseen.length === 0 ? null : section(own("removed.unseen"), [line("removed.unseen-says"), names(unseen)]),
    isTold ? section(own("remove.stays"), staysSaid(removal, going)) : null,
    layout(
      "acts",
      button("removed.install", "removed.install-means", () => flow.installsAfter(), { tone: "primary" }),
      button("leave", "leave-means", () => flow.leaves()),
    ),
  ];
}
