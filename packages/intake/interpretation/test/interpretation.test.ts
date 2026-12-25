import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/comparing.cases.ts", import.meta.url));
workersSuite(new URL("./workers/content.cases.ts", import.meta.url));
workersSuite(new URL("./workers/kinds.cases.ts", import.meta.url));
workersSuite(new URL("./workers/landing.cases.ts", import.meta.url));
workersSuite(new URL("./workers/parts.cases.ts", import.meta.url));
workersSuite(new URL("./workers/agenda.cases.ts", import.meta.url));
workersSuite(new URL("./workers/cells.cases.ts", import.meta.url));
workersSuite(new URL("./workers/proposals.cases.ts", import.meta.url));
workersSuite(new URL("./workers/data.cases.ts", import.meta.url));
workersSuite(new URL("./workers/states.cases.ts", import.meta.url));
