// Runs the cases of an entry whose document is public by a member's word alone, inside workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/on-word.cases.ts", import.meta.url));
