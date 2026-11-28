# dr.Dorr的体验增强包

“dr.Dorr的小丑牌整合”的社区发布页，面向 Windows x64 与已有的 Balatro 游戏本体。

主打「冰与火之兽」的 [52 张维特塔罗风格 Furry 卡面](cards.html)和四家族编年史。页面也包含先知预览、手动小丑槽位、卡牌预约、隐士解限和标签管理导入说明。

## 下载与安装

下载 `downloads/dr-Dorr-Balatro-Modpack-Setup-2026.11.28.exe`，保存并退出游戏，选择包含 `Balatro.exe` 的目录，执行安装。再次运行可卸载并恢复原文件。

已装好 Lovely、Steamodded 和 JezzLatro 的玩家可下载[独立卡面包](downloads/BeastsIceFire-0.1.1.zip)。Joker 使用默认卡面。

完整安装说明：[INSTALL.txt](downloads/INSTALL.txt)。作者与来源：[CREDITS.txt](downloads/CREDITS.txt)。安装器源码：[Installer.cs](downloads/Installer.cs)。发布文件校验：[SHA256SUMS.txt](downloads/SHA256SUMS.txt)。

Tag Manager 的原作者禁止镜像分发，公开 EXE/ZIP 均不包含其文件。可从 [作者页面](https://www.nexusmods.com/balatro/mods/569) 下载解压，在安装器中本地导入。

## 已执行的检查

- 在独立测试目录中验证资源校验、安装、备份、重复安装拦截、卸载恢复、失败回滚、配置修改副本及不相关文件保留。
- 公开版与本机完整构建分别完成安装器核心集成检查。
- 全部 87 个 Lua 文件在本机 LuaJIT 中完成语法检查。
- 验证公开 ZIP 不含 TagManager、游戏本体、个人存档和运行日志。
- 检查 52 张牌对应图集和下载文件的链接与校验。

按本机 Balatro 1.0.1o-FULL / Lovely 0.10.0 / Steamodded BETA-1224a 整理。其他版本、全牌池与全部第三方 Mod 组合未逐一实测。

## 作者与许可

整合及安装器由 dr.Dorr 制作；各第三方 Mod、美术及游戏版权归原作者。Steamodded、Lovely、ForesightHUD 等许可随包保留。本仓库不为未声明许可的资源另授许可。非官方社区项目，与 LocalThunk / Playstack 无官方关联。

页面配图来自实际游戏截图、JezzLatro 原始卡面和自行绘制且标注的功能示意。

先知预览的六张功能演示图来自 [ForesightHUD 原作者仓库](https://github.com/Smaran/ForesightHUD/tree/main/screenshots)，代表上游版本，页面已注明与本地中文修订版的区别；来源清单在 [media-sources.json](assets/media-sources.json)。图片可点击放大。

“联系多尔博士”按钮展示邮箱 `drchenjunpeng@hotmail.com`，支持复制地址和打开邮件客户端。

页首“爱你多尔博士”使用此页面独立的云端累计计数，可重复点击，刷新后仍保留；请求重试按同一随机编号去重。服务只保存随机点击编号与时间，不保存访客账号或 IP。

页尾多尔博士是黑色金毛犬造型，使用 image_gen 制作四帧透明图集，CSS 播放挥爪、眨眼、脸红和 QAQ 表情；支持暂停和系统减少动态效果设置。页尾对白按发布者指定文案保留。
