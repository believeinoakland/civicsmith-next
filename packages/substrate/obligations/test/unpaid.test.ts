// Runs, in workerd and by itself, the cases of a duty to pay that was matched to a payment whose amount its passage was
// found not to have.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/unpaid.cases.ts", import.meta.url));
