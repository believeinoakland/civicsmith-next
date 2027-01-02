# The question at every removal: item 1439, notice nascd1dx1. A design, on paper

Read at claude/br-b2-joint 9a89afe3d0. Nothing is built and no test was run.

## 1. The contract part, for the one joint (P2, B2, S, 1426)

**The shape in one sentence:** the answer travels beside the password in the request, the door refuses a removal that has none, and `kernel/store` notes a yes on the locked copy it makes in that call. So none of the 49 ops of removal and none of the 128 places that ask about a hold changes.

| Package | Item | How it changes | Who uses it |
|---|---|---|---|
| `kernel/ops` | `DoorRequest` | one optional field more: `readonly tellsSource?: unknown` | `app/plane`, `slice/assistant` (three other fields alone); tests of `kernel/authority`, `kernel/credentials`, `kernel/instance`, `kernel/members` |
| `kernel/ops` | `SourceUnsaid` | new: `"source_unsaid"` | none yet; its words in `edge/words` |
| `kernel/ops` | `DoorAnswer` | `SourceUnsaid` joins its codes. `AdmissionCode` stays as it is | whoever calls `serve`: `app/plane`, `tools/world`, the four above |
| `kernel/store` | `LockedRemoval` | one field more: `readonly told: number \| null`. `by`, `ground` and `rows` go: only the store's own test reads them | `slice/held-copies` alone |
| `kernel/store` | `RemovalSaid`, `registerRemovalSaid`, `RemovalSaidRegistered` | new: `(store, said: () => boolean \| null) => Outcome<true, RemovalSaidRegistered>`, registered once, like `registerLocks` | `app/plane`, `tools/world` |
| `kernel/store` | `removalSaid`, `askHoldAs` | new: reads the answer of the call under way; and asks as `askHoldOf` does for a removal that goes on later, with the answer it was begun with | `slice/docket-inbox`, `slice/counsel-packets`, `slice/understanding` |
| `slice/held-copies`, `edge/words`, `ui/shell`, `app/plane` | none | words of the contract and code alone | |

**`HoldAsking`, `askHoldOf`, `askHold`, `OpDescription`, `Op` and `CallContext` don't change.** They are what is used widely.

**What it makes due, beyond the packages opened:**
- `kernel/ops`: nothing beyond S, which changes `Sight`, and with it every op's context, for all 139 packages.
- `kernel/store`: the 39 packages with a test that takes the store's contract whole. Ten of them have no change of their own in B2 or S: intake/attestations, intake/captured-files, intake/fetch, intake/file-safety, slice/ai-catalog, slice/case-signing, slice/inquiry, slice/operations, slice/public-docket, slice/publication. S most likely makes these due too, by `Sight`.
- `tools/world`: its `ask` has to send an answer, or each test of a removal through it is refused. It counts whole for 36 packages. B2 changes it already, so this costs nothing more in this joint, and up to 36 suites in a landing of its own.

**Bytes:** `kernel/ops` 59,179. `kernel/store` 99,997, so 3 are left: about 1,000 are needed. Room comes from the three fields above and by saying shorter what stands twice around `askHoldOf` and `LockedRemoval`. If a writer can't make it fit, the locked copies become a package of their own first (BUILDERS.md, 1), which is no work for this joint.

**What the other shapes cost:**

| Shape | Why not |
|---|---|
| An optional field in `HoldAsking`, given by each caller | `askHoldOf` refers to it, so 48 packages are due, and some 50 are opened to pass it on. One that is forgotten sends a source to the lawyer and nobody sees it |
| An argument of each op | 49 ops in some 47 contracts, several of them full (`slice/filings` 99,790 bytes, `intake/sources` 99,995) |
| A mark on the op (`OpDescription`) that it removes for good | every `Op` refers to it: all 139 packages. The door can tell it from what the description says already (section 4) |
| An op of its own, sent before the removal, as `sayItBears` is | one contract alone, but nothing ties the answer surely to the rows that went. There a miss only keeps more; here it names a source |
| `kernel/ops` or `kernel/store` carries the answer itself from the door to the asking | needs `node:async_hooks` in code that `dist/installer` takes in too, which runs without `nodejs_compat`. So `app/plane`, which has it, carries it, and the store asks a reader |
