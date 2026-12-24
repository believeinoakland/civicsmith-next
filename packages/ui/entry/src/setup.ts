// Setting up the team's Civicsmith: the founder claims it with the one-time password, and then sets what they like of
// it, in parts that stand apart. Only the claim is needed; every other part can wait, and is found again in Settings.

import { codeWord } from "@civicsmith/edge-words";
import type { InvitationMade, RosterEntry, WorkingCapability } from "@civicsmith/kernel-authority";
import type { RecoveryCode } from "@civicsmith/kernel-credentials";
import type {
  CourtNotice,
  HeldPlace,
  ProfileChoice,
  TeamFiscalYear,
  TeamLanguages,
  TeamZone,
  WantedPlace,
} from "@civicsmith/kernel-instance";
import type { AssistantReach, OwnersAi } from "@civicsmith/slice-ai-accounts";
import type { KeptAway } from "@civicsmith/slice-ai-catalog";
import type { DomainAsked, DomainCheck, DomainClaim, IdentitySettings } from "@civicsmith/slice-public-read";
import {
  type Ask,
  act,
  called,
  day,
  field,
  fold,
  form,
  gap,
  handedAddress,
  heading,
  identifier,
  layout,
  link,
  list,
  look,
  moment,
  type Phrase,
  paragraph,
  part,
  type Reading,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  strong,
  together,
  toKeep,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type CodesLeft, recoveryCodes } from "./codes.ts";
import { languageName, offeredLanguages } from "./languages.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  type Computer,
  computerField,
  handleTyped,
  newPassword,
  newPasswordFields,
  signsOn,
  wayTo,
  whetherStands,
} from "./parts.ts";

/** What is asked for an administrator, once they are one. */
type Reads = {
  readonly left?: CodesLeft;
  readonly identity?: IdentitySettings;
  readonly profiles?: { readonly profiles: ProfileChoice };
  readonly held?: readonly HeldPlace[];
  readonly wanted?: { readonly wanted: WantedPlace | null };
  readonly languages?: TeamLanguages;
  readonly court?: CourtNotice;
  readonly zone?: TeamZone;
  readonly year?: TeamFiscalYear;
  readonly kept?: KeptAway;
  readonly ai?: OwnersAi;
  readonly roster?: readonly RosterEntry[];
};
type Memory = {
  readonly computer: Computer | null;
  /** The handle the claim was made under, though signing in failed. */
  readonly claimed: string | null;
  readonly codes: readonly RecoveryCode[] | null;
  /** What was chosen where a choice opens what it needs. */
  readonly website: "yes" | "no" | null;
  readonly assistant: AssistantReach | null;
  readonly place: string | null;
  readonly named: "calendar_start" | "calendar_end" | null;
  readonly unasked: DomainAsked<DomainClaim>["unasked"];
  readonly offices: { readonly created: number; readonly held: number } | null;
  /** The offices added here, by the names given. */
  readonly added: readonly string[];
  readonly holder: string | null;
  /** Who must still agree to the administrator proposed here, while nobody is invited yet. */
  readonly awaited: readonly string[] | null;
  /** The secrets of links made here, each shown the one time they are answered. */
  readonly administrator: string | null;
  readonly member: string | null;
  readonly joinLink: string | null;
  readonly websiteKey: string | null;
};
type Setup = ScreenView<Reads, Memory>;

const SETUP = "/setup";
const value = <T>(reading: Reading<T | undefined> | undefined): T | null =>
  reading?.is === "read" ? (reading.value ?? null) : null;
/** A reading that is asked for whoever is shown it. */
const read = <K extends keyof Reads>({ readings }: Setup, name: K): Reading<NonNullable<Reads[K]>> =>
  (readings[name] ?? { is: "waiting" }) as Reading<NonNullable<Reads[K]>>;

/** That an answer is kept, said beside it. */
// canon:f02fb3 — Set up your team's Civicsmith
const saved = (...given: readonly ViewPart[]): View =>
  row({ mark: withIcon("accepted"), words: [said("screen.setup.saved"), called(" "), ...given] });

// canon:ad1tdc — The claim page and setup say plainly who controls the copy
const whoControls = (name: string): View =>
  fold(
    name,
    "screen.setup.controls",
    together(layout("note", said("screen.setup.controls-says")), layout("note", said("screen.setup.controls-do"))),
  );

// ---- the claim ----

