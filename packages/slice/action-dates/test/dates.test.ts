import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/dates.cases.ts", import.meta.url));
