.DEFAULT_GOAL := help
.PHONY: help check

# Every script the plugin ships or runs, for the syntax check.
SCRIPTS := $(wildcard scripts/*.mjs scripts/lib/*.mjs tests/*.mjs)

help: ## List the commands
	@awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z_-]+:.*## / {printf "  %-6s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

check: ## Offline checks: scripts parse; unit cases; the fixture site in Chrome (skips without Chrome); break-tests
	@for f in $(SCRIPTS); do node --check $$f || exit 1; done
	@node tests/run.mjs
	@node tests/break.mjs
