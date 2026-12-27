# H1 findings (probes: probe.test.ts here, stand-in world of public-docket)

H1-1 defect, packages/slice/public-docket/src/documents.ts:304 (barsAgainst, `judge(material, isAlike...)`), :175 isNamedBy.
 An archive that holds an ordered or unlawful document is judged only as a carried file. Stated as a document of its own it passes: `isAlike` never looks at `named.archives`, and `orderOf` asks the reach only by the stated `material`, not by the known `bytes`.
 Probe: order over REPORT, record knows ZIP holds it. barsOver(stating ZIP by its sealed fingerprint) = []; after REPORT's edition was deleted as unlawful, barsOver(stating ZIP plain) = [] and sealed = [], while files:[ZIP] is refused. So an edition or entry may state the archive uncarried, or carry a cleaned copy of it under a sealed fingerprint.
 Breaks: MaterialUnderOrder and MaterialUnlawful ("an archive that holds one", "states a document without carrying it is refused too"); 7g44pt; xxcn1b.

H1-2 gap, documents.ts:262-272 (unlawful, edition arm).
 Of an edition deleted as unlawful only the ids and fingerprints are taken; the copy the edition carried in a document's place is not. Probe: REPORT stated sealed with copy COVERED, edition deleted as unlawful; another document whose bytes are COVERED, stated plain and carried: barsOver = []. For an entry's copy the same is refused. Once destroyed (or let go by isGoing) the published copy can be brought back in.
 Breaks: MaterialUnlawful ("or its copy, that an entry deleted as unlawful to hold"); xxcn1b ("in whichever form").

H1-3 defect, documents.ts:134-142 (documentsNamed "file") with reach.ts:33-37 (mayBeLost) and judge.ts reachOf.
 A `file` part of a lost edition whose path is no document's own (container, attestation, workbook, calculation input) is accepted, and withholds nothing ever, though its path gives the digest. Probe: later_lost edition 2; order seal on container path .../containers/X and on workbook path X, each placed; barsOver(files:[X]) = [] both times; for `original` it is refused.
 Breaks: NumbersStand ("a part of an order that is found nowhere here is accepted, and withholds whatever of it is brought later"); OrderedPart `file` ("names those bytes alone"); 0dzqr5.

H1-4 gap, reach.ts:77 / tables.ts REACH.
 What an order withholds in public is found once, but which archives hold a document is asked anew: an archive the record learns of after the order is refused to new acts and goes on being served where already published. Probe: TWO carries ZIP, order on REPORT, then the record learns ZIP holds it: barsOver(files:[ZIP]) refused by the order, orderOverFiles([ZIP]) = null, withheldIn(TWO/1) = [].
 Breaks: OrderedPart ("An archive that the record knows the document was cut from is withheld and refused with it"); t5w5rx.

H1-5 defect, packages/slice/publication/src/files.ts:246 (publishedPlaces) with :180 (manifest places).
 For a digest that is an edition's manifest, placesCarrying gives the place `MANIFEST_PATH`, and publishedPlaces passes it on as { case, edition, path }. No manifest lists itself.
 Breaks: PublishedPlace of intake/withholding ("the path at which the edition's own manifest lists it"); publishedPlaces' own comment ("each path ... at which it is listed").

H1-6 standard, packages/slice/public-docket/contract.ts:181, 195.
 PublishedPosition and PublishedPage say a position is made by, and one from outside goes through, `readPosition`, which is no item of this contract and refuses a docket's position; this package's own is `readDocketPosition`.
 Breaks: xh1y8s.

H1-7 standard, packages/ui/published/src/parts.ts:83, src/checking.ts:257, test/published.test.ts:471: mtb4xp cited under its old title in files this change touched. Breaks 2807jn.

# From the account
H1-A1 gap, slice/public-read/src/pages.ts (entryNumbers): a copy put back shows its cases with no word that something later may be missing (NumbersStand; ruling 616 (8)).
H1-A2 gap, public-docket/src/judge.ts, withdrawal arm (`through <= held`): a second withdrawal of a lost edition, or of all through a lost one, is accepted again and again, though the first is held here (AlreadyWithdrawn; yq38zd).
H1-A3 gap, app/plane/src/published.ts homesOf: throws for an unreadable register row, and is asked for every standing order at each judging and in reachOf: no edition, entry or court order can be placed in any case (0dzqr5; OrderedPart: an archive the record doesn't know to hold it is not found).
H1-A4 gap, public-docket/src/numbers.ts settleNumbers (isWhole): owner says nothing later than what is held was published, and gets `later_lost` for ever; the contract defines that as `sure` (NumbersStand).
H1-A5 gap, canon x6f6q1 against tables.ts NUMBERS: the entry names three facts no signature covers, the code keeps a fourth; the page wants it folded before the piece lands.
