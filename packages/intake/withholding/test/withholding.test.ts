import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/removing.cases.ts", import.meta.url));
workersSuite(new URL("./workers/cutting.cases.ts", import.meta.url));
workersSuite(new URL("./workers/confiding.cases.ts", import.meta.url));
workersSuite(new URL("./workers/redacting.cases.ts", import.meta.url));
workersSuite(new URL("./workers/telling.cases.ts", import.meta.url));
workersSuite(new URL("./workers/passages.cases.ts", import.meta.url));
