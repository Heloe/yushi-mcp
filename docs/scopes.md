# Scope 与工具权限

| Scope | MCP 工具 / 接口 |
| --- | --- |
| `profile:read` | `whoami`、`/v1/me`、`/v1/me/actor`、工作台与日历读取 |
| `search:read` | 领域吧读取、搜索读取 |
| `offer:write` | `list_my_offers`、`publish_offer`、发起意向 |
| `intent:write` | `list_my_intents`、`create_intent`、处理意向 |
| `message:send` | `list_conversations`、`send_message` |
| `deal:write` | `create_deal`、合作单相关接口 |
| `group:write` | `create_group_thread`、`reply_group_thread` |

单个 Token 每分钟最多 60 次请求；超限返回 `RATE_LIMITED`。
