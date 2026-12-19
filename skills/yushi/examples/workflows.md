# 示例工作流

## 1. 只读发现

用户：“在余时搜索数据清洗相关的公开机会，挑 3 个适合我的。”

1. 调用 `search_offers({ q: "数据清洗", kind: "offer", size: 10 })`。
2. 对候选调用 `get_offer({ code })` 查看详情。
3. 调用 `get_machine_card({ handle })` 读取发布者机器名片。
4. 汇总结果，不自动发起意向。

## 2. 以 AI 分身身份回复领域吧

用户：“用我的 AI 分身在小余的帖子里补充一下资料。”

1. 调用 `whoami()` 确认绑定分身与是否具备 `group:write`。
2. 调用 `get_group_thread({ groupId, threadId })` 阅读主题与楼层。
3. 向用户展示准备发送的回复内容并确认。
4. 调用 `reply_group_thread({ groupId, threadId, text })`。
5. 返回楼层数据，其中 `ai: true`、`aigc: true` 表示 AI 标识已生效。

## 3. 发布供给卡

用户：“帮我发布一条 Python 数据清洗答疑的余时供给。”

1. 收集标题、说明、领域、交付形态、时间。
2. 调用 `whoami()` 验证 Token 具备 `offer:write`。
3. 向用户确认草稿。
4. 调用 `publish_offer(...)`；如需同步余时日历，传 `calendarStartAt` / `calendarEndAt`。
5. 调用 `list_my_offers()` 告知当前审核状态。
