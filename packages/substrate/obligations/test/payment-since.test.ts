// Runs, in workerd and by themselves, the cases of a match by a payment that somebody could read only later.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/payment-since.cases.ts", import.meta.url));
