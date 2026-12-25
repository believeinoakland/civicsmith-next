// The two ops of `slice/docket-inbox` by which somebody outside answers a case. They stand by themselves, so that a
// change of that package reaches this file and no other.

import type { docketDoor, sendToDocket } from "@civicsmith/slice-docket-inbox";
import { opRef, type RefOf } from "@civicsmith/ui-shell";

export const DOCKET_OPS: {
  readonly docketDoor: RefOf<typeof docketDoor>;
  readonly sendToDocket: RefOf<typeof sendToDocket>;
} = {
  docketDoor: opRef("docket_door"),
  sendToDocket: opRef("send_to_docket"),
};
