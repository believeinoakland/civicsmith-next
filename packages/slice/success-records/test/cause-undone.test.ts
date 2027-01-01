import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/cause-undone.cases.ts", import.meta.url));
