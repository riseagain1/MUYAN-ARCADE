# MUYAN Arcade

**Your AI is the console.**　·　[Muyan Labs](https://muyanlabs.com/products/arcade/)　·　[English](#english)

把启动卡发给 AI，在同一段对话里接起《异时来电》。

[**获取中文启动卡**](https://riseagain1.github.io/MUYAN-ARCADE/#pass)　·　[下载 PNG 原图](https://riseagain1.github.io/MUYAN-ARCADE/assets/pass-zh.png?v=0.4.9)　·　[开机动画](https://riseagain1.github.io/MUYAN-ARCADE/inline/)

## 新对话里直接打开

[添加 MUYAN Arcade](https://muyanlabs.com/play/arcade/) · [香港繁體](https://muyanlabs.com/hk/play/arcade/)。第一次打开 Arcade 即可用底部的 `/添加Arcade`（香港繁體 `/加入Arcade`）。`/配置` 和原有中文指令仍然可用。只添加 Arcade，不会同时添加 MUYAN。让支持跨对话偏好的 AI 保存入口，或把设置页的短句放进自定义指令。新开联网对话，说「打开 Arcade」只会看到菜单。说「我想玩异时来电」可直接选中游戏。若 AI 没有记住，照下面三步用卡开机。

选 **1 快捷启动** 仅在点名时打开，选 **2 快捷启动＋智能推荐** 则在你主动找游戏时也可推荐一款，等你选择才加载。先选再确认保存，也可以取消。不会在游戏、来信或读档时插入添加提示。说「关闭 Arcade 推荐」保留入口，或说「移除 Arcade」。请核对 AI 的保存或删除结果。手动添加的短句也可自行替换或删除。续玩仍要保留私人存档。

智能推荐会先查小目录，等你明确选中游戏后才按需读取完整入口。已有完整入口时会复用。旧设置仍可用。要采用分步读取的方式，请更新之前保存的智能推荐设置。

## 三步开机

1. 保存启动卡 **PNG 原图**。请勿截图或压缩。
2. 新开一个能联网、读二维码的 [AI 对话](https://riseagain1.github.io/otherline/update/models.html)，单独发这张图。如果 AI 只描述了图片，请它用工具读取 PNG 的 `MA_LOBBY` 字段或解码二维码。
3. 看到大厅后，单独发 `/001` 加载《异时来电》。载入不完整时请联网重试。

**网页对话读到旧版怎么办？** 在线大厅 0.4.9 会依次尝试三个固定来源，读完整份 27.2 后才开新局。如果都读不到，请把大厅给出的备用链接单独发回同一对话重试。旧 PNG 的内容不会改变，可以在大厅检查并确认升级。

**收到《异时来电》的短片？** 把最后四秒的启动卡截清楚，单独发给能联网读码的 AI。看到大厅后再发 `/001`。视频用的是短网址码，读不出时可换上面的启动卡原图。片尾只开新局，若要问片中人物，请朋友另发互动卡原图。

## 游戏目录

| 开始 | 游戏 | 故事 |
| --- | --- | --- |
| `/001` | [异时来电 OTHERLINE](https://riseagain1.github.io/otherline/) | 明年的你发来一条消息。你会回什么？ |

## Arcade 指令

| 想做什么 | 在对话里发送 |
| --- | --- |
| 重显菜单、查看配置建议 | `/文字`、`/配置` |
| 暂停、返回原处 | `/Arcade`、`/继续游戏` |
| 检查当前应用、确认升级 | `/检查更新`、`/确认升级` |

**同一段对话玩了很久？** 大厅在首次选择游戏时尝试静默查新。此后距上次检查满 72 小时，再操作大厅时才会重查。时间不可靠时改按 50 条玩家消息估算。联网和记忆能力会影响结果，离开对话后不会后台推送。

在大厅检查 Arcade，在游戏里检查《异时来电》。核对应用名和版本后，单独发 `/确认升级`。用 `/大厅` 暂停游戏后，请重新检查。指定大厅仍可用 `/检查Arcade更新`、`/升级Arcade`。

看到版本提示可以回「现在更新 Arcade」「稍后」或「跳过本版」。稍后等 3 天，忽略则 7 天后最多再提醒一次。说「关闭 Arcade 更新提醒」即可停用自动检查，也可以说「恢复 Arcade 更新提醒」。手动检查始终可用。只有明确确认、再次核验通过才会更新 Arcade，游戏进度保留。旧对话如不认识新命令，请用原有的 `/检查大厅更新` 和 `/升级大厅`。

**保留哪张卡？** [Muyan Labs 的 Arcade 08](https://muyanlabs.com/products/arcade/) 每次在新对话联网读取当前大厅。这里下载的 PNG 自带离线菜单，更新只在当前对话生效，原图不会改变。开新对话时可重新保存这里的 PNG。

在游戏里收到来电邀请，直接回复即可。暂停不会取消已约好的提醒。[来电与取消方式](https://riseagain1.github.io/otherline/update/#calls) · [版本记录](CHANGELOG.md)

**续玩与读信**　新旧私人存档 PNG 原图都可单独发送。完整 JSON 和启动卡原图放在同一条消息里。私档未加密，请勿转发。分享卡单发即可读信，旧卡可配合当前启动卡使用。[存档工具](https://riseagain1.github.io/otherline/update/#pick) · [读信帮助](https://riseagain1.github.io/otherline/update/#receive)

**匿名统计**　网页统计访问、下载点击和手动查新，尊重 DNT 与 GPC。官网可分别汇总快捷入口、小目录和选中后的入口读取次数。拒绝统计时可改读 GitHub 备用入口。读取次数无法确认游戏是否成功启动。文字大厅离线开机，选游戏时可统计规则请求次数。支持此功能并已获匿名统计授权的 AI 还可报告添加入口展示、模式选择、保存结果、快捷唤起、推荐展示与选择、实际启动、开关及移除。统计不影响运行。这些次数不等于玩家人数。统计不保存对话、存档、IP 或玩家标识。

---

## English

Send the launcher PNG to your AI and play OTHERLINE in the same chat.

[**Get the English launcher**](https://riseagain1.github.io/MUYAN-ARCADE/?lang=en#pass) · [Download PNG](https://riseagain1.github.io/MUYAN-ARCADE/assets/pass-en.png?v=0.4.9) · [Watch the intro](https://riseagain1.github.io/MUYAN-ARCADE/inline/?lang=en) · [Muyan Labs](https://muyanlabs.com/en/products/arcade/)

### Open Arcade in a new chat

[Add MUYAN Arcade](https://muyanlabs.com/en/play/arcade/) or send `/addarcade` at the bottom of the first lobby. `/models` and “Add Arcade” still work. This adds only Arcade. Ask a compatible AI to save the shortcut across chats or put the setup sentence in custom instructions. In a new online chat, “Open MUYAN Arcade” shows just the menu. “Play OTHERLINE” selects the game directly. If your AI forgets the shortcut, use the pass below.

Pick **1 Quick launch** to open by name or **2 Quick launch + smart suggestions** to also get a suggestion when you ask for a game. Confirm to save your choice or cancel. You still choose before a game loads. There are no shortcut prompts during games, letters or save recovery. Say “Turn off Arcade recommendations” to keep just the shortcut, or “Remove Arcade”. Check for confirmation from your AI. You can also edit or delete a sentence you added manually. Keep a private save for your progress.

Smart suggestions look up a small catalog first. After you choose a game, Arcade loads the full entry only if it needs it. Existing shortcuts still work. Replace an older smart preference to use this two-step flow.

### Start in three steps

1. Save the **original launcher PNG**. Screenshots and compression can break the QR code.
2. Send just the image in a new [AI chat](https://riseagain1.github.io/otherline/update/en/models.html) with QR recognition and web access. If your AI only describes the image, ask it to use a tool to read the PNG’s `MA_LOBBY` field or decode the QR.
3. When the lobby appears, send `/001` by itself to load OTHERLINE. Retry online if the game fails to load.

**Seeing an old edition in web chat?** Online lobby 0.4.9 tries three fixed sources in order and starts a new game only with a complete copy of 27.2. If all fail, send the fallback link from the lobby in the same chat to retry. Existing PNGs keep their original rules. You can check for an update and confirm it in the lobby.

**Got an OTHERLINE film?** Send a clear screenshot of the final four seconds to a QR-capable AI with web access. Type `/001` once the lobby appears. The video uses a short QR link. If the code is unclear, use the original launcher PNG above. To ask a character a question, ask for the separate playable card.

### Games

| Play | Game | Story |
| --- | --- | --- |
| `/001` | [OTHERLINE](https://riseagain1.github.io/otherline/?lang=en) | You just got a text from yourself a year from now. What will you say? |

### Arcade commands

| Action | Send in chat |
| --- | --- |
| Show menu · Check compatibility | `/text` · `/models` |
| Pause · Resume | `/Arcade` · `/return` |
| Check the current app · Confirm | `/check-update` · `/confirm-upgrade` |

**Playing in one chat for a long time?** The lobby tries a quiet check when you first select a game. It can check again on lobby input 72 hours after the last attempt. If time is unreliable, it uses 50 player messages instead. Checks depend on the AI’s web access and memory. Leaving the chat never triggers a background notification.

Check Arcade in the lobby and OTHERLINE during play. Verify the name and version, then send `/confirm-upgrade` on its own. Check again after switching, including when you pause with `/lobby`. Older cards still accept `/arcade-check` and `/arcade-upgrade` for the lobby, and `/check` and `/upgrade` in game.

When an offer appears, reply “Update lobby now”, “Later” or “Skip this version”. Later waits 3 days. An ignored offer can return once after 7 days. Say “Turn off lobby update reminders” to stop automatic checks or “Resume lobby update reminders” to enable them again. Manual checks remain available, including in older chats. The lobby updates only after explicit confirmation and successful verification. Play resumes with your progress intact.

**Which pass should I keep?** [Arcade 08 from Muyan Labs](https://muyanlabs.com/en/products/arcade/) reads the current online lobby in each new chat. The PNG here includes an offline menu. Updating this chat leaves the saved image unchanged. Download a fresh PNG here for the latest offline menu.

Reply to call invitations in your own words. Pausing keeps scheduled reminders active. [Calls and cancellations](https://riseagain1.github.io/otherline/update/en/#calls) · [Release notes](CHANGELOG.md)

**Saves and letters** Send the original private save PNG alone, including older saves. For backups, send the complete JSON and launcher PNG in one message. Saves are unencrypted. Keep them private. Send a story card alone to read it, or pair an older card with the current launcher. [Save tools](https://riseagain1.github.io/otherline/update/en/#pick) · [Letter help](https://riseagain1.github.io/otherline/update/en/#receive)

**Anonymous counts** Web visits, download clicks and manual update checks respect DNT and GPC. The site can count separate reads of the shortcut, the catalog and the entry after selection. The shortcut uses a GitHub fallback on opt-out. A read alone cannot confirm a successful launch. The text lobby opens offline. Selecting a game may register a request for its rules. With permission, compatible hosts may also report shortcut offers, choices, save results, launches, suggestions, selections, confirmed starts and settings changes. Play works without reports. These counts cannot tell us how many people played. Analytics store no chats, saves, IP addresses or player IDs.

## Arcade v1.0.0 · Build 0.4.9

大厅显示短版本。检查更新仍按构建号逐段比较，旧卡和存档继续有效。香港繁體沿用 /檢查更新 及 /確認升級。The lobby shows a shorter release label. Saved games, original passes and pinned URLs keep their build identity.
