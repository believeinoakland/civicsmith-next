# civicsmith-next

The re-architecture of Civicsmith: civic-accountability software that a community group runs in its own Cloudflare account.

This repository will hold Civicsmith rebuilt as separately testable packages with narrow interfaces. No code is here yet. The existing code is in `neobobkrause/civicsmith-copy`, which is kept as a read-only source to harvest from.

## Start here

Read these in order:

0. [`docs/PRODUCT-BRIEF.md`](docs/PRODUCT-BRIEF.md): what Civicsmith is and what it must always be. Specs for each construct are in [`docs/specs/`](docs/specs/README.md).
1. [`docs/harvest/HANDOFF.md`](docs/harvest/HANDOFF.md): where the work stands and what comes next.
2. [`docs/harvest/PRINCIPLES.md`](docs/harvest/PRINCIPLES.md): the founding principles the architecture must keep.
3. [`docs/harvest/HARVEST-MAP.md`](docs/harvest/HARVEST-MAP.md): the architecture agreed so far, and what happens to each of the old tree's 178 modules.
4. [`docs/harvest/SPLIT-DESIGN.md`](docs/harvest/SPLIT-DESIGN.md): how the record splits across storage objects.
5. [`docs/harvest/STORAGE-ASSESSMENT.md`](docs/harvest/STORAGE-ASSESSMENT.md): SQLite, Iceberg and Parquet across the service levels.
