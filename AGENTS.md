# Workbench 协作指南

## 项目范围

Workbench 用于制作不同场景的工作台，教师工作台是第一个示例。新增场景时，按该场景的术语、数据和操作流程设计。使用、构建和打包说明见 `README.md`。

## 教师工作台

- 网页界面和业务逻辑在 `src/main.js`，样式在 `src/style.css`。macOS 宿主在 `src/main.swift`，Windows 宿主和启动器分别在 `windows/app/` 和 `windows/launcher/`。
- 修改网页源码后，执行 `node build.mjs` 更新根目录的 `教师工作台.html`，再执行 `cp 教师工作台.html windows/app/desk.html` 同步 Windows 版所用的页面。
- 修改数据结构或持久化逻辑时，检查已有本地数据能否继续读取，以及旧备份能否导入。

## 验证

- 使用 `npm ci` 安装依赖。有 Google Chrome 时，执行 `node test.mjs` 验证网页主要操作。
- 修改桌面宿主或打包流程时，按 README 准备对应依赖，执行 `bash build.sh` 或 `bash windows/build.sh`。Electron 持久化测试可用 `node windows/test.mjs`，需要项目缓存中的 macOS Electron。
- 试用和验证使用虚构数据。提交前检查差异，排除真实业务数据、依赖缓存和生成的安装包。

## 定制流程

需要引导用户制作新工作台时，可参考 `.agents/skills/workbench-maker/SKILL.md` 或 `.agents/skills/workbench-diy/SKILL.md` 中的现有流程。
