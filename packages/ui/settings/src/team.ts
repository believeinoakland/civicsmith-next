// The team's own settings: its name, logo and website, its languages and time zone, what members are told, who holds its
// hosting, the copies taken of its record, what it has at stake, and its usual bar. An administrator changes them; any
// other member reads what concerns them.

import { codeWord } from "@civicsmith/edge-words";
import type { TeamBarSet, TeamFiscalYear } from "@civicsmith/kernel-instance";
import type { DomainAsked, DomainCheck, DomainClaim, IDENTITY_LIMITS, SetTo } from "@civicsmith/slice-public-read";
import {
  type Ask,
  act,
  called,
  empty,
  facts,
  field,
  fold,
  gap,
  grade,
  heading,
  identifier,
  layout,
  look,
  moment,
  type Phrase,
  paragraph,
  quiet,
  type Reading,
  row,
  type Screen,
  type ScreenView,
  said,
  section,
  state,
  strong,
  tag,
  together,
  toKeep,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { languageChoices, languageName } from "./languages.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, done, line, memberNamed, pageAt, space, type Turned, turning, waysTo } from "./parts.ts";
import { type Zones, zoneName, zoneNames } from "./zones.ts";

type Reads = {
  readonly identity: Answer<"identitySettings">;
  readonly languages: Answer<"teamLanguages">;
  readonly zone: Answer<"teamZone">;
  readonly year: Answer<"teamFiscalYear">;
  readonly bar: Answer<"teamDefaultBar">;
  /** An administrator's alone. */
  readonly court?: Answer<"courtNotice">;
  readonly copies?: Answer<"exportLog">;
};
type Memory = {
  /** Why the website could not be asked just now. */
  readonly unasked: DomainAsked<DomainClaim>["unasked"];
  /** Who was recorded on this visit as holding the hosting account. */
  readonly holder: string | null;
  readonly named: "calendar_start" | "calendar_end" | null;
  readonly turned: Turned;
  /** What names the time zones to choose from; `null` until the screen has begun. */
  readonly zones: ((language: string) => Zones) | null;
};
type Team = ScreenView<Reads, Memory>;

const STATEMENT: (typeof IDENTITY_LIMITS)["stake"] = 1000;
const NAME: (typeof IDENTITY_LIMITS)["displayName"] = 120;

/** Who set something last, and when. */
const setBy = ({ by, at }: { readonly by: string; readonly at: string }): View =>
  together(said("screen.team.set-by"), space, memberNamed(by), called(" · "), moment(at));

// ---- its name and look ----

const base64 = async (file: Blob): Promise<string> => {
  let bytes = "";
  for (const byte of new Uint8Array(await file.arrayBuffer())) bytes += String.fromCharCode(byte);
  return btoa(bytes);
};

/** What the team is called, which is never said to be none where that could not be told. */
// canon:4za2hj — The team's display name leads where people read, its short name where an address or a signature is shown
function nameSaid({ shown }: Reads["identity"]): View {
  const { team } = shown;
  if (team === "team_unrecorded") return said("screen.setup.team-none");
  if (team === "team_untold") return undetermined(said(codeWord("public-read", team)));
  return team.displayName === null
    ? together(said("screen.setup.team-unnamed"), space, identifier(team.slug))
    : together(strong(written(team.displayName)), called(" · "), identifier(team.slug));
}

const nameAndLook = (identity: Reads["identity"]): View => {
  const { team, logo } = identity.shown;
  const name = typeof team === "string" ? null : team.displayName;
  return together(
    paragraph(nameSaid(identity)),
    field({
      name: "name",
      label: "screen.setup.team-name",
      help: "screen.team.name-help",
      takes: "line",
      most: NAME,
      ownWords: true,
      ...(name !== null && { starts: name }),
    }),
    layout(
      "acts",
      act(OPS.setDisplayName, {
        key: "save",
        label: "screen.setup.team-name-save",
        args: ({ typed }) =>
          typed("name").trim() === "" ? { missing: "screen.setup.team-name-needed" } : { name: typed("name").trim() },
      }),
      name === null
        ? null
        : act(OPS.setDisplayName, {
            key: "none",
            label: "screen.team.name-none",
            tone: "quiet",
            args: () => ({ name: null }),
          }),
    ),
    // canon:nasjdn — A team may add its own logo; it is optional, and the team's name is always in words too
    logo === null ? null : paragraph(said("screen.setup.logo-held")),
    field({
      name: "logo",
      label: "screen.setup.logo",
      help: "screen.setup.logo-help",
      takes: { file: "image/png,image/jpeg" },
    }),
    layout(
      "acts",
      act(OPS.setLogo, {
        key: "save",
        label: logo === null ? "screen.team.logo-add" : "screen.team.logo-change",
        icon: "add",
        args: ({ file }) => (file("logo") === null ? { missing: "screen.setup.logo-needed" } : { picture: null }),
        first: async (_, { file }) => {
          const picture = file("logo");
          return picture === null ? { missing: "screen.setup.logo-needed" } : { picture: await base64(picture) };
        },
      }),
      logo === null
        ? null
        : act(OPS.setLogo, {
            key: "none",
            label: "screen.team.logo-none",
            tone: "quiet",
            args: () => ({ picture: null }),
          }),
    ),
  );
};

// ---- its website ----

/** What came of looking for the team's file at its website. */
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
const checkSaid = (check: DomainCheck | null): View =>
  check === null
    ? gap("nobody")
    : line(
        check.verdict === "undetermined"
          ? undetermined(said(codeWord("public-read", check.why)))
          : check.verdict === "verified"
            ? tag(codeWord("public-read", check.verdict), { as: "good" })
            : together(
                said(codeWord("public-read", check.verdict)),
                called(". "),
                said(codeWord("public-read", check.why)),
              ),
        moment(check.at),
      );

function website({ memory, remember }: Team, { domain }: Reads["identity"]): View {
  const { unasked } = memory;
  return together(
    domain === null
      ? null
      : layout(
          "sheet",
          row({
            mark: withIcon(domain.latest?.verdict === "verified" ? "accepted" : "status"),
            words: strong(identifier(domain.host)),
            beneath: checkSaid(domain.latest),
            says:
              unasked === null
                ? null
                : [
                    said(codeWord("public-read", unasked.why)),
                    unasked.why === "host_held" ? [space, moment(unasked.until)] : null,
                  ],
            end: act(OPS.checkDomain, {
              label: "screen.team.website-again",
              args: () => ({}),
              then: ({ written: made }) => remember({ unasked: made.unasked }),
            }),
          }),
        ),
    field({
      name: "website",
      label: "screen.team.website",
      help: "screen.team.website-help",
      takes: "line",
      ...(domain !== null && { starts: domain.host }),
    }),
    layout(
      "acts",
      act(OPS.claimDomain, {
        key: "save",
        label: "screen.setup.host-save",
        args: ({ typed }) =>
          typed("website").trim() === "" ? { missing: "screen.setup.host-needed" } : { host: typed("website").trim() },
        then: ({ written: made }) => remember({ unasked: made.unasked }),
      }),
      domain === null
        ? null
        : act(OPS.claimDomain, {
            key: "none",
            label: "screen.setup.website-drop",
            tone: "quiet",
            args: () => ({ host: null }),
            then: () => remember({ unasked: null }),
          }),
    ),
    domain?.file == null
      ? null
      : fold(
          "website-file",
          "screen.team.website-file",
          together(
            paragraph(said("screen.setup.file-says"), space, identifier(`https://${domain.host}${domain.file.path}`)),
            toKeep({ text: domain.file.text, file: domain.file.path.split("/").at(-1) ?? "" }),
          ),
        ),
  );
}

// ---- languages, and time ----

/** The team's languages, saved whole. The fields' names turn on what the record holds, so that they begin again from it
 *  once it changes. */
const languages = ({ languages: stated }: Reads["languages"]): View => {
  const held = `languages-${stated.join("-")}`;
  const another = `another-${stated.join("-")}`;
  const all = [...new Set(["en", ...stated])];
  return together(
    field({
      name: held,
      label: "screen.team.languages",
      takes: { any: all.map((tag) => ({ value: tag, words: called(languageName(tag)) })) },
      choices: "plain",
      held: stated,
    }),
    field({
      name: another,
      label: "screen.team.language-other",
      help: "screen.setup.language-help",
      takes: "line",
      suggests: languageChoices([], "en").filter(({ value }) => !all.includes(value)),
    }),
    act(OPS.setTeamLanguages, {
      label: "screen.team.languages-save",
      args: ({ ticked, typed }) => {
        const chosen = ticked(held);
        // In the order they were stated, and what was added last.
        const kept = [
          ...stated.filter((one) => chosen.includes(one)),
          ...chosen.filter((one) => !stated.includes(one)),
        ];
        const more = typed(another).trim();
        return { languages: more === "" || kept.includes(more) ? kept : [...kept, more] };
      },
    }),
  );
};

const zoneSaid = (zone: string, language: string): View => {
  const name = zoneName(zone, language);
  return name === zone ? identifier(zone) : together(strong(called(name)), called(" · "), identifier(zone));
};

// canon:a7dtpp — The founder sets the team's time zone at setup, and afterward only an administrator corrects it
const timeZone = ({ liking, memory }: Team, { zone }: Reads["zone"]): View =>
  together(
    paragraph(zone === null ? said("screen.team.zone-none") : zoneSaid(zone, liking.language)),
    field({
      name: "zone",
      label: "screen.setup.zone",
      help: ["screen.team.zone-help", "screen.setup.zone-other"],
      takes: "line",
      ...(zone !== null && { starts: zone }),
      suggests: memory.zones?.(liking.language) ?? [],
    }),
    act(OPS.setTeamZone, {
      label: "screen.team.zone-save",
      args: ({ typed }) =>
        typed("zone").trim() === "" ? { missing: "screen.setup.zone-needed" } : { zone: typed("zone").trim() },
    }),
  );

function fiscalYear({ memory, remember }: Team, { fiscalYear: stands }: TeamFiscalYear): View {
  const named = memory.named ?? (stands === null ? null : (`calendar_${stands.namedBy}` as const));
  return fold(
    "year",
    "screen.setup.year",
    together(
      layout("note", said("screen.setup.year-says")),
      stands === null
        ? null
        : paragraph(identifier(stands.start), called(" · "), said(codeWord("instance", stands.namedBy))),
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
        choices: "plain",
        atOnce: {
          stands: named ?? "",
          choose: (one) => remember({ named: one === "calendar_start" ? "calendar_start" : "calendar_end" }),
        },
      }),
      layout(
        "acts",
        act(OPS.setTeamFiscalYear, {
          key: "save",
          args: ({ typed }) =>
            named === null || typed("year-start").trim() === ""
              ? { missing: "screen.setup.year-needed" }
              : {
                  fiscalYear: {
                    start: typed("year-start").trim(),
                    namedBy: named === "calendar_start" ? "start" : "end",
                  },
                },
        }),
        stands === null
          ? null
          : act(OPS.setTeamFiscalYear, {
              key: "none",
              label: "screen.team.year-none",
              tone: "quiet",
              args: () => ({ fiscalYear: null }),
              then: () => remember({ named: null }),
            }),
      ),
    ),
  );
}

