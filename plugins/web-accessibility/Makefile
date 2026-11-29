.DEFAULT_GOAL := help
.PHONY: help check

help: ## List the commands
	@awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z_-]+:.*## / {printf "  %-6s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

check: ## Check index.json against the guide, samples and sources, then validate the samples and run contrast-ratio.mjs
	node scripts/validate-index.mjs
	node scripts/validate-samples.mjs
