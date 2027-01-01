// Runs, in workerd and by themselves, the cases of what the record and the cited text bear out of what a member says of a
// person.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/ground.cases.ts", import.meta.url));
