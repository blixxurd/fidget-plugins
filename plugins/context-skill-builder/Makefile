.DEFAULT_GOAL := help
.PHONY: help check

# Every script the plugin ships or runs, for the syntax check.
SCRIPTS := $(wildcard hooks/*.mjs assets/*.mjs assets/template/scripts/*.mjs tests/*.mjs)

help: ## List the commands
	@awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z_-]+:.*## / {printf "  %-6s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

check: ## Offline checks: the scripts parse, then tests/run.mjs (JSON, schema, born-green template, vote tally, mapper, Stop hook, monorepo layout)
	@for f in $(SCRIPTS); do node --check $$f || exit 1; done
	@node tests/run.mjs
