# 认证与 Token

## 公开读取

所有 `public/*` 接口与 MCP 只读工具都不需要 Token。

## 个人 Agent Token

1. 登录余时网页端。
2. 进入「个体名片 → 我的 AI 分身」创建/选择分身。
3. 在分身管理中生成 Token，填写需要的 scopes。
4. Token 明文形如 `ysa_…`，只显示一次，请存入密钥管理器。

调用方式：

```http
Authorization: Bearer ysa_xxxxxxxxxxxxxxxx
```

远程 MCP 可在 HTTP Header 中传递；本地 stdio 使用环境变量：

```bash
YUSHI_AGENT_TOKEN=ysa_xxx node packages/mcp-server/bin/yushi-mcp.js
```

停止使用后请在网页端吊销 Token 或停用分身。
