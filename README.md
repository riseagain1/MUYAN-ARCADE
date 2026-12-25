# MUYAN ARCADE

**Your AI is the console.**　·　Muyan Labs

[进入游戏大厅](https://riseagain1.github.io/MUYAN-ARCADE/)　·　[English lobby](https://riseagain1.github.io/MUYAN-ARCADE/?lang=en)　·　[版本记录 / Release notes](CHANGELOG.md)

[![001 · 异时来电 OTHERLINE](assets/otherline.svg)](https://riseagain1.github.io/MUYAN-ARCADE/)

## 001　异时来电 OTHERLINE

明年的你发来一条消息。你会回什么？

1. 在新对话里发[中文卡带原图](https://riseagain1.github.io/MUYAN-ARCADE/assets/pass-zh.png?v=0.2.2)，同时附上「开机」。若只发了图，AI 开始介绍海报，补发「开机」。也可以发[大厅全文](https://riseagain1.github.io/MUYAN-ARCADE/launcher/zh.txt)。
2. 普通聊天直接显示文字大厅。卡面也印了两行菜单，读不了码时仍可照着显示。没看到菜单就发 `/文字`，仍无效可补发大厅全文。
3. 看到 **001 异时来电** 后，在聊天框单独发 `/1`。看到游戏版本和「明年的我」后，直接聊天。

只有能直接运行[官方播放器](https://riseagain1.github.io/MUYAN-ARCADE/inline/)的已验证宿主才启用聊天内动画。播放器收到真实首帧后显示 9 秒静音原片，播放结束或失败时显示大厅。卡带不要求 AI 画动画、输出程序或跳转。

读图、播放和联网是三种独立能力。若它拿不到完整游戏，去[网页大厅](https://riseagain1.github.io/MUYAN-ARCADE/)选择游戏，把核对过的完整文件发回原对话即可。网页可跳过动画，开启「减少动态效果」后直接显示文字大厅。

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

Send the [English cartridge](https://riseagain1.github.io/MUYAN-ARCADE/assets/pass-en.png?v=0.2.2) with “Start” in a new chat. If your AI describes the card, reply “Start”. Ordinary chat goes straight to the text lobby. The printed menu works as a fallback if the QR is unreadable. Send `/text` to recover the menu or attach the [lobby text file](https://riseagain1.github.io/MUYAN-ARCADE/launcher/en.txt).

Only a verified host that can run the [official inline player](https://riseagain1.github.io/MUYAN-ARCADE/inline/?lang=en) directly should show the silent nine-second film. It waits for a real video frame and restores the lobby on failure or completion. No AI-generated substitutes.

In either lobby send `/1` in chat. If the AI cannot fetch the game, select it in the [web lobby](https://riseagain1.github.io/MUYAN-ARCADE/?lang=en) and attach the full download to the same chat.

The pass includes the lobby and entry 001. Game rules load only after selection. The AI needs access to the complete rules, either online or by attachment. Resume in a new chat with the original private save. Saves are unencrypted. Check the preview before using `/share` to share a story.

[Game repository](https://github.com/riseagain1/otherline) · [Save manager](https://riseagain1.github.io/otherline/update/en/) · [发布与测试 / Release and testing](MAINTAINERS.md)