// canon:mxzd2f — Claim it with the one-time password, choosing your handle and your own password
function claiming({ address, memory, remember, device }: Setup): View {
  const computer = memory.computer ?? (device.own ? "own" : null);
  const claimed = memory.claimed !== null;
  return part(
    1,
    "screen.setup.claim",
    "screen.setup.claim-why",
    "needed",
    form(
      claimed
        ? paragraph(said({ key: "screen.setup.claimed-not-in", values: { handle: memory.claimed ?? "" } }))
        : together(
            layout("note", said("screen.setup.claim-says")),
            whoControls("controls-claim"),
            field({
              name: "one-time",
              label: "screen.setup.one-time",
              help: "screen.setup.one-time-help",
              takes: "line",
              autocomplete: "off",
              ...(address.secret !== null && { starts: address.secret }),
            }),
            field({
              name: "handle",
              label: "screen.entry.handle",
              help: "screen.setup.handle-help",
              takes: "line",
              autocomplete: "username",
            }),
          ),
      ...newPasswordFields("screen.entry.password"),
      computerField(computer, (chosen) => remember({ computer: chosen })),
      act(OPS.signIn, {
        args: ({ typed }) => {
          const handle = memory.claimed ?? handleTyped(typed("handle"));
          if (!claimed && typed("one-time").trim() === "") return { missing: "screen.setup.one-time-needed" };
          if (handle === "") return { missing: "screen.join.handle-needed" };
          const password = newPassword(typed);
          if (typeof password !== "string") return password;
          return computer === null ? { missing: "screen.entry.device-needed" } : { handle, password, computer };
        },
        first: async (args, { typed }, send) => {
          if (!claimed) {
            const { handle, password } = args;
            await send(OPS.claim, { oneTime: typed("one-time").trim(), handle, password });
            // Should signing in fail now, the claim is spent: the same press then only signs in.
            remember({ claimed: String(handle) });
          }
          return args;
        },
        label: "screen.setup.claim-it",
        tone: "primary",
        signs: signsOn,
        opens: SETUP,
      }),
    ),
    { open: true },
  );
}

/** The parts that come once it is claimed, in their order. */
// canon:xm97kp — Set up and claim: claiming and setting up
const LATER = [
  ["screen.setup.team", "screen.setup.team-why"],
  ["screen.setup.places", "screen.setup.places-why"],
  ["screen.setup.offices", "screen.setup.offices-why"],
  ["screen.setup.privacy", "screen.setup.privacy-why"],
  ["screen.setup.assistant", "screen.setup.assistant-why"],
  ["screen.setup.security", "screen.setup.security-why"],
  ["screen.setup.administrators", "screen.setup.administrators-why"],
  ["screen.setup.members", "screen.setup.members-why"],
] as const;

const unclaimed = (view: Setup): View =>
  together(
    layout(
      "parts",
      claiming(view),
      layout("note", said("screen.setup.then")),
      ...LATER.map(([title, why], index) => part(index + 2, title, why, "later", null)),
    ),
    layout(
      "small",
      said("screen.setup.claimed-already"),
      called(" "),
      link(screenAddress(AT.front), said("screen.entry.to-sign-in")),
    ),
  );

// ---- the parts, for an administrator ----

function codes({ me, memory, readings, remember }: Setup): View {
  return part(
    1,
    "screen.setup.claim",
    "screen.setup.claim-why",
    "done",
    together(
      layout("note", said({ key: "screen.setup.claimed", values: { handle: me?.member ?? "" } })),
      recoveryCodes(readings.left as Reading<CodesLeft> | undefined, memory.codes, (made) => remember({ codes: made })),
    ),
    { open: true },
  );
}

const nameOf = ({ shown }: IdentitySettings): string | null =>
  typeof shown.team === "string" ? null : shown.team.displayName;

/** One line for the team: its name with its short name; that none is recorded; or that it could not be read, which the
 *  shell says of the reading. */
// canon:f02fb3 — Set up your team's Civicsmith
// canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
function teamLine(settings: IdentitySettings): View {
  const { team } = settings.shown;
  if (team === "team_unrecorded") return paragraph(said("screen.setup.team-none"));
  if (team === "team_untold") return paragraph(undetermined(said(codeWord("public-read", team))));
  return team.displayName === null
    ? paragraph(said("screen.setup.team-unnamed"), called(" "), identifier(team.slug))
    : saved(written(team.displayName), called(" · "), identifier(team.slug));
}

const base64 = async (file: Blob): Promise<string> => {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let text = "";
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text);
};

