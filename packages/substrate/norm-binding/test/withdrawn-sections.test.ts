import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/withdrawn-sections.cases.ts", import.meta.url));