// ---- what members are told, and who holds the hosting ----

// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
const court = ({ tell }: Answer<"courtNotice">): View =>
  together(
    layout("note", said("screen.setup.court-says")),
    paragraph(
      said("screen.team.now"),
      space,
      strong(
        said(
          tell === null
            ? "screen.team.court-unchosen"
            : tell
              ? "screen.setup.court-tells"
              : "screen.setup.court-tells-not",
        ),
      ),
    ),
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
      choices: "plain",
    }),
    act(OPS.setCourtNotice, {
      label: "screen.setup.court-save",
      args: ({ chosen }) =>
        chosen("tell") === null ? { missing: "screen.setup.court-needed" } : { tell: chosen("tell") === "yes" },
    }),
  );

// canon:yxpsw8 — Setup asks who holds the hosting account and records it
const hosting = ({ memory, remember }: Team): View =>
  together(
    layout("note", said("screen.team.hosting-says")),
    fold(
      "controls",
      "screen.setup.controls",
      together(layout("note", said("screen.setup.controls-says")), layout("note", said("screen.setup.controls-do"))),
    ),
    memory.holder === null ? null : done("screen.setup.saved", written(memory.holder)),
    field({
      name: "holder",
      label: "screen.setup.holder",
      help: "screen.setup.holder-help",
      takes: "line",
      ownWords: true,
    }),
    act(OPS.recordHostingHolder, {
      label: "screen.team.hosting-save",
      args: ({ typed }) =>
        typed("holder").trim() === "" ? { missing: "screen.setup.holder-needed" } : { holder: typed("holder").trim() },
      then: ({ written: { holder } }) => remember({ holder }),
    }),
  );

