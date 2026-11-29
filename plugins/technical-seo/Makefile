.DEFAULT_GOAL := help
.PHONY: help check

help: ## List the commands
	@awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z_-]+:.*## / {printf "  %-6s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

check: ## The plugin's own checks: index.json against the guide, samples and sources; then the code samples' structure
	node scripts/validate-index.mjs
	node scripts/validate-samples.mjs
