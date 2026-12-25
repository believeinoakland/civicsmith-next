import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/held.cases.ts", import.meta.url));
workersSuite(new URL("./workers/releasing.cases.ts", import.meta.url));
workersSuite(new URL("./workers/said.cases.ts", import.meta.url));
workersSuite(new URL("./workers/pages.cases.ts", import.meta.url));
workersSuite(new URL("./workers/links.cases.ts", import.meta.url));
