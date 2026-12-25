# The canon for wave 2 of the splits: what is to be folded

From Port #14, for the architecture role (the discussion session). By `docs/engineering/slices/splits/ORDER.md` ("Canon entries") and items 528, 529, 531. Nothing here is folded. All of it is technical (items 208 and 243): no act, refusal or word that members meet changes by it.

**When.** One fold a family, **once its contracts on paper have merged and before its first piece lands** (`claude/w2-record-declared`, `claude/w2-members`, `claude/w2-case-facts`). `ci` compares the key list of each changed package's `CLAUDE.md` with the canon, and the new packages have no entry, so without the fold these pieces can't land. Their writers do all the rest meanwhile. The record's family is needed first. `ORDER.md` has the old entry reworded when the family lands; doing it all at once, just before, spares each piece a list that is wrong again a day later. *Cost:* for the days of the family's landing, the canon is ahead of `main`.

**How the keys were divided.** By script, from which items of today's contract cite each key and which piece the drawing gives them to. A key that no item cites (a group) was given by what the group says. Where two are named, both hold a part.

## 1. The record's family

**New: `kernel/record-declared`** (package, under `hx5g53`, tier kernel). *Title:* "`kernel/record-declared`: what packages tell the record at startup". *Body, proposed:* "What packages have told the record as the program starts: their bundle types and states, kinds of edge and of row, checks, mechanical operations, and the readers and judges it asks. It keeps no table and gives no way to the record's. The record opens it, and passes its items on." *Why:* "Together with `kernel/record` it passes the size that a contract is held to." *Source:* items 528 and 529.
*Implements:* `ja743p`, `4pjs1g`, `xvg0vd`, `8vh6f6`, `n8p526`, `8hr41m`.

**Reworded:**
- `3va2xz` (`kernel/record`). Now: "Owns the bundle, the one write path, the check gate with a registration seam, and a change feed. Slices contribute their checks through the seam." To: "Owns the bundle, the one write path, the check gate and a change feed, and every table of the record. Slices contribute their checks through the seam of `kernel/record-declared`, whose items this package passes on." *Keeps all of today's 26 keys:* its gate, its write path and its tables carry out each, those shared with the new package too.
- `5x2y68` (`kernel/passages`). Take out the last sentence, "Until `kernel/record` is split, this package only passes on items of that one, and implements the same entries."
  *Unlink all 26,* which it only had from the record: no item of it cites one. *Link instead,* which its items cite and which now have no implementing package at all: `pr6j14` ("no newer version" only where the history was read), `5fyehr` (an extent outside its document is refused), `g89895` (a bound that can't be checked). Its items also cite `72kdx3`, `3sxgpd`, `78jct7`, `vxq35y`, `x48v7a`, `zqz560` and `0vn2hx`, each of which is more than this package's: yours to say.
- `rrmfw0` (the kernel's packages). Its list, "grammar, store, record, authority, credentials, provenance, ops, dimension, work, scheduler and instance", gains record-declared, passages and members.
- `2kkwjm` (`slice/content`): "the check, registered with `kernel/record`, that an extent resolves" becomes "registered with `kernel/passages`".

**Looked at, and stand:** `s12nnt`, `x5344y` ("except `kernel/record`, which keeps bundle tables in every scope"), `qhey1v`, `azre2v`, `m3hdz1`, `y3drm9`, `3vespq`, `ngy87k`.

## 2. Authority's family

**New: `kernel/members`** (package, under `hx5g53`, tier kernel). *Title:* "`kernel/members`: who the members are and what each may do". *Body, proposed:* "Owns the members: their capabilities, status and expertise, invitations and the claim, the website key and the join link, the administrators and their votes, what pauses when a member leaves, and each member's own settings. It alone judges whether a call is a member's own session, active and holding a capability." *Why:* "Together with `kernel/authority` it passes the size that a contract is held to." *Source:* items 528 and 529.
*Implements:* `gncaj8` (members and their roles).

**Reworded: `xr1qja`** (`kernel/authority`). **The split makes it false,** so by item 541 it is the one known pointer to a contradiction in this wave.
- *Title,* now "`kernel/authority`: members, capabilities, the fence and projects": to "`kernel/authority`: projects, who takes part and what a caller sees".
- *Body,* now "One package owns members, capabilities, the fence and projects. Projects are working teams.": to "Owns projects, who takes part in them, the fence and the sight each call carries. Projects are working teams. Who the members are and what each may do is `kernel/members`', which this package asks, and whose items it passes on."
- *Why,* now "Authority is one concept; its contract is designed once.": it speaks against the split. To: "Authority is one concept: its two packages' contracts are designed together, and authority asks members, never the other way."
- *Unlink* `gncaj8`. *Keeps* `xn8hzq`, `47j3vc`, `4v51mg`, `220rgy`. The roster stays with authority, since it reads who takes part in projects; if you hold it to be part of `gncaj8`, leave that link on both.

**Looked at, and stand:** `220rgy`, `zxxx5t` (who may see and join a project is still authority's), `azre2v`.

**Perhaps, once the contract is on paper:** it takes in reads that `OWED.md` asks for (whether the join link is on, who holds the hosting account, the members by handle, one's own projects, votes under way, and what `claude/p14-feed-needs` adds). If the canon doesn't say who may see one of them, the unit names the entry in its pull request, and raises what is Bob's in the viewer.

## 3. The case document's family

No new entry: all three stand.

- `ds2vj8` (`slice/case-facts`). Take out the last sentence ("Until `slice/case-document` is split, …"). *Keeps* `razm7v`, `fdjans`, `p454x5`, `m61k20`. *Unlink* `x4f8n3`, `brt1ka`, `v29t05`, `rmmcdb`, `58m2k2`, `ndm7nh`, `78563s`, `qzjhpx`.
- `2cpmkk` (`slice/case-judging`). Take out the same sentence. *Keeps* `x4f8n3`, `brt1ka`, `v29t05`, `ndm7nh`, `razm7v`, `p454x5` (its checks hold a row's extract to both). *Unlink* `fdjans`, `rmmcdb`, `58m2k2`, `78563s`, `qzjhpx`, `m61k20`.
- `f2amss` (`slice/case-document`). Now: "The form of a published case: the case document, the case file and its parts, the complete edition, and the check of each sentence against the evidence it cites, each with its published version. …" To: "The form of a published case: the case document, its fixed words, the page that is signed and read back, and the complete edition, with the format's published version. What a finding rests on is `slice/case-facts`', and the checks and the case file are `slice/case-judging`'s. …" The two sentences after it stand. *Keeps* `m61k20`, `rmmcdb`, `58m2k2`, `78563s`, `qzjhpx`, `ndm7nh` (the format's version), `x4f8n3` and `brt1ka` (it says what each cite holds), `razm7v`, `p454x5` and `fdjans` (it prints the row, its notice and the copy's words). *Unlink* `v29t05`.

## Not for wave 2

The other entries that `ORDER.md` names (`ybn987`, `ywmjnp`, `py1ncz`, `xcrk91`, `kp42a9`, `prhh8k`, `djmt8c`, `q74d9r`, `n86pp6`, `fzfabr`, and the `see` links of `s614wy` and `cn8n77`) name packages of later waves.
