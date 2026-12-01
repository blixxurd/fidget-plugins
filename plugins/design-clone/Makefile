.DEFAULT_GOAL := help
.PHONY: help check break

# Every script the plugin ships or runs, for the syntax check.
SCRIPTS := $(wildcard scripts/*.mjs scripts/lib/*.mjs tests/*.mjs)

help: ## List the commands
	@awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z_-]+:.*## / {printf "  %-6s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

check: ## Offline checks: scripts parse; unit cases; the fixture site in Chrome (skips without Chrome)
	@for f in $(SCRIPTS); do node --check $$f || exit 1; done
	@node tests/run.mjs

break: ## By hand, when changing a check: break each checked thing on purpose and require its case to fail (about an hour)
	@node tests/break.mjs
