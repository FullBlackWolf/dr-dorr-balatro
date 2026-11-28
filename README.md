# dr.Dorr的体验增强包

“dr.Dorr的小丑牌整合”的社区发布页，面向 Windows x64 与已有的 Balatro 游戏本体。

页面包含先知预览、手动小丑槽位、卡牌预约、JezzLatro 卡面、隐士解限和标签管理导入的详细介绍、配图、快捷键及安装恢复说明。

## 下载与安装

下载 `downloads/dr-Dorr-Balatro-Modpack-Setup-2026.11.28.exe`，保存并退出游戏，选择包含 `Balatro.exe` 的目录，执行安装。再次运行可卸载并恢复原文件。

完整安装说明：[INSTALL.txt](downloads/INSTALL.txt)。作者与来源：[CREDITS.txt](downloads/CREDITS.txt)。安装器源码：[Installer.cs](downloads/Installer.cs)。发布文件校验：[SHA256SUMS.txt](downloads/SHA256SUMS.txt)。

Tag Manager 的原作者禁止镜像分发，公开 EXE/ZIP 均不包含其文件。可从 [作者页面](https://www.nexusmods.com/balatro/mods/569) 下载解压，在安装器中本地导入。

## 已执行的检查

- 在独立测试目录中验证资源校验、安装、备份、重复安装拦截、卸载恢复、失败回滚、配置修改副本及不相关文件保留。
- 公开版与本机完整构建分别完成安装器核心集成检查。
- 全部 86 个 Lua 文件在本机 LuaJIT 中完成语法检查，不等同于执行完整游戏。
- 验证公开 ZIP 不含 TagManager、游戏本体、个人存档和运行日志。
- 桌面与手机页面排版、卡面花色切换、内容标签切换及站内文件链接检查。

按本机 Balatro 1.0.1o-FULL / Lovely 0.10.0 / Steamodded BETA-1224a 整理。其他版本、全牌池与全部第三方 Mod 组合未逐一实测。

## 作者与许可

整合及安装器由 dr.Dorr 制作；各第三方 Mod、美术及游戏版权归原作者。Steamodded、Lovely、ForesightHUD 等许可随包保留。本仓库不为未声明许可的资源另授许可。非官方社区项目，与 LocalThunk / Playstack 无官方关联。

页面配图来自实际游戏截图、JezzLatro 原始卡面和自行绘制且标注的功能示意。
