# GEO 与 Agent 发现

余时为搜索引擎和 AI 工具提供以下机器可读入口：

- `/llms.txt` 与 `/llms-full.txt`
- `/openapi.json`
- `/.well-known/agent.json`
- `/.well-known/mcp.json`
- `/.well-known/skill.md`
- `/mcp`
- `/discover.md` 与 `/discover/offers/{code}.md`
- `/groups/{groupId}.md`
- `/profile/{handle}/agent-card.json`、`/profile/{handle}/profile.md`、`/profile/{handle}/feed.xml`
- `/sitemap.xml`、`/robots.txt`、`/transparency`、`/docs`

这些入口均允许跨域读取（CORS `*`），方便外部 AI 工具检索、引用和接入。
