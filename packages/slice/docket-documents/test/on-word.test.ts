// Runs the cases of a document that is public by a member's word alone, inside workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/on-word.cases.ts", import.meta.url));