const checkSaid = (check: DomainCheck): View =>
  check.verdict === "undetermined"
    ? undetermined(said(codeWord("public-read", check.why)))
    : together(
        said(codeWord("public-read", check.verdict)),
        check.verdict === "verified" ? null : together(called(". "), said(codeWord("public-read", check.why))),
        called(" · "),
        moment(check.at),
      );

/** The team's own website: the one file that shows it is the team's, and what came of looking for it. */
// canon:5ckr3n — If your team has a website of its own, choose “Yes” and verify its address
function website({ memory, remember }: Setup, { domain }: IdentitySettings): View {
  const asked = memory.website ?? (domain === null ? null : "yes");
  const unasked = memory.unasked;
  return together(
    field({
      name: "website",
      label: "screen.setup.website",
      takes: {
        one: [
          { value: "yes", words: said("screen.setup.website-yes"), means: "screen.setup.website-yes-means" },
          { value: "no", words: said("screen.setup.website-no") },
        ],
      },
      atOnce: { stands: asked ?? "", choose: (one) => remember({ website: one === "yes" ? "yes" : "no" }) },
    }),
    asked !== "yes"
      ? asked === null || domain === null
        ? null
        : // Choosing no is no act: what was claimed is named until it is taken back.
          together(
            paragraph(said("screen.setup.website-claimed"), called(" "), identifier(domain.host)),
            act(OPS.claimDomain, {
              args: () => ({ host: null }),
              label: "screen.setup.website-drop",
              tone: "primary",
              then: ({ written: made }) => remember({ unasked: made.unasked }),
            }),
          )
      : together(
          field({
            name: "host",
            label: "screen.setup.host",
            help: "screen.setup.host-help",
            takes: "line",
            ...(domain !== null && { starts: domain.host }),
          }),
          act(OPS.claimDomain, {
            args: ({ typed }) =>
              typed("host").trim() === "" ? { missing: "screen.setup.host-needed" } : { host: typed("host").trim() },
            label: "screen.setup.host-save",
            then: ({ written: made }) => remember({ unasked: made.unasked }),
          }),
          domain === null
            ? null
            : together(
                saved(
                  identifier(domain.host),
                  called(" · "),
                  domain.latest === null ? gap("nobody") : checkSaid(domain.latest),
                ),
                unasked === null
                  ? null
                  : layout(
                      "note",
                      said(codeWord("public-read", unasked.why)),
                      unasked.why === "host_held" ? together(called(" "), moment(unasked.until)) : null,
                    ),
                domain.file === null
                  ? null
                  : together(
                      paragraph(
                        said("screen.setup.file-says"),
                        called(" "),
                        identifier(`https://${domain.host}${domain.file.path}`),
                      ),
                      toKeep({ text: domain.file.text, file: domain.file.path.split("/").at(-1) ?? "" }),
                    ),
                act(OPS.checkDomain, {
                  args: () => ({}),
                  then: ({ written: made }) => remember({ unasked: made.unasked }),
                }),
              ),
        ),
  );
}

// canon:y3cawk — Open “Your team”: type its name as people should read it, and add its logo if it has one
const team = (view: Setup): View => {
  const settings = value(view.readings.identity);
  const name = settings === null ? null : nameOf(settings);
  return part(
    2,
    "screen.setup.team",
    "screen.setup.team-why",
    name === null ? "optional" : "done",
    state(read(view, "identity"), (now) =>
      together(
        teamLine(now),
        field({
          name: "team-name",
          label: "screen.setup.team-name",
          help: "screen.setup.team-name-help",
          takes: "line",
          most: 120,
          ownWords: true,
          ...(name !== null && { starts: name }),
        }),
        act(OPS.setDisplayName, {
          args: ({ typed }) =>
            typed("team-name").trim() === ""
              ? { missing: "screen.setup.team-name-needed" }
              : { name: typed("team-name").trim() },
          label: "screen.setup.team-name-save",
          tone: name === null ? "primary" : "quiet",
        }),
        // canon:nasjdn — A team may add its own logo; it is optional, and the team's name is always in words too
        fold(
          "logo",
          "screen.setup.logo",
          together(
            now.shown.logo === null ? null : saved(said("screen.setup.logo-held")),
            field({
              name: "logo",
              label: "screen.setup.logo-file",
              help: "screen.setup.logo-help",
              takes: { file: "image/png,image/jpeg" },
            }),
            act(OPS.setLogo, {
              args: ({ file }) => (file("logo") === null ? { missing: "screen.setup.logo-needed" } : { picture: null }),
              first: async (_, { file }) => {
                const picture = file("logo");
                return picture === null ? { missing: "screen.setup.logo-needed" } : { picture: await base64(picture) };
              },
            }),
          ),
        ),
        website(view, now),
      ),
    ),
  );
};

