
# COC6 调查员骰盅

在 TauriTavern 或 SillyTavern 顶部选择「扩展 → 安装扩展」，粘贴下方仓库链接，分支留空。安装后刷新，点聊天输入框上方的「跑团」。已安装的扩展可以在扩展管理里更新。

https://github.com/1842a-droid/tavern-coc6-toolkit

## 投骰

自由投骰、属性检定、技能检定可设为一次投 1–20 次。批量结果按次分开，可复制或填入聊天框。骰盅还支持六版阻力表、技能对抗、战斗轮、理智检定、AI 楼层导入和 MVU 角色同步。

## 主题

「设置 → 版式主题」提供绯玉园、水墨、红白游戏机、旧报馆、深海声呐、奶油邮局手账、晴日信箱、像素街机、花海、银河、森林标本、雨夜霓虹、塔罗牌、动森 · 岛屿日常、玉桂狗 · 云朵咖啡、自嘲熊 · 涂鸦信纸、布丁狗 · 焦糖布丁。经典主题也有各自的卡片和标签样式。

![新增平面主题预览](assets/themes-preview.jpg)

布丁狗贴纸用 ImageGen 生成，提示词是透明背景、暖黄色垂耳、棕色贝雷帽和极简平面头像。[贴纸文件](assets/pudding.png)

## 兼容信息

- 默认读取当前聊天楼层的 `stat_data.角色`。角色卡的 MVU 校验结构需允许对应角色名。
- 脚本库版可下载 [骰盅 JSON](https://raw.githubusercontent.com/1842a-droid/tavern-coc6-toolkit/main/install/coc6-dice.json)。从脚本库迁移到扩展时可以停用同名脚本，角色使用同一套本机存储键。
- [手机兼容工具脚本](https://raw.githubusercontent.com/1842a-droid/tavern-coc6-toolkit/main/install/mobile-compat.json)可单独导入脚本库。它提供世界书自定义排序，以及酒馆原生主题切换和导入。
