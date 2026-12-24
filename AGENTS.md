# Workbench 协作指南

## 项目范围

Workbench 用于制作不同场景的工作台，教师工作台是第一个示例。各场景在 `examples/` 下用独立目录组织，按各自的术语、数据和操作流程设计。使用、构建和打包说明见 `README.md`。

新增场景时，先将 `examples/template/` 复制到 `examples/<场景名>/`，在副本中修改 `index.html`，用浏览器直接打开副本验证。

## 教师工作台

- 教师工作台位于 `examples/teacher-desk/`。该目录下的 `src/main.js` 和 `src/style.css` 分别是网页逻辑和样式，`src/main.swift` 是 macOS 宿主，`windows/app/` 和 `windows/launcher/` 分别是 Windows 宿主和启动器。
- 修改网页源码后，从仓库根目录执行 `node examples/teacher-desk/build.mjs`，同步更新示例目录中的 `教师工作台.html` 和 `windows/app/desk.html`。
- 修改数据结构或持久化逻辑时，检查已有本地数据能否继续读取，以及旧备份能否导入。

## 验证

- 在仓库根目录使用 `npm ci` 安装依赖。有 Google Chrome 时，执行 `node examples/teacher-desk/test.mjs` 验证网页主要操作。
- 修改桌面宿主或打包流程时，按 README 准备对应依赖，再运行示例目录下的 `build.sh` 或 `windows/build.sh`。Electron 持久化测试可用 `node examples/teacher-desk/windows/test.mjs`，需要将 macOS Electron 放在示例目录的 `windows/cache/mac/` 下，已有的根目录缓存也可继续使用。
- 保留根目录的构建和测试入口，教师场景的实现放在示例目录。
- 试用和验证使用虚构数据。提交前检查差异，排除真实业务数据、依赖缓存和生成的安装包。

## 定制流程

需要引导用户制作新工作台时，可参考 `.agents/skills/workbench-maker/SKILL.md` 或 `.agents/skills/workbench-diy/SKILL.md` 中的现有流程。
