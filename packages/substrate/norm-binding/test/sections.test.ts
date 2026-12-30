import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/sections.cases.ts", import.meta.url));
