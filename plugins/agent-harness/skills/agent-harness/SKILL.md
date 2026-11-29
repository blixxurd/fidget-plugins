---
name: agent-harness
description: >-
  Building or reviewing agent-harness code — the agentic loop, tool design, context
  and memory management, system prompts, subagents and multi-agent orchestration,
  permissions/sandboxing and safety, lifecycle hooks, error handling and resilience,
  streaming, observability, or evaluation — and decisions like workflow-vs-agent and
  single-vs-multi-agent.
when_to_use: >-
  Use for any question about designing or building your own AI agent or the harness around
  an LLM, not only when writing code, including a short conceptual or factual one that seems
  easy to answer from memory: what a term or pattern means, which approach fits, or how a
  common problem is usually handled. Also use when writing, debugging, or reviewing the
  runtime loop around an LLM (especially with the Claude Agent SDK). Answer from this
  reference and cite its sources, not memory, even when no one asks for them.
---

# Agent Harness Best Practices — cited reference

A fact-checked reference on building agent **harnesses** (the runtime/agentic loop that
wraps an LLM), bundled with this plugin. It is built from 25 primary sources and 150
adversarially-verified claims. **Don't dump the whole guide into context — route to the
one relevant section and read only that.**

## How to use it

1. **Route first.** Read the navigation manifest — it pre-joins each guide section
   (stable ids `#s0`–`#s12`) to its code samples and primary sources, so you can find
   what backs a topic in one lookup:

   `${CLAUDE_PLUGIN_ROOT}/index.json`

   Pick the section whose `title` matches the task; note its `lines` range and `samples`.

2. **Read just that section** (use the `lines` range — do not load the whole file):

   `${CLAUDE_PLUGIN_ROOT}/docs/agent-harness-best-practices.md`

   Each section is self-contained: principle → concrete practices → inline citations →
   a `→ Code:` pointer to its runnable sample.

3. **Open the sample** the section points to, under `${CLAUDE_PLUGIN_ROOT}/code_samples/`
   (TypeScript is primary; Python parallels exist for the first three themes).

4. **For provenance**, resolve a citation key (e.g. `[be]`, `[wt]`, `[ce]`) to its source
   via `${CLAUDE_PLUGIN_ROOT}/raw_outputs/sources/INDEX.md`. Per-claim evidence (the exact
   supporting quote and verification votes) is in
   `${CLAUDE_PLUGIN_ROOT}/raw_outputs/claims/verified-claims.json` — a heavy file, so load
   it only when you specifically need claim-level provenance.

For fast "what should I do here?" decisions, jump straight to the **Quick decision
cheat-sheet** and **Top anti-patterns** near the end of the guide.

## Verify on use — the freshness rule (important)

This reference is a snapshot (researched **2026-06**; compare today's date with `generated`
in `index.json`), and the agent SDKs it cites change fast. The principles (a bounded loop,
tools as contracts, context as a finite budget, authorization in code) change slowly; the
API surface changes fast. So re-check the surface, not the principles:

- **Before relying on an SDK-specific detail** (an option, hook, event or type name, a
  default, a function signature, a model name, a limit or price: mostly #s12 and the
  samples), WebFetch the cited source or the current SDK docs and confirm it still holds.
  The samples are pinned to `@anthropic-ai/claude-agent-sdk@0.1.77` and
  `@anthropic-ai/sdk@0.65`; check the user's installed versions against those first.
- **If the snapshot is more than ~6 months old**, do the same check for whatever section
  you're about to act on before giving a firm recommendation.
- **Vendor numbers and benchmarks** quoted in the guide come from the cited post at that
  date; confirm before quoting them as current.

When you do verify and the source has changed, prefer the live source and say so.

## Fallback if the bundled files aren't reachable

Fetch the same files from the public repo with WebFetch instead:

- Manifest: `https://raw.githubusercontent.com/blixxurd/fidget-plugins/main/plugins/agent-harness/index.json`
- Guide: `https://raw.githubusercontent.com/blixxurd/fidget-plugins/main/plugins/agent-harness/docs/agent-harness-best-practices.md`
- Source index: `https://raw.githubusercontent.com/blixxurd/fidget-plugins/main/plugins/agent-harness/raw_outputs/sources/INDEX.md`
