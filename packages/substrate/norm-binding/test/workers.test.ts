// Runs the cases in workerd, where this package reads and writes its own storage beside norms'.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/start.cases.ts", import.meta.url));
workersSuite(new URL("./workers/facts.cases.ts", import.meta.url));
workersSuite(new URL("./workers/binding.cases.ts", import.meta.url));
workersSuite(new URL("./workers/proposals.cases.ts", import.meta.url));
workersSuite(new URL("./workers/cited.cases.ts", import.meta.url));
workersSuite(new URL("./workers/named.cases.ts", import.meta.url));
workersSuite(new URL("./workers/named-relations.cases.ts", import.meta.url));
workersSuite(new URL("./workers/file.cases.ts", import.meta.url));
workersSuite(new URL("./workers/find.cases.ts", import.meta.url));
workersSuite(new URL("./workers/reads.cases.ts", import.meta.url));
workersSuite(new URL("./workers/sight.cases.ts", import.meta.url));
workersSuite(new URL("./workers/resting.cases.ts", import.meta.url));
workersSuite(new URL("./workers/outside.cases.ts", import.meta.url));
workersSuite(new URL("./workers/feed.cases.ts", import.meta.url));
workersSuite(new URL("./workers/above.cases.ts", import.meta.url));
workersSuite(new URL("./workers/held-to.cases.ts", import.meta.url));
