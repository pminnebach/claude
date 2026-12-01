# claude

A personal Claude Code plugin marketplace (`pminnebach-claude`).

| Plugin | What it does |
| --- | --- |
| [`usage-meter`](plugins/usage-meter) | Live token usage and rate-limit bars with reset countdowns above the prompt |

## Install in any session or sandbox

```
/plugin marketplace add pminnebach/claude
/plugin install usage-meter@pminnebach-claude
```

## Have it load automatically in new sandboxes

Add this to `~/.claude/settings.json` (user-wide), or to a project's `.claude/settings.json` so every sandbox that clones that project gets it:

```json
{
  "extraKnownMarketplaces": {
    "pminnebach-claude": {
      "source": { "source": "github", "repo": "pminnebach/claude" }
    }
  },
  "enabledPlugins": {
    "usage-meter@pminnebach-claude": true
  }
}
```

## Develop locally

```
claude --plugin-dir plugins/usage-meter
claude plugin validate plugins/usage-meter
```

## License

MIT
