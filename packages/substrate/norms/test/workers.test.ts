// Runs the cases in workerd, where the core reads and writes its own storage and its bundles in the record.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/start.cases.ts", import.meta.url));
workersSuite(new URL("./workers/declare.cases.ts", import.meta.url));
workersSuite(new URL("./workers/facts.cases.ts", import.meta.url));
workersSuite(new URL("./workers/inforce.cases.ts", import.meta.url));
workersSuite(new URL("./workers/relations.cases.ts", import.meta.url));
workersSuite(new URL("./workers/reads.cases.ts", import.meta.url));
workersSuite(new URL("./workers/sight.cases.ts", import.meta.url));
workersSuite(new URL("./workers/file.cases.ts", import.meta.url));
workersSuite(new URL("./workers/named.cases.ts", import.meta.url));
workersSuite(new URL("./workers/named-relations.cases.ts", import.meta.url));
workersSuite(new URL("./workers/cited.cases.ts", import.meta.url));
workersSuite(new URL("./workers/find.cases.ts", import.meta.url));
workersSuite(new URL("./workers/resting.cases.ts", import.meta.url));
workersSuite(new URL("./workers/beside.cases.ts", import.meta.url));
workersSuite(new URL("./workers/feed.cases.ts", import.meta.url));
workersSuite(new URL("./workers/gave-way.cases.ts", import.meta.url));
