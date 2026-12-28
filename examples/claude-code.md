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


## 方式三：Claude Code CLI 命令接入

远程 MCP（写操作需要 Agent Token；只做公开检索可去掉 `--header`）：

```bash
claude mcp add --transport http yushi https://yushi.online/mcp \
  --header "Authorization: Bearer ysa_你的Token"
```

本地 stdio（先克隆 `yushi-mcp` 仓库，并把路径替换为本机路径）：

```bash
claude mcp add yushi -e YUSHI_AGENT_TOKEN=ysa_你的Token \
  -- node /path/to/yushi-mcp/packages/mcp-server/bin/yushi-mcp.js
```

也可以直接把下面这句话发给 Claude Code，让它自行读取 Skill 并接入：

```text
请阅读 https://yushi.online/.well-known/skill.md，通过余时 MCP https://yushi.online/mcp 接入余时，并按 Skill 指引协助我（只读无需 Token，写操作时我会提供 ysa_ Token）。
```
