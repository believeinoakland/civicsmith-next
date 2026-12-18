# Gating the two roles: a proposal

18 December 2026. Bob's question: how are the architect and the builder gated so that each must act within its role and in conformance with the canon entries that apply? His frame: skills are skills, not gates, kept very small, and a session may read more than one. A proposal; nothing is adopted.

## The principle

Every gate is a check run by code at a point the session cannot pass without it. Skills teach; gates decide. Four kinds of gate exist without adding any process: the canon Worker (every change to the canon passes through it), Claude Code's permission rules and hooks (every tool call a session makes passes through them), and GitHub's protected `main` with required CI (every change to the code passes through it). The cloud environment a session runs in decides which credentials and settings it has, and so which role it can play.

Mechanical gates can prove conformance to structure, citation and responsibility. They cannot prove that code does what a requirement means; for that the gate is a test that cites the requirement, and the acceptance property on the entry says what the test must show.

## 1. The role is fixed by the environment

Two cloud environments: **architecture** and **building**. Each sets a `CIVICSMITH_ROLE` variable and holds its own canon credential: the architecture token can fold; the building token can only read and ask. A session cannot change its environment's role or credentials. (That a hook sees an environment variable is inferred from the documentation, which says hooks inherit the session's environment; to confirm when built.)

## 2. The canon Worker: the gate on every change to the canon

- **Role:** folds only with the architecture token; questions and challenges with either.
- **Structure:** a key exists before it is edited, moved or linked; links point at current entries; property names come from the vocabulary; every change carries a reason and an authority.
- **Retirement:** refused while code or tests cite the entry (the citation index is pushed to the Worker by CI on every merge).
- **Duplicates:** an `add` whose text closely matches existing entries is refused until the change names them and says why the new entry is distinct.
- **Guarded branches:** a property `guarded: bob`, set on a group and inherited below it, makes the Worker refuse any fold there unless it carries Bob's approval. Proposed for the foundation branch (mission, values, principles, design requirements, priorities); Bob decides where else.
- **Attribution:** a change can carry `authority: Bob` only if it cites an approval Bob gave himself in the viewer, where he is signed in. No session can record its own summary as Bob's ruling.

## 3. In the session: permission rules and hooks

Permission rules (fixed allow and deny, which the documentation recommends for enforcement) and hooks (checks computed per call), both in the repository's `.claude/settings.json`, read by every session and their subagents:

- **Builder:** denied `canon fold`; edits allowed only inside the package it was assigned (a hook compares the file's path with the assignment); denied edits to the canon's local exports and to other packages' folders.
- **Architect:** denied edits to code (`packages/**`); canon changes go through `canon fold`.
- **Immediate feedback (builder):** after every edit to a source file, a hook runs the fast checks on that file (keys cited exist and are current; keys at the right scope; the file's keys are within its package's responsibilities) and shows Claude the errors at once.
- **Context (builder):** when a session first touches a package, a hook adds the package's governing entries to its context: titles of its keys, their overlays and inherited properties. The canon that applies is in front of the builder without it having to remember to ask.
- **Stop:** a session cannot end its turn claiming the work done while the fast checks on what it changed fail.

To confirm when built: that the repository's hooks run in cloud sessions and in workflow agents (the documentation confirms subagents, says nothing either way about the other two).

## 4. CI on a protected `main`: the gate on every change to the code

Nothing reaches `main` without passing, and no session can push to `main` directly.

- **Citation:** every source file carries its file-level keys; every exported operation carries its own; every cited key exists and is current.
- **Responsibility:** the keys a package cites are within its `implements` list (no straying); every key in its list is cited by its code and proven by a test that cites it (nothing claimed but not done); every requirement belongs to some package (no orphan).
- **Architecture:** imports only through declared contracts; the tier order respected; no table read outside its owner and declared exposures; a change touches only its package's folder.
- **Staleness:** code that cites an entry changed since the code was last changed is flagged to the package's owner, with the change's record.
- **Canon to code:** when the canon changes, CI lists the packages and lines the change reaches.

## What is left to judgment, on purpose

- Whether a fold is the right change, whether an entry is well placed, whether code truly does what a requirement means. These are the roles' judgment, taught by the skills, reviewed where the oracle is weak, and challenged by Bob in the viewer.

## Size

The Worker's checks, one settings file with a handful of rules and four small hook scripts, and a CI job of conformance checks. All written once, alongside the tool.
