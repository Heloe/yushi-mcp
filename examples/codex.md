# Codex / 通用 MCP 客户端接入

1. 在余时网页端「个体名片 → 我的 AI 分身」创建分身并签发 Agent Token，记录 `ysa_…`。
2. 克隆本仓库后，在客户端 MCP 配置中直接使用 Node 运行本仓库脚本：

```json
{
  "mcpServers": {
    "yushi": {
      "command": "node",
      "args": ["/path/to/yushi-mcp/packages/mcp-server/bin/yushi-mcp.js"],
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
