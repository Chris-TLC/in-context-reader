# In Context Reader · 托福语境读本

一款可以离线阅读和查词的桌面软件。85 篇原创英文短文收录 4,250 个词头，从家庭厨房、法庭和球场写到湿地与天文台。查到一个词，点例句就能回到它所在的段落。读本跟随系统切换深浅色，电脑端可收起左侧目录。

## 下载安装

| 平台 | 安装包 | 安装方法 |
| --- | --- | --- |
| Mac（Apple 芯片和 Intel） | [下载 Mac 版](https://github.com/Chris-TLC/in-context-reader/releases/latest/download/In-Context-Reader-macOS.dmg) | 打开 DMG，将 **In Context Reader** 拖入「应用程序」，然后双击打开。 |
| Windows（64 位 Intel、AMD 和 ARM） | [下载 Windows 版](https://github.com/Chris-TLC/in-context-reader/releases/latest/download/In-Context-Reader-Windows.exe) | 双击安装程序。安装程序会选择对应架构，并为当前用户创建快捷方式。 |

完整阅读内容随安装包提供。本版本未使用 Apple Developer ID 或 Windows 发布者证书签名，首次打开时系统可能提示无法验证发布者。各版本的安装包与 SHA-256 校验值见[发布页](https://github.com/Chris-TLC/in-context-reader/releases)。

## 从源码运行

安装 Node.js 24 后，在项目目录运行以下命令。

```sh
npm ci
npm test
npm start
```

软件使用 Electron。窗口入口位于 `app/main.cjs`，界面和内置文章位于 `app/reader/`。在 Mac 上运行 `npm run dist:mac` 可生成通用 DMG，在 Windows 上运行 `npm run dist:win` 可生成整合 x64 与 ARM64 的安装程序。生成的安装包位于 `dist/`。推送版本标签（如 `v1.0.0`）会触发两端构建，安装验证通过后自动发布到 GitHub Releases。

词头和书内页码参照俞敏洪《托福词汇词根＋联想记忆法 乱序版》的单词索引，便于持书读者对照。文章及例句为本项目原创学习材料。项目代码和原创内容采用 [MIT 许可证](LICENSE)。
