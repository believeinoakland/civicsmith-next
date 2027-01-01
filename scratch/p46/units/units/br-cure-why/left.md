# br-cure-why: left. Head 0179858bf0, pushed; has br-case-links d6b58eb7ad and sm-b26-cure b8ae5892cc; origin/main had nothing newer
**Read by nobody but their writer:** the reader's commits (read-1.md, last lines).

## Done here, no more for Port B
`undoingOf` by `datedBy` (slice/breach-effects above.ts); `whyOver` for a withdrawn event (slice/success-records why-out.ts), with a code of its own, `event_withdrawn`, and not `over`.

## For Port B: ui/matter src/carrying.ts (exact against b8ae5892cc)
Imports: `codeWord` from "@civicsmith/edge-words"; `documentNamed, type Things` from "./things.ts".
```ts
/** Why no case could state it, as far as the record tells that before a case is made: the one cause, and its document. */
const whyInNoCase = (things: Things, out: NonNullable<Carried["out"]>): View =>
  layout(
    "stack",
    small(
      said("screen.case.outcome-no-case"),
      said(codeWord("case-checks", out.why)),
      out.cannotGo === null ? null : said(codeWord("case-checks", out.cannotGo)),
    ),
    out.paper === null ? null : small(documentNamed(things, String(out.paper))),
  );
```
- `waitingRow(view, things, { in: one, it }, takesPart)`; in its `beneath`, in place of `it.holds ? null : changed("screen.matter.waits-no-more")`:
  ```ts
  it.out !== null ? whyInNoCase(things, it.out) : it.holds ? null : changed("screen.matter.waits-no-more"),
  ```
  so that the sentence stands once (ui/case does the same).
- `carrying` takes `{ judged, things }: Known` and hands `things` to `waitingRow`.
- An undone cure's document is named on that page already; any other reads as "a document" with its link.
Without this nwz2hvms2 isn't closed.

## For the lander
- Merges cleanly with claude/br-hold-follows; with claude/br-signed but for its own conflict in ui/published src/docket.ts.
- Contracts: case-check-forms 89,375, case-checks 78,887, success-records 46,534 bytes (bound 100,000).
- **Must act:** slice/case-check-forms, slice/case-checks: "Must act: slice/success-records, edge/words, ui/case" (done here). slice/success-records: "Must act: ui/matter" (draws `out`).
- **Suites due, lowest first:** slice/breach-effects, slice/case-check-forms, slice/case-checks, slice/success-records, slice/case-preparation, slice/case-signing, edge/words, ui/case, ui/matter, ui/interface, app/plane by the record; what sm-b26-cure makes due is its own landing's.
- package-keys: all 81 lists as the canon says
