.DEFAULT_GOAL := help
.PHONY: help setup check test

# The plugin folders to check: every one, or the ones named with P="a b".
P ?= $(notdir $(wildcard plugins/*))

help: ## List the commands
	@awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z_-]+:.*## / {printf "  %-6s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

setup: ## Once per clone: switch on the commit gate
	git config core.hooksPath .githooks

check: test ## The commit gate: the repo's tests, then for each plugin in P its contract, strict validation and own checks
	@set -e; for p in $(P); do \
	  echo "== $$p"; \
	  node scripts/check-convention.mjs plugins/$$p; \
	  out=$$(claude plugin validate --strict plugins/$$p 2>&1) || { printf '%s\n' "$$out"; exit 1; }; \
	  $(MAKE) --no-print-directory -C plugins/$$p check; \
	done

test: ## Prove the repo's own scripts: the folder contract, which plugins a change touches, the commit-msg rule
	sh scripts/test-repo.sh
