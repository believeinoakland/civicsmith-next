V1 gap — packages/substrate/entities/src/start.ts:198-204 (contract.ts:235-244).
The row resolver answers `entitySeen`, not whether the entry is held. An entity the member can open, list in the directory and read by entityOf/readEntity (the registry "is everybody's") is answered `id_unknown` by heldAndVisible, and a new edge to it is refused `edge_target_unresolved`, once every document that ever named it is hidden from them or purged. E.g. bo registers "Pat" by hand and can select it; ann resolves a reference to Pat in a document limited to her project; from then on bo's selection of Pat is refused `thing_unknown` (test handle.cases.ts:82-99 shows the same answer: `named` false for bo). An entity that only purged documents named can be selected by nobody, ever. Besides stopping what nap95d25e says must work ("a resolver that answers whether the entry is held, every member seeing every entry"), the change of answer on an entity that stays readable tells bo that something hidden names it.
Breaks: emc1p6, 8va9ez, 8vc2p7/m3nb22 (an outsider's answers unchanged); notice nap95d25e. The reason for it (slice/looks sight.ts `record()` asks the record first) is a fence of the looks' own.

V2 gap — packages/kernel/authority/contract.ts:431-437, src/readers.ts:157-172, src/tables.ts:134-138.
Contract: of one who is out, "since when they had been as they last left"; `null` only "for one who never joined, and where the project does not exist". One who left or was removed before migration step 3 has a history entry with joined_at NULL, and is answered `null` (put-back.cases.ts asserts it). The promise is false for them and the contract does not say so.
Breaks: xh1y8s (the item's comment is where a user learns all it may rely on); the item's own promise.

V3 gap — packages/kernel/authority/src/readers.ts:157-172, contract.ts:431-437.
Leaving the team is not told apart. A deactivation takes nobody out of a project, so a member in the project who is deactivated, reactivated and deactivated again has the same instant throughout. The contract says that by it a holder "tells what ended with the last leaving from what an earlier one ended"; for a second leaving of the team it can't, so a reminder ended and told at the first is told again. `remindersLeft` (slice/project-journal contract.ts:1056) is for one who has left the project "or the team". The like of n26mb0d3c, neither mended nor stated.
Breaks: fvhdxe ("leaves a team or a project ... told once").

V4 standard — packages/substrate/entities/src/registry.ts:143 and test/workers/registry.cases.ts:87.
Stale citation title of vkn739 left in a package this change touches (`canon stale substrate/entities --local`): now "No import bulk-copies home addresses or phone numbers, and none of a person's is ever published".
Breaks: 2807jn.

Nothing found against: relationsOf for the scheduler; citersOf, which matches the record's citersSeen (severed edges, self, restricted holders, projects out of sight); expunging of a history entry, which keeps joined_at; owners leaving; a rescue; invitation taken back.
