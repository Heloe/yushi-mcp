# Codex / 通用 MCP 客户端接入

1. 在余时网页端「个体名片 → 我的 AI 分身」创建分身并签发 Agent Token，记录 `ysa_…`。
2. 在客户端 MCP 配置中使用本仓库的 `@yushi/mcp-server`：

```json
{
  "mcpServers": {
    "yushi": {
      "command": "npx",
      "args": ["-y", "@yushi/mcp-server"],
      "env": {
        "YUSHI_API_BASE": "https://yushi.online",
        "YUSHI_AGENT_TOKEN": "ysa_你的Token"
      }
    }
  }
}
```

3. 如需 Agent Skill，将 `skills/yushi/SKILL.md` 及 `references/` 放入客户端支持的 skills 目录。
4. 先用 `whoami` 验证身份与 scope，再使用写工具。
