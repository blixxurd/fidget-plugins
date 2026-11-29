# fidget-plugins

The Claude Code plugins listed on fidget.io, one folder each under `plugins/`. Each folder is a whole plugin, and everything in it ships to the people who install it. Nothing here runs as a process. The catalog that lists these plugins and the fidget.io site live in `blixxurd/fidget-marketplace`, not here.

## Read first

- Before working in `plugins/<folder>/`, read its `AGENTS.md`: what the plugin is, how it is checked, and anything particular to it.
- `README.md` is for people.

## Commands

`make help` lists them. `make setup` once per clone switches on the commit gate. `make check` checks every plugin, and `make check P=<folder>` checks one. The gate and CI run it on the folders a change touched, or on all of them when the change touches anything outside `plugins/`.

## The folder contract

`scripts/check-convention.mjs` enforces it, so the details live there:
- `.claude-plugin/plugin.json` with `name`, a semver `version`, `author`, `license` MIT, and `homepage` and `repository` pointing at this repo and the folder.
- `README.md` for people, with the install lines; `AGENTS.md` for agents working on the plugin; `LICENSE`; a `Makefile` whose `check` target runs the plugin's own checks from inside the folder.
- No `CLAUDE.md` (strict validation fails on one at a plugin root), no `.github/` (CI is at the root), no `marketplace.json` (the one catalog is fidget's).

A folder is named for its catalog entry on fidget.io, and its `plugin.json` name matches, except `autonomous-developer`, whose plugin is named `dev` so its commands read `/dev:plan`.

## Every change

1. One plugin per commit. The subject reads `type(<folder>): subject`, or `type(repo): subject` for anything else; the commit-msg hook holds a folder-scoped commit to its folder. `git log -- plugins/<folder>` is then that plugin's whole history.
2. A finished change ends in a commit through the gate, and the gate stays green. Fix what it flags; never change, skip or delete a check to get past it.
3. A folder stands alone: nothing in it refers to a file in another folder or at the repo root, so it still works when copied out on its own, which is what installing it does.
4. Docs stay true: a folder's `README.md` and `AGENTS.md` change with its behavior.
5. Don't use `git stash`. Every worktree of this repo shares one stash, so agents working in parallel take each other's. To commit part of your changes, stage the paths you mean; to set a file aside, copy it.

## Releasing a plugin

People who installed a plugin get a change only when its `version` moves. To release one, have an agent that did not write the changes review everything in the folder since its last tag, raise `version` in its `plugin.json`, and tag that commit `<plugin.json name>--v<version>`, such as `technical-seo--v1.1.0` or `dev--v0.2.0`. A new plugin, a rename or a changed description also needs its entry in `blixxurd/fidget-marketplace`.

## Never / ask first

- `origin` is public, so whatever is pushed is published. Never force-push or rewrite pushed history. Never commit anything that names a person, an email address or a machine.
- Some runs cost a lot of tokens: a trial run of `autonomous-developer`, or a full build with `context-skill-builder`. Ask before starting one.

Add a line to this file only when an agent got something wrong without it.
