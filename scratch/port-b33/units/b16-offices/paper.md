# Which offices came to be read as this one since (`nzaxfgg19`), `substrate/organisations`

```ts
/** Takes the handle, an office and the place of an act (`lastOfficeAct`), and answers at once every other office that an
 *  act after that one made be read as the same as this (`officesReadAlike`), though a later act parted them again: each
 *  once, in the order it first came so. One read as the same at that place already is answered only where the two were
 *  parted since and an act joined them again; one that was only parted from it, never. So a correction gives, for each
 *  of the two, the offices the other was then read as one with, and no other act gives any. For an id that no correction
 *  names it is empty, and it never holds more than the offices that corrections name. By it a package above that keeps
 *  which offices were read as one with another knows of one joined and parted between two looks. Internal: it applies
 *  no sight, since neither an office nor an act on one is hidden (`officesAsHeld`). */
export const officesReadAlikeSince: (organisations: Organisations, office: EntityId, act: number) => readonly EntityId[]
```

**Who sees what.** The caller is a package, never a person. An office is a team-wide entity and an act on one is an administrator's, for the whole team: `officesAsHeld` answers both to any member who names the office, and neither carries a project or a member's limit. So there is nothing withheld here whose presence an empty answer or a count could tell. What is limited, a line of such an office or a case, isn't read and isn't answered. A caller that puts this together with lines or a case keeps their sight itself: `isTurned` answers yes or no inside the case's own project.

**Hard cases.** O is the office asked about.

| what happened after the place | answer |
|---|---|
| X corrected to O (nothing is merged; the two are read as one) | X, and each office that led to X |
| O corrected to Y | Y, and each office read as Y then |
| that correction taken back (`confirmOffices`), before or after the look | the same: what came once stays told |
| X, read as O at the place, confirmed as itself (a split) | nothing; `officesReadAlike` against what the caller kept tells it |
| that X corrected to O again | X |
| X parted, and offices that led to X with it | nothing for O |
| O and X, one already, moved together to Y | Y and its own; not X |
| X corrected straight to the office that it led to by way of another | nothing |
| the place is the last act, or later | nothing |

**Bound.** Each office once, so never more than the offices that corrections name, each made by an administrator's hand; no page and no cut, since a cut would be a wrong "no". Without a correction after the place it reads those later acts alone. With some, it goes through the offices corrected, twice for each later correction.

**Against `isTurned`** (slice/case-checks `src/measured.ts` on claude/ui-action). Its last clause, `alikeOf(state, [body, ...above]).some((one) => !from.includes(one))`, becomes `[body, ...above].some((one) => officesReadAlikeSince(given.organisations, one as EntityId, officeAct).length > 0)`, with `pins.officeAct` handed in. It then ends the case for an office joined and parted between two looks, and for one of `from` parted and joined again, which `from` would hide: so the answer isn't to be compared with `from`. An office of `from` that is parted and stays so is no part of this read; the caller has both sides of that already (`from` and `officesReadAlike`). So `isTurned` also takes `from.some((one) => readings(one).length > 1)`: `measuredMark` tells of such a parting only where the lines lost bring other papers or events (added by the first reader).
