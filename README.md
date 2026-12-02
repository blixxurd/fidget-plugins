# fidget-plugins

The [Claude Code](https://code.claude.com/docs/en/plugins) plugins behind [fidget.io](https://fidget.io): expert knowledge, and the tools to use it. Each plugin is one folder under [`plugins/`](plugins/), developed and released on its own.

## Install

In Claude Code:

```
/plugin marketplace add https://fidget.io/marketplace.json
/plugin install <plugin>@fidget
```

The catalog that lists these plugins, and the fidget.io site, are in [blixxurd/fidget-marketplace](https://github.com/blixxurd/fidget-marketplace).

## Plugins

Each folder's README says what the plugin does and how to use it.

- [`agent-harness`](plugins/agent-harness/)
- [`technical-seo`](plugins/technical-seo/)
- [`web-accessibility`](plugins/web-accessibility/)
- [`ai-search`](plugins/ai-search/)
- [`context-skill-builder`](plugins/context-skill-builder/)
- [`autonomous-developer`](plugins/autonomous-developer/)
- [`design-clone`](plugins/design-clone/)
- [`image-scout`](plugins/image-scout/)

## Working on it

```
make setup    # once per clone: switch on the commit gate
make check    # check every plugin; make check P=<folder> checks one
```

Every folder follows the same contract, and each commit touches one plugin. [CLAUDE.md](CLAUDE.md) has the rules; `make check` enforces the mechanical ones.

## License

MIT ([LICENSE](LICENSE)). Each plugin also carries its own copy, so it stands alone when installed.
