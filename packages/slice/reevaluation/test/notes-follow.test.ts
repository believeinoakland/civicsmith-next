import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/notes-follow.cases.ts", import.meta.url));
