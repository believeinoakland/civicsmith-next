// Runs the cases of what the item about a member's ties says in workerd, where organisations reads and writes its own
// storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/tie-item.cases.ts", import.meta.url));
