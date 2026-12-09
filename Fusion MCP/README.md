# Fusion MCP

Lets Claude Code drive Autodesk Fusion.

```
Claude Code --stdio--> server/fusion_mcp.py --HTTP 127.0.0.1:8765 + token--> Fusion add-in ClaudeBridge
```

- `addin/ClaudeBridge/` - Fusion add-in. Linked (junction) into
  `%APPDATA%\Autodesk\Autodesk Fusion 360\API\AddIns\ClaudeBridge`. Runs on startup.
  Token: `%APPDATA%\ClaudeBridge\token.txt` (made on first run; delete to rotate).
- `server/fusion_mcp.py` - MCP server, venv in `.venv` (pinned `mcp<2`).
  Registered with `claude mcp add fusion --scope user`.

Tools: `fusion_ping`, `fusion_document_info`, `fusion_list_parameters`, `fusion_set_parameter`,
`fusion_execute_python`, `fusion_screenshot`, `fusion_export`, `fusion_undo`.

After editing the add-in: Fusion > Utilities > Add-Ins > ClaudeBridge > Stop, then Run.
