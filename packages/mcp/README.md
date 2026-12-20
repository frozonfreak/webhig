# Web HIG MCP server

Run the stdio server with an exact contract version. The package bundles the pinned contract and serves read-only lookups.

```json
{
  "mcpServers": {
    "web-hig": {
      "command": "npx",
      "args": ["-y", "@web-hig/mcp@1.29.0"]
    }
  }
}
```

In Codex, run `codex mcp add web-hig -- npx -y @web-hig/mcp@1.29.0`. Use the same command and arguments in Claude Code, Cursor, or Windsurf.

- `resolve_archetype` maps a route's primary user purpose to a manifest archetype.
- `get_rule` retrieves rule metadata by ID, such as `HIG-A11Y-004`.
- `load_topic_module` returns Markdown for the requested topic. Omit the topic to list module keys.