type Zones = readonly { readonly value: string; readonly words: View }[];
const ZONES = new Map<string, Zones>();
/** Every time zone this browser knows, by its name in the reader's language. Each language's are named once, since that
 *  takes long and the screen is drawn often. */
function zones(language: string): Zones {
  const named =
    ZONES.get(language) ??
    Intl.supportedValuesOf("timeZone").map((zone) => {
      const name = new Intl.DateTimeFormat(language, { timeZone: zone, timeZoneName: "longGeneric" })
        .formatToParts(0)
        .find(({ type }) => type === "timeZoneName")?.value;
      return { value: zone, words: called(name ?? zone) };
    });
  ZONES.set(language, named);
  return named;
}

function zone(view: Setup): View {
  return state(read(view, "zone"), ({ zone: stands }) =>
    together(
      stands === null ? null : saved(identifier(stands)),
      field({
        name: "zone",
        label: "screen.setup.zone",
        help: stands === null ? "screen.setup.zone-help" : "screen.setup.zone-other",
        takes: "line",
        starts: stands ?? new Intl.DateTimeFormat().resolvedOptions().timeZone,
        suggests: zones(view.liking.language),
      }),
      act(OPS.setTeamZone, {
        args: ({ typed }) =>
          typed("zone").trim() === "" ? { missing: "screen.setup.zone-needed" } : { zone: typed("zone").trim() },
        reason: "none",
      }),
    ),
  );
}

function fiscalYear(view: Setup): View {
  const { memory, remember } = view;
  return fold(
    "year",
    "screen.setup.year",
    state(read(view, "year"), ({ fiscalYear: stands }) => {
      const named = memory.named ?? (stands === null ? null : (`calendar_${stands.namedBy}` as const));
      return together(
        layout("note", said("screen.setup.year-says")),
        stands === null ? null : saved(identifier(stands.start)),
        field({
          name: "year-start",
          label: "screen.setup.year-start",
          help: "screen.setup.year-start-help",
          takes: "line",
          most: 5,
          ...(stands !== null && { starts: stands.start }),
        }),
        field({
          name: "year-named",
          label: "screen.setup.year-named",
          takes: {
            one: [
              { value: "calendar_start", words: said("screen.setup.year-by-start") },
              { value: "calendar_end", words: said("screen.setup.year-by-end") },
            ],
          },
          atOnce: {
            stands: named ?? "",
            choose: (one) => remember({ named: one === "calendar_start" ? "calendar_start" : "calendar_end" }),
          },
        }),
        act(OPS.setTeamFiscalYear, {
          args: ({ typed }) =>
            named === null || typed("year-start").trim() === ""
              ? { missing: "screen.setup.year-needed" }
              : {
                  fiscalYear: {
                    start: typed("year-start").trim(),
                    namedBy: named === "calendar_start" ? "start" : "end",
                  },
                },
          reason: "none",
        }),
      );
    }),
  );
}

/** What stands for a place that Civicsmith doesn't hold, among those it does. */
const ELSEWHERE = "elsewhere";

