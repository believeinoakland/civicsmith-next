import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/no-project.cases.ts", import.meta.url));
