// The contract of `ui/projects`: the screens of a project and of the team's themes. Each is given to the shell as it is
// (`InterfaceParts.screens` of `ui/shell`), and is met at its address. None keeps anything once its member has left it.
//
// How far a project has come, how its objective is met, what is missing and how ready its cases are is what the record
// computes for whoever reads it, and never what a member reports. No screen says or implies that hiding a project makes
// it secret. Another package leads to a screen here by its address as it stands below, or by naming a thing of the kind
// `project` or `theme`, which these screens open.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { setAside as setAsideImpl } from "./src/aside.ts";
import { dashboard as dashboardImpl } from "./src/dashboard.ts";
import { objective as objectiveImpl } from "./src/objective.ts";
import { project as projectImpl } from "./src/project.ts";
import { projects as projectsImpl } from "./src/projects.ts";
import { themes as themesImpl } from "./src/themes.ts";

// ---- every project, and the themes across them ----

/** The projects a member may see, at `/app/projects`, where the rail's entry leads: each they take part in, with its
 *  owners, its questions and its stage; those they are invited to; the listed ones they may ask to join; and, for an
 *  owner, who asks to join theirs. A member who may start projects starts one here. The team's newest themes stand
 *  under them. */
// canon:tg81jp — Projects
export const projects: AnyScreen = defineScreen(projectsImpl);

/** The team's themes, at `/app/themes`, newest first and searched by name or test, where one is declared; and one theme,
 *  at `/app/themes/<theme>`: its test, what members placed in it, and its hunches apart, each to be placed or rejected.
 *  A theme is never evidence, and the screen says so. It opens things of the kind `theme`. */
// canon:s58h2s — Themes
export const themes: AnyScreen = defineScreen(themesImpl);

// ---- one project ----

/** One project, at `/app/project/<project>`: its objective in short with its condition, progress and gaps; its stage; its
 *  bar beside what is reached; its questions, cases, documents and milestones; who takes part, who owns it and who can
 *  find it; and how it began, is closed and is opened again. It opens things of the kind `project`, and leads to its
 *  questions, to finding within it and to what is followed for it by addresses that lead back. */
// canon:e7r034 — Project
export const project: AnyScreen = defineScreen(projectImpl);

/** One project at a glance, at `/app/project-dashboard/<project>`: what can't wait, the next steps for this member here,
 *  each the act itself or the way to it, and then how it stands, its story in brief and who works on it. A part with
 *  nothing in it isn't drawn, and that nothing waits for the member is said. */
// canon:27nnqt — A project's dashboard
export const dashboard: AnyScreen = defineScreen(dashboardImpl);

/** One project's objective, at `/app/objective/<project>`: what it is to establish and what the record must hold for
 *  that, how far each need is and what is short; what was noticed and waits to be decided on; the aspirations of the
 *  team, the project and the member, with departures and dead ends; and the goals it serves. */
// canon:8kxkt0 — Objective
export const objective: AnyScreen = defineScreen(objectiveImpl);

/** What was suggested in one project, or on a question it draws on, and a member set aside, at
 *  `/app/project-aside/<project>`: by kind, each with who set it aside, when and why, and who took it up since. It takes
 *  nothing up itself, and leads to where one stands with the act that does. A kind that couldn't be read is named, and
 *  that nothing was set aside is said of what this member can see, once every kind was read. */
// canon:12mkqr — Suggestions set aside in a project
export const setAside: AnyScreen = defineScreen(setAsideImpl);
