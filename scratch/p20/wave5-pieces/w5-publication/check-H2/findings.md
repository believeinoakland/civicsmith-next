# H2: the docket's entries, placing an entry in public, reading the docket; slice/docket's change

H2-1 | defect | packages/slice/public-docket/src/placing.ts:295 and :307 (with judge.ts:283)
foreseeEntry answers `stamps` for an order that only ends an earlier one's hold (`unseal`): isStamping is true for every court_order and effects.concerned holds the editions concerned. appendDocketEntry puts no stamp for it: endParts (placing.ts:155-179) writes ENDS and moves only, and `Stamp` has no arm for it. So the owner is told, before signing, of stamps that are never put; slice/docket's prepareRun hands the same list on (EntryTold.stamps, "the editions it stamps").
Source: contract `EntryForeseen` ("the editions it would stamp of its own case"), `foreseeEntry` ("returns what it would do").

H2-2 | gap | packages/slice/public-docket/src/reach.ts:67-75, with src/docket.ts:28-50
An entry that carries, with another document, an archive holding the ordered document: the archive's digest is withheld (files.add over named.archives), so the entry's copy can't be read, but the entry isn't among what is reached. docketEntryAt/docketOf show it whole and say of no order (PublishedEntry has only `says` withheld or `copyDeleted`), entriesCarrying gives `withheld: null`, and foreseeEntry's `entries` doesn't list it, so the owner isn't told either. The same for a `file` part naming a container's path whose bytes an entry carries. For an edition the like is told: reach.ts:107-112 stamps it.
Source: t5w5rx (what an order names is gone from any docket that carries it, "and each says that an order did it"); contract `Withholding` ("A withholding is always said, where the thing would have stood"); `EntryForeseen` ("every docket entry it would withhold").

H2-3 | gap | packages/slice/public-docket/src/documents.ts:316-319
A document that is itself an archive holding the ordered or unlawful one, stated and not carried, is judged by isAlike alone, which looks at digests and never at `named.archives`; only files go through `holds`. So an entry (a reaction, or a disclosure or outcome not carried), or an edition that states it by its fingerprint alone, passes: always against a deletion as unlawful to hold, and against an order when the archive is stated by a sealed fingerprint, though its bytes are known (`bytes`), or became known as an archive after the order was placed. Stated plain, and known at the order, it is refused (its digest is in REACH), so the same document is refused in one form and let through in the other.
Source: contract `MaterialUnderOrder` and `MaterialUnlawful` ("an archive that holds one"; "An entry that states a document without carrying it is refused too"); 7g44pt, xxcn1b ("in whichever form it comes").

H2-4 | gap | packages/slice/docket/src/prepare.ts:485-486 (and packages/slice/public-docket/contract.ts:24-26, :966, :976-979)
The contract states as fact that the owner is told before they sign of the other forms an order reaches and that readers can then see two fingerprints are of one document. foreseeEntry gives `entries` and `otherForms`, but its one caller hands on `stamps` and `reaches` alone, so no owner is told of either.
Source: contract head ("an owner is told so before they sign (`OtherForm`)"), `EntryForeseen` ("so that the owner is told of what goes beyond what they named").

H2-A1 | gap | packages/slice/public-docket/src/judge.ts:203-211 (account: left.md, "a second withdrawal of a lost edition isn't found to be one")
A withdrawal of an edition this copy lacks is accepted again and again, since the check runs only where `through <= held` and reads stamps alone. The earlier withdrawal is an entry of this very docket, with its edition in its text, so it can be told here.
Source: contract `AlreadyWithdrawn` ("Every edition the withdrawal names is already withdrawn"); yq38zd.