// ---- copies of the record ----

/** The copies that were taken, or begun, each with its kind, as every administrator may read them. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
// canon:pg8wrt — Every full export is recorded and every administrator is told
const copies = ({ memory, remember }: Team, { entries, after }: Answer<"exportLog">): View =>
  together(
    entries.length === 0
      ? empty("screen.team.copies-none")
      : layout(
          "sheet",
          ...entries.map(({ export: id, kind, began, reason, taken, completed }) =>
            row({
              key: id,
              mark: withIcon(completed === null ? "clock" : "accepted"),
              words: [
                strong(moment(began)),
                space,
                completed === null
                  ? tag("screen.team.copy-unfinished", { as: "attention" })
                  : tag("screen.team.copy-finished", { as: "good" }),
                space,
                tag(codeWord("export", kind)),
              ],
              beneath: said({
                key: "screen.team.copy-holds",
                values: {
                  rows: completed?.counts.rows ?? taken.rows,
                  files: completed?.counts.files ?? taken.files,
                },
              }),
              says: written(reason),
            }),
          ),
        ),
    turning("copies", memory.turned, after, (turned) => remember({ turned })),
  );

// ---- its stake, and its bar ----

/** How many earlier ones there are, where there are any. */
const earlier = (history: readonly SetTo<string>[]): View | null =>
  history.length < 2 ? null : said({ key: "screen.team.earlier", values: { count: history.length - 1 } });

// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
// canon:pqs6pj — Any team may use Civicsmith, and a team with a stake in a matter discloses it
const stake = ({ shown, history }: Reads["identity"]): View => {
  const last = history.stake.at(-1);
  return together(
    field({
      name: "stake",
      label: "screen.team.stake",
      help: "screen.team.stake-help",
      takes: "lines",
      most: STATEMENT,
      ownWords: true,
      ...(shown.stake !== null && { starts: shown.stake.says }),
    }),
    layout(
      "acts",
      act(OPS.declareStake, {
        key: "save",
        label: "screen.team.stake-save",
        args: ({ typed }) =>
          typed("stake").trim() === "" ? { missing: "screen.team.stake-needed" } : { says: typed("stake").trim() },
      }),
      shown.stake === null
        ? null
        : act(OPS.declareStake, {
            key: "none",
            label: "screen.team.stake-none",
            tone: "quiet",
            args: () => ({ says: null }),
          }),
    ),
    last === undefined ? null : layout("small", line(setBy(last), earlier(history.stake))),
  );
};

// canon:9yta5c — The four evidence scales: the question each answers, its letters, and what it never means
const barSaid = ({ bar }: TeamBarSet): View =>
  line(
    ...(["capture", "connection"] as const).map((scale) =>
      bar[scale] === null
        ? together(
            said(scale === "capture" ? "screen.team.bar-capture" : "screen.team.bar-connection"),
            called(": "),
            said("screen.team.bar-axis-none"),
          )
        : grade({ scale, letter: bar[scale] }),
    ),
  );

/** No letter asked for on an axis. */
const NO_LETTER = "none";
const letterField = (name: "capture" | "connection", label: Phrase, letters: readonly string[]): View =>
  field({
    name,
    label,
    takes: {
      one: [
        ...letters.map((letter) => ({
          value: letter,
          words: called(letter),
        })),
        { value: NO_LETTER, words: said("screen.team.bar-axis-none") },
      ],
    },
    choices: "menu",
  });

// canon:pzvntd — Declare the evidence bar for a project; set the team's default
const bar = ({ standard }: Reads["bar"]): View =>
  together(
    layout("note", said("screen.team.bar-says")),
    standard === null
      ? empty("screen.team.bar-none")
      : layout("sheet", row({ words: barSaid(standard), beneath: setBy(standard), says: written(standard.reason) })),
    letterField("capture", "screen.team.bar-capture", ["A", "B", "C"]),
    letterField("connection", "screen.team.bar-connection", ["A", "B", "C", "D"]),
    layout(
      "acts",
      act(OPS.setTeamDefaultBar, {
        key: "save",
        args: ({ chosen, reason }) => {
          const [capture, connection] = [chosen("capture"), chosen("connection")];
          if (capture === null || connection === null) return { missing: "screen.team.bar-needed" };
          if (capture === NO_LETTER && connection === NO_LETTER) return { missing: "screen.team.bar-letter-needed" };
          return {
            bar: {
              capture: capture === NO_LETTER ? null : capture,
              connection: connection === NO_LETTER ? null : connection,
            },
            reason,
          };
        },
      }),
      standard === null
        ? null
        : act(OPS.setTeamDefaultBar, {
            key: "none",
            label: "screen.team.bar-drop",
            tone: "quiet",
            args: ({ reason }) => ({ bar: null, reason }),
          }),
    ),
  );

