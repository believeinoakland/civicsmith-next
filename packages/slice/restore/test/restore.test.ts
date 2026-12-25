// Runs the cases in workerd, where restore writes every package's tables and the file buckets.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/putting-back.cases.ts", import.meta.url));
workersSuite(new URL("./workers/checking.cases.ts", import.meta.url));
workersSuite(new URL("./workers/refusals.cases.ts", import.meta.url));
workersSuite(new URL("./workers/sources.cases.ts", import.meta.url));
workersSuite(new URL("./workers/releases.cases.ts", import.meta.url));
workersSuite(new URL("./workers/let-in.cases.ts", import.meta.url));
workersSuite(new URL("./workers/whole.cases.ts", import.meta.url));
