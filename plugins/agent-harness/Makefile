.DEFAULT_GOAL := help
.PHONY: help check index typecheck

TS := code_samples/typescript

help: ## List the commands
	@awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z_-]+:.*## / {printf "  %-10s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

check: index typecheck ## The commit gate: the manifest check, then the TypeScript type-check

index: ## index.json agrees with the guide, the samples and the sources
	node scripts/validate-index.mjs

typecheck: $(TS)/node_modules/.package-lock.json ## The TypeScript samples type-check (npm ci first if their dependencies are missing or stale)
	cd $(TS) && npm run --silent typecheck

# The pinned dependencies, installed from the lockfile. This needs the network once; it runs
# again only when package.json or package-lock.json is newer than the last install.
$(TS)/node_modules/.package-lock.json: $(TS)/package.json $(TS)/package-lock.json
	cd $(TS) && npm ci --no-audit --no-fund
	touch $@
