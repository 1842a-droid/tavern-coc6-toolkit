# 调查员骰盅与 TauriTavern 手机工具

## 通过酒馆的「安装扩展」安装

1. 在 TauriTavern 或 SillyTavern 顶部打开 **扩展 → 安装扩展**。
2. 粘贴仓库地址 `https://github.com/1842a-droid/tavern-coc6-toolkit`，分支可留空。
3. 安装完成后刷新酒馆。在魔棒菜单中打开「显隐跑团面板」或「手机兼容工具」。后续在扩展管理内更新。

从旧版脚本库迁移时，可以停用原来的同名骰盅和兼容工具。已有角色使用同一套本机存储键。

## 脚本库安装包

- [两个脚本一起下载](https://raw.githubusercontent.com/1842a-droid/tavern-coc6-toolkit/main/install/toolkit.json)
- [只下载调查员骰盅](https://raw.githubusercontent.com/1842a-droid/tavern-coc6-toolkit/main/install/coc6-dice.json)
- [只下载手机兼容工具](https://raw.githubusercontent.com/1842a-droid/tavern-coc6-toolkit/main/install/mobile-compat.json)

打开酒馆助手的「脚本库 → 全局脚本库 → 导入」，选择下载的 JSON 并启用。迁移时先停用已装的同名旧脚本。联机安装包在刷新时查询 GitHub main 分支的最新提交，再按提交下载脚本，以避开分支直链的旧缓存。网络无法直达 GitHub 时会尝试 jsDelivr 镜像。角色与窗口位置保存在各自的酒馆环境中。

## 调查员骰盅

在脚本按钮区点击「显隐跑团面板」。支持自由投骰、六版阻力表、技能对抗、战斗轮、理智检定、AI 楼层导入和 MVU 角色同步。

在「设置 → 版式主题」切换绯玉园、水墨、红白游戏机、旧报馆、深海声呐或黄铜机巧。每版都有独立的标题栏、控件和布局样式。

绯玉园的园林插图使用内置 ImageGen 生成。提示词是粉白、淡玉青和朱砂配色的原创横向纸雕园林，含八角亭、镂空窗格、淡桃色月亮与松枝，左侧保留文字空间，画面没有文字或人物。压缩后的素材在 [assets/garden.jpg](assets/garden.jpg)。

MVU 接入读取当前聊天楼层的 `stat_data.角色`。角色卡的 MVU 校验结构需允许对应的角色名。允许动态角色的方式是在角色对象上使用适合该卡的 Zod `.catchall(...)`。骰盅会读取角色的 `SAN`、`Luck`、`属性` 与 `技能`。

![六款版式主题预览](assets/themes-preview.jpg)

## 手机兼容工具

点击脚本按钮「手机兼容工具」。

- **世界书**按钮会等编辑面板的原生排序控件出现，再切到「自定义」，并支持打开时自动切换。
- **主题**直接使用酒馆的原生主题选择和导入流程。手机上可以直接点文件选择框，也可以粘贴 JSON。支持单个原生主题、主题数组和美化管理备份中的 `themes` 数组。同名主题保留原件。美化管理的分类和封面继续由美化管理器处理。
- 用模拟移动 WebView 验证了晚加载的世界书控件、主题切换、文件导入与重名处理。不同手机系统的文件选择器表现可能有差异。
