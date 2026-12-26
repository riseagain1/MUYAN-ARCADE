# MUYAN ARCADE

**Your AI is the console.**　·　Muyan Labs

[获取中文启动卡](https://riseagain1.github.io/MUYAN-ARCADE/#pass)　·　[直接保存 PNG](https://riseagain1.github.io/MUYAN-ARCADE/assets/pass-zh.png?v=0.3.1)　·　[开机动画 · 9 秒](https://riseagain1.github.io/MUYAN-ARCADE/inline/)　·　[English](#english)

[![001 · 异时来电 OTHERLINE](assets/otherline.svg)](https://riseagain1.github.io/MUYAN-ARCADE/)

## 001　异时来电 OTHERLINE

> 明年的你发来一条消息。你会回什么？

1. 保存**启动卡原图**，把这张 PNG 发到能联网、读二维码的新 AI 对话。没出现大厅时，补一句「开机」。
2. 单独发送 `/` 加三位游戏编号，保留前面的零。《异时来电》是 **001**，发 `/001` 自动加载最新版。要重显菜单，发 `/文字`。
3. 收到「明年的我」发来的消息，直接回一句。如果加载失败，先留在大厅。联网后重发 `/001`。

**网页开机，聊天选游戏**　首次打开网页大厅时，支持动画的浏览器会自动播放片头，可随时跳过。已经有启动卡？直接在聊天里发原图就能打开文字大厅。

**匿名统计**　网页只统计大厅访问、点击下载和手动检查更新的次数，启用 DNT 或 GPC 时跳过。文字大厅开机不联网。发 `/001` 时，AI 会请求对应语言的公开游戏规则，请求可计数。规则无法读取或不完整时自动改从 GitHub 加载。统计只反映请求次数，无法识别玩家或确认开局成功。统计中不保存聊天、存档、IP 或玩家标识。

**还在用旧启动卡？**　在原对话的大厅依次发 `/检查大厅更新` 和 `/升级大厅`。下次开新对话请用上方新版启动卡。

**收到分享卡？**　把分享卡原图发给 AI，来信会自动打开。旧卡可配合当前启动卡使用。发 `/1` 读原信，离线也能读。看到电台名说明已加载完整版。只有在完整版里，AI 能制作、验播并交付 MP4 时，`/4 看短片` 才可用。发 `/5` 会由启动器自动执行 `/001`，联网开始你自己的故事。失败时保留原信，可稍后重试。

| 想做什么 | 在聊天里发送 |
| --- | --- |
| 查看[配置建议](https://riseagain1.github.io/otherline/update/models.html) | `/配置` |
| 暂停、返回原处 | `/大厅`、`/继续游戏` |
| 检查大厅更新、确认升级 | `/检查大厅更新`、`/升级大厅` |
| 检查游戏更新、确认升级 | `/检查更新`、`/确认升级` |

### 为什么另一个我会变？

同样问「要不要再试一次？」，一个你可能先算代价，另一个会问「这次谁陪你去？」你们有共同的过去。分岔后，各自的选择和经历会逐渐改变判断和说话方式。你只告诉 2 号联系人的事，其他人不会自动知道。

发 `/回顾 2`，看看哪些事影响了 2 号联系人的选择。把 2 换成想回顾的联系人编号即可。升级游戏不会替旧局编造经历，也不会开启通知。

### 挂断以后，还会收到消息吗？

第一次 `/挂断` 时，你可以决定他们怎样联系你。**默认仅局内。跳过选择也不会开启系统通知。** `/挂断` 结束这次聊天，`/大厅` 只暂停游戏，已确认的回电照常保留。

| 想做什么 | 在《异时来电》里发 |
| --- | --- |
| 查看连接、约定和任务状态 | `/来电` |
| 允许一次意外来电 | `/保持连接` 或 `/允许一次`。未来七天内，有人有事找你才会通知，最多一次，不自动续期 |
| 按约定的时间回电 | 聊妥后发 `/约好`，确认日期、时间和时区。这次回电单独授权 |
| 接听 | 原对话收到明确来电时直接回复，或发 `/接听`。不回复也不会催 |
| 只在游戏里收消息 | `/仅局内`，关闭本局系统提醒 |
| 停止一人联系 | `/切断连接 2`，将 2 换成联系人编号。用 `/重新连接 2` 恢复 |
| 停止全局联系 | `/切断连接` 或直接说“以后别联系我了”。保留进度，发 `/重新连接` 恢复。通知需重新授权 |
| 退出游戏，暂停联系 | `/退出` |

**现实通知需要支持定时任务的 ChatGPT 文字对话。** 同一局同时只安排一个任务。确认创建后才算约好。通知以消息形式出现，可能延迟。若打开新对话，可回原局，或先发最新的私人存档原图。读档不会自动重建任务。

**想彻底停下来？** `/切断连接` 即使暂停在大厅也可发送。切断、退出或改为仅局内时，游戏会尝试取消对应任务。取消未确认时，请在 ChatGPT 的 Scheduled（定时任务）里检查并取消对应的《异时来电》任务。网页大厅无法替你操作账号。

### 换个对话接着玩

在《异时来电》里发 `/存档`，保存私人 PNG 原图。换到新对话，**单独发这张图**就能续玩。旧版私人存档原图也照常发，无需先开机。

- **从 v22.0 起**，存档图只带进度和读档器。读档器会联网加载同版规则。加载失败时保留原档，在同一对话补发当前启动卡原图重试。若对话不能联网，请换能联网的对话，重新发存档原图。
- **JSON 备份**　用 `/导出` 保留完整进度。把完整 JSON 和启动卡原图放在同一条消息里发送。启动器会先读存档，直接回到原局。
- **旧版无法加载**　保留原件，先[在本机升级存档](https://riseagain1.github.io/otherline/update/#pick)。读档不会开启新局或自动创建任务。

**私档未加密，请勿转发。** 想给朋友看，请发 `/分享` 预览故事，再[制作分享卡](https://riseagain1.github.io/otherline/update/#share)。

## English

[Get the English launcher](https://riseagain1.github.io/MUYAN-ARCADE/?lang=en#pass) · [Save PNG directly](https://riseagain1.github.io/MUYAN-ARCADE/assets/pass-en.png?v=0.3.1) · [Watch the intro](https://riseagain1.github.io/MUYAN-ARCADE/inline/?lang=en) · [Which AI?](https://riseagain1.github.io/otherline/update/en/models.html)

1. Send the **original launcher PNG** in a new AI chat that can read QR codes and access the web. If no lobby appears, say “Start”.
2. Send `/001` on its own to load the latest OTHERLINE automatically. Keep both zeros. If loading fails, stay in the lobby and retry `/001` when the chat can get online.
3. When your future self texts, reply in your own words. Use `/lobby` to pause and `/return` to resume.

The web lobby plays a skippable intro on first visit when supported. The text lobby opens directly from the PNG in chat. Use `/text` for the menu or `/models` for tips.

**Anonymous counts** cover web lobby visits, download clicks and manual update checks. DNT or GPC turns off these web counts. Opening the text lobby in chat stays offline. When you send `/001`, the AI requests public game rules in your language. That request can be counted. If the rules are unavailable or incomplete, the launcher retries on GitHub. Request counts cannot identify individual players or confirm successful starts. They contain no chats, saves, IP addresses or player IDs.

To update an older launcher in the same chat, send `/arcade-check` and then `/arcade-upgrade`. For a new chat use the latest launcher above. Inside OTHERLINE, use `/check` and then `/upgrade` to update the game separately.

**Got a story card?** Send the original image to your AI. Use the current launcher with older cards. The letter opens automatically. Use `/1` to read it, even offline. A station name means the full game loaded. Use `/4` to watch a short film if the full game and tools to create, verify and deliver an MP4 are available. Use `/5` to have the launcher run `/001` and start your own story online. If loading fails, the letter stays available for a retry.

### Why do my other selves change?

Ask “Should I try again?” One version of you might work out the cost. Another might ask “Who’s going with you this time?” You share a past. Once your paths diverge, each self’s choices and experiences can gradually change their judgment and the way they speak. Other contacts won’t automatically know what you tell contact 2.

Try `/recap 2` to see what shaped contact 2’s decisions. Replace 2 with any contact number. Upgrading the game won’t invent a backstory or enable notifications.

### Who can reach you after a call?

At your first `/hangup`, choose how your other selves can reach you. **The default is in-game only. Skipping this choice grants no permission.** Both `/hangup` and `/lobby` preserve existing bookings.

| What you want | Send in OTHERLINE |
| --- | --- |
| Check connections and bookings | `/calls` |
| Allow a surprise | Use `/connect` or `/once` to allow at most one unexpected notification over the next seven days, only if a contact has a reason to reach out. It never renews automatically |
| Book a call | Use `/book` to confirm the date, time and time zone for one agreed call |
| Answer | Reply directly to a clear incoming message in the original chat, or send `/answer`. No repeat prompts if you miss it |
| Keep messages in-game | `/local` turns off external reminders for this game |
| Disconnect one contact | `/disconnect 2` for contact 2. Use `/reconnect 2` to restore contact |
| Stop all outreach | `/disconnect` or say “Don’t contact me again.” Progress stays intact. Use `/reconnect` to restore contact. Notifications need fresh permission |
| Leave the game and pause outreach | `/exit` |

**External notices require scheduling in ChatGPT text chat.** Only one task can be active per game. Look for platform confirmation. Calls arrive as messages and can be delayed. If a new chat opens, return to the original game or send your latest private save PNG first. Loading a save never schedules a task.

**To stop contact**, you can also send `/disconnect` while paused in the lobby. Disconnecting, exiting or switching to in-game only attempts to cancel the matching tasks. If cancellation is unconfirmed, check Scheduled in ChatGPT and cancel the matching OTHERLINE task there. The website cannot manage your account.

### Resume in a new chat

Use `/save` in OTHERLINE. Send **just the original private PNG** in a new chat to pick up where you left off. Older private images still work this way. No startup step is needed.

- **Starting with v22.0**, the PNG holds only your progress and a reader. It loads the matching version online. If loading fails, keep your save and add the current launcher PNG in the same chat to retry. If that chat cannot get online, send the save again in a chat that can.
- **JSON backup**　Use `/export` to keep a copy of your progress. Send the complete JSON and launcher PNG in one message. Your save opens before the lobby.
- **Older version unavailable?** Keep the original and [upgrade the save on your device](https://riseagain1.github.io/otherline/update/en/#pick). Loading a save never starts a fresh game or creates a scheduled task.

**Saves are unencrypted. Keep them private.** For friends, preview with `/share` before [making a card](https://riseagain1.github.io/otherline/update/en/#share).

[OTHERLINE](https://riseagain1.github.io/otherline/) · [存档与更新 / Saves](https://riseagain1.github.io/otherline/update/) · [版本记录 / Releases](CHANGELOG.md)
