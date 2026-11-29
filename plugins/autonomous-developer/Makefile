.DEFAULT_GOAL := help
.PHONY: help check build lint test

help: ## List the commands
	@awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z_-]+:.*## / {printf "  %-6s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

check: build lint test ## What the commit gate runs for this folder: everything below, in order

build: ## Validate this folder, which is the plugin
	claude plugin validate --strict .

lint: ## Skill size, names, links, plugin paths, shell syntax, stray service words
	sh scripts/lint.sh

test: ## Prove the hook templates, the lint checks, the trial runner and its report
	sh scripts/test-hooks.sh
	sh scripts/test-lint.sh
	sh scripts/test-run.sh
	sh scripts/test-after.sh