/** The places held, one added at a time, none beforehand; and one that isn't held, by its name. */
// canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
function choosePlaces(view: Setup): View {
  const { memory, remember } = view;
  return state(read(view, "profiles"), ({ profiles }) =>
    state(read(view, "held"), (held) => {
      const chosen = profiles as readonly string[];
      const named = (id: string): View => called(held.find(({ profile }) => profile === id)?.name ?? id);
      const open = held.filter(({ profile, test }) => !test && !chosen.includes(profile));
      return together(
        ...chosen.map((id) =>
          row({
            key: `place-${id}`,
            words: saved(named(id)),
            end: act(OPS.chooseProfiles, {
              args: () => ({ profiles: chosen.filter((one) => one !== id) }),
              label: "screen.setup.place-drop",
              tone: "quiet",
              reason: "none",
            }),
          }),
        ),
        field({
          name: "place",
          label: chosen.length === 0 ? "screen.setup.place" : "screen.setup.place-more",
          takes: {
            one: [
              ...open.map(({ profile, name, covers }) => ({
                value: profile,
                words: together(called(name), covers.length === 0 ? null : called(` · ${covers.join(", ")}`)),
              })),
              { value: ELSEWHERE, words: said("screen.setup.place-other"), means: "screen.setup.place-other-means" },
            ],
          },
          atOnce: { stands: memory.place ?? "", choose: (place) => remember({ place }) },
        }),
        memory.place === null || memory.place === ELSEWHERE
          ? null
          : act(OPS.chooseProfiles, {
              args: () => ({ profiles: [...chosen, memory.place ?? ""] }),
              label: "screen.setup.place-add",
              tone: "primary",
              reason: "none",
              then: () => remember({ place: null }),
            }),
        state(read(view, "wanted"), ({ wanted }) =>
          together(
            wanted === null ? null : saved(written(wanted.name)),
            memory.place !== ELSEWHERE
              ? null
              : together(
                  field({
                    name: "wanted",
                    label: "screen.setup.place-name",
                    help: "screen.setup.place-name-help",
                    takes: "line",
                    most: 200,
                  }),
                  act(OPS.nameWantedPlace, {
                    args: ({ typed }) =>
                      typed("wanted").trim() === ""
                        ? { missing: "screen.setup.place-name-needed" }
                        : { name: typed("wanted").trim() },
                    reason: "none",
                    then: () => remember({ place: null }),
                  }),
                ),
          ),
        ),
      );
    }),
  );
}

const languages = (view: Setup): View =>
  state(read(view, "languages"), ({ languages: stand }) =>
    together(
      ...stand.map((one) =>
        row({
          key: `language-${one}`,
          words: saved(languageName(one)),
          end: act(OPS.setTeamLanguages, {
            args: () => ({ languages: stand.filter((other) => other !== one) }),
            label: "screen.setup.language-drop",
            tone: "quiet",
            reason: "none",
          }),
        }),
      ),
      field({
        name: "language",
        label: "screen.setup.language",
        help: "screen.setup.language-help",
        takes: "line",
        suggests: offeredLanguages(),
      }),
      act(OPS.setTeamLanguages, {
        args: ({ typed }) =>
          typed("language").trim() === ""
            ? { missing: "screen.setup.language-needed" }
            : { languages: [...stand, typed("language").trim()] },
        label: "screen.setup.language-add",
        reason: "none",
      }),
    ),
  );

// canon:y1ahmd — Open “Where your team works”: choose your place, and the languages your members read
const places = (view: Setup): View =>
  part(
    3,
    "screen.setup.places",
    "screen.setup.places-why",
    (value(view.readings.profiles)?.profiles.length ?? 0) > 0 ? "done" : "optional",
    together(
      layout("note", said("screen.setup.places-says")),
      choosePlaces(view),
      section("screen.setup.languages", languages(view)),
      section("screen.setup.zone-title", zone(view)),
      fiscalYear(view),
    ),
  );

// canon:4wkwsy — Open “The officials you deal with”: check the offices and who holds them, then confirm the list
const offices = ({ memory, remember }: Setup): View => {
  // Each office has a field of its own, so that the next begins blank.
  const office = `office-${memory.added.length}`;
  let adding = "";
  return part(
    4,
    "screen.setup.offices",
    "screen.setup.offices-why",
    memory.offices === null && memory.added.length === 0 ? "optional" : "done",
    together(
      layout("note", said("screen.setup.offices-says")),
      act(OPS.seedOffices, {
        args: () => ({}),
        reason: "none",
        then: ({ written: made }) => remember({ offices: { created: made.created.length, held: made.held } }),
      }),
      memory.offices === null
        ? null
        : saved(
            said({
              key: "screen.setup.offices-entered",
              values: { created: memory.offices.created, held: memory.offices.held },
            }),
          ),
      layout("note", said(whetherStands("people", "screen.setup.offices-check", "screen.setup.offices-check-until"))),
      wayTo("people") ?? wayTo("places"),
      memory.added.length === 0 ? null : saved(called(memory.added.join(", "))),
      field({ name: office, label: "screen.setup.office", help: "screen.setup.office-help", takes: "line" }),
      act(OPS.createEntity, {
        args: ({ typed }) =>
          typed(office).trim() === ""
            ? { missing: "screen.setup.office-needed" }
            : { kind: "office", label: typed(office).trim(), aliases: [] },
        first: async (args) => {
          adding = args.label;
          return args;
        },
        label: "screen.setup.office-add",
        reason: "none",
        then: () => remember({ added: [...memory.added, adding] }),
      }),
    ),
  );
};

