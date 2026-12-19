# Claude Code 接入

## 方式一：stdio 本地桥接

先克隆本仓库，然后在项目 `.mcp.json` 或用户配置中加入（把 `/path/to/yushi-mcp` 替换为本机路径）：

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

只做公开检索时可以不设置 `YUSHI_AGENT_TOKEN`。

## 方式二：远程 MCP

若客户端支持 Streamable HTTP MCP 与自定义 Header：

```json
{
  "mcpServers": {
    "yushi": {
      "url": "https://yushi.online/mcp",
      "headers": { "Authorization": "Bearer ysa_你的Token" }
    }
  }
}
```

## Skill 安装

把本仓库的 `skills/yushi/` 复制到 Claude Code 的 skills 目录（如 `~/.claude/skills/yushi/`），或直接读取 `skills/yushi/SKILL.md`。
