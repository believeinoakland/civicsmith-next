// What the installer, the maker's Worker and the program in its container say to one another. Each asks by one `POST` of
// JSON, and is answered with how far the work is.

/** An image to be made: its place in the account's registry, and what it is made from, each file as base64. */
export type Job = {
  readonly repository: string;
  readonly tag: string;
  readonly dockerfile: string;
  readonly target: string | null;
  readonly arguments: Readonly<Record<string, string>>;
  readonly files: Readonly<Record<string, string>>;
};
/** The leave to write to the account's registry, which lasts minutes. It is given once an image is made, and kept in
 *  memory alone. */
export type Leave = { readonly registry: string; readonly user: string; readonly password: string };

/** `program` is the container's own program, which the maker's Worker puts there. */
export type Asked =
  | { readonly do: "tell" }
  | { readonly do: "make"; readonly program: string; readonly job: Job }
  | { readonly do: "send"; readonly leave: Leave };

/** `idle`: nothing was asked for yet, or the container that worked is gone. `made`: it waits for leave to send, for the
 *  first time or since the last ended. `failed` says in which part, by a code and never in others' words. */
export type Told =
  | { readonly is: "idle" | "making" | "made" | "sending" }
  | { readonly is: "sent"; readonly digest: string }
  | { readonly is: "failed"; readonly code: MakingFailed };
export type MakingFailed =
  | "dockerfile_refused"
  | "base_unread"
  | "base_altered"
  | "base_unusable"
  | "file_absent"
  | "command_failed"
  | "defect";

/** The port of the container's program. */
export const PORT = 8080;