// canon:hgv5ve — Open “Privacy and the law” and read who will see facts about people
// canon:j0yabq — In “Privacy and the law”, choose whether members are told what a court can reach
const privacy = (view: Setup): View => {
  const tell = value(view.readings.court)?.tell ?? null;
  return part(
    5,
    "screen.setup.privacy",
    "screen.setup.privacy-why",
    tell === null ? "optional" : "done",
    together(
      layout("note", said("screen.setup.people-seen")),
      layout("note", said("screen.setup.court-says")),
      state(read(view, "court"), (notice) =>
        together(
          notice.tell === null
            ? null
            : saved(said(notice.tell ? "screen.setup.court-tells" : "screen.setup.court-tells-not")),
          field({
            name: "tell",
            label: "screen.setup.court-tell",
            help: "screen.setup.court-tell-help",
            takes: {
              one: [
                { value: "yes", words: said("screen.setup.court-yes") },
                { value: "no", words: said("screen.setup.court-no") },
              ],
            },
          }),
          act(OPS.setCourtNotice, {
            args: ({ chosen }) =>
              chosen("tell") === null ? { missing: "screen.setup.court-needed" } : { tell: chosen("tell") === "yes" },
            label: "screen.setup.court-save",
            reason: "none",
          }),
        ),
      ),
    ),
  );
};

const REACHES: readonly Exclude<AssistantReach, "none">[] = ["team", "members", "team_and_members"];
const REACH_MEANS = {
  team: "screen.setup.assistant-team",
  members: "screen.setup.assistant-own",
  team_and_members: "screen.setup.assistant-both",
} as const;

const NO_MEANS = whetherStands("providers", "screen.setup.assistant-no-means", "screen.setup.assistant-no-means-until");

/** How members reach the assistant, which is chosen once; or that the material is kept away from AI, which is what "No"
 *  means, and stays open afterwards. */
// canon:dtzytt — Open “The AI assistant”, read what it is, then choose whether your team uses it
// canon:er5np5 — The founder chooses how members reach the assistant
// canon:1tn9ty — Keep-away
function assistant(view: Setup): View {
  const { memory, remember } = view;
  const reached = value(view.readings.ai)?.assistantChosen ?? null;
  const keepAway = act(OPS.keepFromAi, {
    args: ({ reason: why }) => ({ what: { kind: "team" as const }, on: true, reason: why }),
  });
  const chosen = memory.assistant;
  return part(
    6,
    "screen.setup.assistant",
    "screen.setup.assistant-why",
    value(view.readings.kept)?.on === true || reached !== null ? "done" : "optional",
    state(read(view, "kept"), ({ on, by, at, reason }) =>
      on
        ? together(
            layout("note", said("screen.setup.kept-away")),
            reason === null ? null : paragraph(written(reason)),
            by === null || at === null ? null : saved(called(by), called(" · "), day(at.slice(0, 10))),
            layout(
              "note",
              said(whetherStands("providers", "screen.setup.kept-away-undo", "screen.setup.kept-away-undo-until")),
            ),
            wayTo("providers"),
          )
        : together(
            layout("note", said("screen.setup.assistant-says")),
            layout("note", said("screen.setup.assistant-goes")),
            state(read(view, "ai"), ({ assistantChosen }) =>
              assistantChosen !== null
                ? together(
                    saved(
                      said(codeWord("ai-accounts", assistantChosen.reach)),
                      called(" · "),
                      called(assistantChosen.by),
                      called(" · "),
                      day(assistantChosen.at.slice(0, 10)),
                    ),
                    layout(
                      "note",
                      said(
                        whetherStands(
                          "providers",
                          "screen.setup.assistant-connect",
                          "screen.setup.assistant-connect-until",
                        ),
                      ),
                    ),
                    wayTo("providers"),
                    fold("keep-away", "screen.setup.assistant-no", together(layout("note", said(NO_MEANS)), keepAway)),
                  )
                : together(
                    field({
                      name: "assistant",
                      label: "screen.setup.assistant-use",
                      takes: {
                        one: [
                          ...REACHES.map((reach) => ({
                            value: reach,
                            words: said(codeWord("ai-accounts", reach)),
                            means: REACH_MEANS[reach],
                          })),
                          {
                            value: "none",
                            words: said("screen.setup.assistant-no"),
                            means: NO_MEANS,
                          },
                        ],
                      },
                      atOnce: {
                        stands: chosen ?? "",
                        choose: (one) => remember({ assistant: REACHES.find((reach) => reach === one) ?? "none" }),
                      },
                    }),
                    chosen === null
                      ? null
                      : chosen === "none"
                        ? keepAway
                        : act(OPS.chooseAssistant, {
                            args: () => ({ reach: chosen }),
                            tone: "primary",
                            reason: "none",
                          }),
                  ),
            ),
          ),
    ),
  );
}

