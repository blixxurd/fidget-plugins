.DEFAULT_GOAL := help
.PHONY: help check live

# Every script the plugin ships or runs, for the syntax check.
SCRIPTS := $(wildcard scripts/*.mjs scripts/lib/*.mjs tests/*.mjs)

help: ## List the commands
	@awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z_-]+:.*## / {printf "  %-6s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

check: ## Offline checks: scripts parse; unit cases; Chrome against local fixtures (skips without Chrome)
	@for f in $(SCRIPTS); do node --check $$f || exit 1; done
	@node tests/run.mjs

live: ## By hand: one real search on Bing and Google, in a throwaway folder (a minute or two)
	@node tests/live.mjs
