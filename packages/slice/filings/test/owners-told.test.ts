// Runs, in workerd and by itself, what the owners of a project are told of an approved letter.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/owners-told.cases.ts", import.meta.url));