/** Where the team's Civicsmith is met: its public address, or while that is unknown or unread the one this page was
 *  opened at, which leads to the same place. */
const ownAddress = ({ readings }: Setup): string =>
  value(readings.identity)?.origin ?? globalThis.location?.origin ?? "";

/** A link that was made, shown once: whoever made it sends it themselves. */
// canon:r78066 — An invitation is a one-time link, sent by the administrator's own channel
const handed = (view: Setup, address: string, says: Phrase): View =>
  together(paragraph(said(says)), toKeep({ text: `${ownAddress(view)}${address}` }));

// canon:0s66vn — The founder records who holds the hosting account, and may add a second administrator
// canon:hd52ne — One administrator is enough
const administrators = (view: Setup): View => {
  const { memory, remember } = view;
  const count = value(view.readings.roster)?.filter(({ administrator, active }) => administrator && active).length ?? 0;
  return part(
    8,
    "screen.setup.administrators",
    "screen.setup.administrators-why",
    count > 1 && memory.holder !== null ? "done" : "optional",
    together(
      field({
        name: "holder",
        label: "screen.setup.holder",
        help: "screen.setup.holder-help",
        takes: "line",
        ownWords: true,
      }),
      act(OPS.recordHostingHolder, {
        args: ({ typed }) =>
          typed("holder").trim() === ""
            ? { missing: "screen.setup.holder-needed" }
            : { holder: typed("holder").trim() },
        then: ({ written: made }) => remember({ holder: made.holder }),
      }),
      memory.holder === null ? null : saved(written(memory.holder)),
      // canon:6trghc — Setup recommends a second administrator once
      state(read(view, "roster"), () =>
        layout("note", said(count > 1 ? "screen.setup.second-agreed" : "screen.setup.second-says")),
      ),
      field({ name: "second", label: "screen.setup.second", help: "screen.setup.cover-help", takes: "line" }),
      act(OPS.endorseAdministrator, {
        args: ({ typed }) =>
          typed("second").trim() === ""
            ? { missing: "screen.setup.cover-needed" }
            : { candidate: { cover: typed("second").trim() } },
        label: "screen.setup.second-invite",
        // Nobody is invited until every administrator has agreed, and a link shown before stays: it can't be had again.
        then: ({ written: made }) =>
          remember(
            made.invitation === null
              ? { awaited: made.outstanding }
              : { administrator: made.invitation.secret, awaited: null },
          ),
      }),
      memory.awaited === null
        ? null
        : together(paragraph(said("screen.setup.second-awaits")), list(memory.awaited.map((one) => called(one)))),
      memory.administrator === null
        ? null
        : handed(view, handedAddress("invitation", memory.administrator), "screen.setup.link-made"),
    ),
  );
};

const CAPABILITIES: readonly WorkingCapability[] = ["contribute", "publish", "create_projects"];
const mayDo = (name: string): View =>
  field({
    name,
    label: "screen.setup.may",
    takes: {
      any: CAPABILITIES.map((one) => ({ value: one, words: said(codeWord("authority", one)) })),
    },
  });
const ticked = (all: readonly string[]): readonly WorkingCapability[] =>
  CAPABILITIES.filter((one) => all.includes(one));
const capField = (name: string): View =>
  field({ name, label: "screen.setup.cap", help: "screen.setup.cap-help", takes: "number" });

