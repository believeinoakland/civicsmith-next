import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/why-no-words.cases.ts", import.meta.url));