// ---- the screen ----

const waiting = <T>(reading: Reading<T | undefined> | undefined): Reading<T> =>
  (reading ?? { is: "waiting" }) as Reading<T>;

const changing = (view: Team): View => {
  const { identity, languages: spoken, zone, year, bar: usual, court: told, copies: taken } = view.readings;
  return together(
    section("screen.team.name-title", state(identity, nameAndLook)),
    section(
      "screen.team.website-title",
      state(identity, (now) => website(view, now)),
    ),
    section("screen.setup.languages", state(spoken, languages)),
    section(
      "screen.setup.zone",
      together(
        state(zone, (now) => timeZone(view, now)),
        state(year, (now) => fiscalYear(view, now)),
      ),
    ),
    section("screen.team.court-title", state(waiting(told), court)),
    section("screen.setup.holder", hosting(view)),
    section(
      "screen.team.copies",
      together(
        layout("note", said("screen.team.copies-says")),
        layout("note", said("screen.team.copy-lacks")),
        state(waiting(taken), (log) => copies(view, log)),
      ),
    ),
    section("screen.team.stake-title", state(identity, stake)),
    section("screen.team.bar-title", state(usual, bar)),
    section("screen.members.more", waysTo(["identity", "screen.identity.title", "group"])),
  );
};

/** What of it any member may read, and may not change. */
const reading = ({ readings, liking }: Team): View =>
  together(
    facts([
      ["screen.team.name", state(readings.identity, nameSaid)],
      [
        "screen.team.website-title",
        state(readings.identity, ({ domain }) =>
          domain === null
            ? quiet(said("screen.team.none-stated"))
            : line(identifier(domain.host), checkSaid(domain.latest)),
        ),
      ],
      [
        "screen.team.stake-title",
        state(readings.identity, ({ shown: { stake: stated } }) =>
          stated === null ? quiet(said("screen.team.none-stated")) : line(written(stated.says), moment(stated.since)),
        ),
      ],
      [
        "screen.setup.languages",
        state(readings.languages, ({ languages: stated }) =>
          stated.length === 0
            ? quiet(said("screen.team.none-stated"))
            : line(...stated.map((tag) => called(languageName(tag)))),
        ),
      ],
      [
        "screen.setup.zone",
        state(readings.zone, ({ zone }) =>
          zone === null ? said("screen.team.zone-none") : zoneSaid(zone, liking.language),
        ),
      ],
      [
        "screen.team.bar-title",
        state(readings.bar, ({ standard }) =>
          standard === null ? quiet(said("screen.team.bar-none")) : barSaid(standard),
        ),
      ],
    ]),
    layout("note", said("screen.team.administrators-change")),
    waysTo(["identity", "screen.identity.title", "group"]),
  );

// canon:2qtvrv — Your team
export const team: Screen<Reads, Memory> = {
  id: "team",
  at: AT.team,
  frame: "working",
  title: "screen.team.title",
  place: "settings",
  landmark: "team",
  memory: { unasked: null, holder: null, named: null, turned: [], zones: null },
  begins: ({ remember }) => {
    remember({ zones: zoneNames() });
    return () => {};
  },
  asks: (_, { turned }, me): { readonly [K in keyof Reads]: Ask<Reads[K]> } => ({
    identity: look(OPS.identitySettings, {}),
    languages: look(OPS.teamLanguages, {}),
    zone: look(OPS.teamZone, {}),
    year: look(OPS.teamFiscalYear, {}),
    bar: look(OPS.teamDefaultBar, {}),
    ...(me?.administrator === true && {
      court: look(OPS.courtNotice, {}),
      copies: look(OPS.exportLog, { after: pageAt(turned) }),
    }),
  }),
  draw: (view) => {
    const administers = view.me?.administrator === true;
    return together(
      heading(
        "screen.team.purpose",
        "screen.team.title",
        said(administers ? "screen.team.says" : "screen.team.says-member"),
      ),
      administers ? changing(view) : reading(view),
    );
  },
};