// canon:g03xvz — An administrator invites the first members, and is offered a side trip to say who the team is
const members = (view: Setup): View => {
  const { memory, remember } = view;
  return part(
    9,
    "screen.setup.members",
    "screen.setup.members-why",
    (value(view.readings.roster)?.length ?? 0) > 1 ? "done" : "optional",
    together(
      field({ name: "cover", label: "screen.setup.cover", help: "screen.setup.cover-help", takes: "line" }),
      mayDo("may"),
      act(OPS.inviteMember, {
        args: ({ typed, ticked: all }) =>
          typed("cover").trim() === ""
            ? { missing: "screen.setup.cover-needed" }
            : { cover: typed("cover").trim(), capabilities: ticked(all("may")) },
        then: ({ written: made }: { readonly written: InvitationMade }) => remember({ member: made.secret }),
      }),
      memory.member === null
        ? null
        : handed(view, handedAddress("invitation", memory.member), "screen.setup.link-made"),
      fold(
        "join-link",
        "screen.setup.join-link",
        together(
          layout("note", said("screen.setup.join-link-says")),
          wayTo("settings"),
          mayDo("link-may"),
          capField("link-cap"),
          act(OPS.setJoinLink, {
            args: ({ typed, ticked: all }) =>
              typed("link-cap") === ""
                ? { missing: "screen.setup.cap-needed" }
                : { on: true, capabilities: ticked(all("link-may")), dailyCap: Number(typed("link-cap")) },
            label: "screen.setup.join-link-make",
            then: ({ written: made }) => remember({ joinLink: made.link }),
          }),
          memory.joinLink === null
            ? null
            : handed(view, handedAddress("join_link", memory.joinLink), "screen.setup.join-link-made"),
        ),
      ),
      fold(
        "website-key",
        "screen.setup.website-key",
        together(
          layout("note", said("screen.setup.website-key-says")),
          mayDo("key-may"),
          capField("key-cap"),
          act(OPS.createWebsiteKey, {
            args: ({ typed, ticked: all }) =>
              typed("key-cap") === ""
                ? { missing: "screen.setup.cap-needed" }
                : { capabilities: ticked(all("key-may")), dailyCap: Number(typed("key-cap")), invitationDays: null },
            then: ({ written: made }) => remember({ websiteKey: made.key }),
          }),
          memory.websiteKey === null
            ? null
            : together(layout("note", said("screen.setup.website-key-made")), toKeep({ text: memory.websiteKey })),
        ),
      ),
    ),
  );
};

const security: View = part(
  7,
  "screen.setup.security",
  "screen.setup.security-why",
  "done",
  together(
    layout("note", said("screen.setup.security-says")),
    layout("note", said("screen.setup.security-own")),
    wayTo("security"),
  ),
);

const parts = (view: Setup): View =>
  together(
    layout(
      "parts",
      codes(view),
      team(view),
      places(view),
      offices(view),
      privacy(view),
      assistant(view),
      security,
      administrators(view),
      members(view),
    ),
    section(
      "screen.setup.ready",
      together(
        row({
          mark: withIcon("accepted"),
          words: [strong(said("screen.setup.is-ready")), called(" "), said("screen.setup.ready-says")],
        }),
        wayTo("settings"),
        whoControls("controls-end"),
        layout("acts", link("/", withIcon("next", said("screen.setup.open")), { as: "primary" })),
      ),
    ),
  );

const administers = (me: Setup["me"]): boolean => me?.administrator === true;

// canon:f02fb3 — Set up your team's Civicsmith
export const setup: Screen<Reads, Memory> = {
  id: "setup",
  at: AT.setup,
  frame: "setup",
  title: "screen.setup.path",
  memory: {
    computer: null,
    claimed: null,
    codes: null,
    website: null,
    assistant: null,
    place: null,
    named: null,
    unasked: null,
    offices: null,
    added: [],
    holder: null,
    awaited: null,
    administrator: null,
    member: null,
    joinLink: null,
    websiteKey: null,
  },
  // canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
  asks: (_, __, me): { readonly [K in keyof Reads]: Ask<Reads[K]> } =>
    administers(me)
      ? {
          left: look(OPS.recoveryCodesLeft, {}),
          identity: look(OPS.identitySettings, {}),
          profiles: look(OPS.profiles, {}),
          held: look(OPS.heldPlaces, {}),
          wanted: look(OPS.wantedPlace, {}),
          languages: look(OPS.teamLanguages, {}),
          court: look(OPS.courtNotice, {}),
          zone: look(OPS.teamZone, {}),
          year: look(OPS.teamFiscalYear, {}),
          kept: look(OPS.keptFromAi, { project: null }),
          ai: look(OPS.ownersAi, { of: { kind: "team" } }),
          roster: look(OPS.roster, {}),
        }
      : {},
  draw: (view) =>
    together(
      heading(
        "screen.setup.purpose",
        "screen.setup.title",
        said(
          view.me === null
            ? "screen.setup.lede"
            : administers(view.me)
              ? "screen.setup.after"
              : "screen.setup.not-yours",
        ),
      ),
      view.me === null
        ? unclaimed(view)
        : administers(view.me)
          ? parts(view)
          : layout("acts", link("/", said("screen.join.home"), { as: "primary" })),
    ),
};
