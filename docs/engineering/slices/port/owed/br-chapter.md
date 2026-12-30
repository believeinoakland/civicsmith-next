# `br-chapter`: only the part that was taken in binds

Item 1277; the flaw notices `n10egwgh5` and `n7zjxhx41`.

## Owes

- `ui/subjects`: whoever takes up a proposed adoption or imposition can say there that the whole was taken in, or that how much can't be told, and not which provision: that page doesn't read which provisions the rule has. They record it on the rule's own page instead. No page can add a provision to a rule yet (`n2455b02g`), so until one can, most laws that take in one chapter read as undetermined.
- `ui/subjects`: whoever records that a law takes in a standard can't say there by which section of the law. For a body that the law binds whole nothing hangs on it; for one that adopted only a part of that law, whether the standard binds it reads as undetermined.

## For the canon

- To `m2h4y2`, after its list: "What a body adopted, a law imposes or a norm takes in may be a part of a norm, as it stands there. Then that part binds, with what lies within it, and by that record nothing else does. Where the record doesn't tell how much was taken in, or whether what is asked about lies in the part, whether it binds is undetermined. A record that doesn't say how much is never read as the whole."
- To `ajxk3v`: also where it can't be told whether what was taken in reaches the portion that something is judged by.
- To `qbpx3e`: it carries the edition incorporated, and says whether the law takes in the whole of the standard, or which part. One that says nothing of that is refused.
- To `xy4gby`: an adoption doesn't say which clauses its local amendments change, so whether a clause of that edition binds the body as it stands is undetermined by that adoption.

## Must act

- `substrate/norm-binding` `EditionsReader`, `registerEditionsReader` -> none: `substrate/standards` alone fills the slot, and does so with this unit.
- `substrate/norm-binding` * -> none: every package that asks `binds` or `bindsWithout` gives the portion with this unit, and each page that records an adoption or an imposition says how much; whoever goes by the answer alone needs no change.
- `substrate/standards` * -> none: `ui/subjects` says with this unit how much a law takes in.
- `slice/norm-answers` * -> none: the same items, by the portion that they were given already.
- `slice/case-checks` * -> none: the same.
- `substrate/analysis` * -> none: a target of a norm that was taken in only in part reads undetermined, as any other whose binding isn't known.
