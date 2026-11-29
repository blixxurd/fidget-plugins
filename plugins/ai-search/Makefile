.DEFAULT_GOAL := help
.PHONY: help check

help: ## List the commands
	@awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z_-]+:.*## / {printf "  %-6s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

check: ## The plugin's own checks, offline: index.json against the files it describes, then the samples
	node scripts/validate-index.mjs
	node scripts/validate-samples.mjs
