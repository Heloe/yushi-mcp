# AGENTS.md

本仓库包含余时 YUSHI 的开源 MCP 桥接包与 Agent Skill。

- 修改 MCP 工具行为时，请同步更新 `skills/yushi/references/tools.md` 与 `docs/scopes.md`。
- 写操作工具必须要求显式用户确认；不要自动重试有副作用的写请求。
- Token 只能来自环境变量或 HTTP Header，禁止写入日志与仓库。
- 运行测试：`npm test`。
