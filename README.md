# MUYAN ARCADE

**Your AI is the console.**　·　Muyan Labs

[进入游戏大厅](https://riseagain1.github.io/MUYAN-ARCADE/)　·　[English lobby](https://riseagain1.github.io/MUYAN-ARCADE/?lang=en)　·　[版本记录 / Release notes](CHANGELOG.md)

[![001 · 异时来电 OTHERLINE](assets/otherline.svg)](https://riseagain1.github.io/MUYAN-ARCADE/)

## 001　异时来电 OTHERLINE

明年的你发来一条消息。你会回什么？

1. 在新对话中，把[中文卡带原图](https://riseagain1.github.io/MUYAN-ARCADE/assets/pass-zh.png?v=0.2.0)和「开机」一起发给 AI。也可以直接发[大厅全文](https://riseagain1.github.io/MUYAN-ARCADE/launcher/zh.txt)。
2. 支持内嵌自动播放的 AI 可以先画一段 9 秒的静音开机动画，再显示大厅。其他环境直接显示文字菜单。画面卡住就发 `/文字`。如果 AI 只描述图片，改发大厅全文。
3. 看到 **001 异时来电** 后，在聊天框单独发 `/1`。看到游戏版本和「明年的我」后，直接聊天。

读图、播放和联网是三种独立能力。不同 AI 生成的开机画面会有差异。若它拿不到完整游戏，去[网页大厅](https://riseagain1.github.io/MUYAN-ARCADE/)选择游戏，把核对过的完整文件发回原对话即可。网页可跳过动画，开启「减少动态效果」后直接显示文字大厅。

| 操作 | 中文 | English |
| --- | --- | --- |
| 恢复文字大厅 | `/文字` | `/text` |
| 大厅选游戏 | `/1` | `/1` |
| 暂停并回大厅 | `/大厅` | `/lobby` |
| 在同一对话继续 | `/继续游戏` | `/return` |
| 检查大厅版本 | `/检查大厅更新` | `/arcade-check` |
| 确认升级大厅 | `/升级大厅` | `/arcade-upgrade` |
| 查看游戏内联系人 | `/联系人` | `/contacts` |
| 保存私人进度 | `/存档` 或 `/导出` | `/save` or `/export` |
| 检查并确认游戏更新 | `/检查更新` 然后 `/确认升级` | `/check` then `/upgrade` |

**跨对话续玩**　把私人存档发到新对话即可。存档未加密，请勿公开。公开故事用 `/分享`，发送前检查内容。网页大厅不读取你的聊天、记忆或存档。游戏使用的上下文取决于你选择的 AI 和设置。

## Play in English

You just got a text from yourself a year from now. What will you say?

Send the [English cartridge](https://riseagain1.github.io/MUYAN-ARCADE/assets/pass-en.png?v=0.2.0) with “Start” in a new chat. An AI with inline autoplay can draw a nine-second silent intro. Other clients should open the text lobby immediately. Send `/text` if the preview stalls. If the QR cannot be read, send the [lobby text file](https://riseagain1.github.io/MUYAN-ARCADE/launcher/en.txt).

In either lobby send `/1` in chat. If the AI cannot fetch the game, select it in the [web lobby](https://riseagain1.github.io/MUYAN-ARCADE/?lang=en) and attach the full download to the same chat.

The pass includes the lobby and entry 001. Game rules load only after selection. The AI needs access to the complete rules, either online or by attachment. Resume in a new chat with the original private save. Saves are unencrypted. Check the preview before using `/share` to share a story.

[Game repository](https://github.com/riseagain1/otherline) · [Save manager](https://riseagain1.github.io/otherline/update/en/) · [发布与测试 / Release and testing](MAINTAINERS.md)
