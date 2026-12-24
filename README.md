# Workbench

Workbench 是一个用来制作不同场景工作台的项目。你可以按实际流程选择要管理的信息和常用操作，再定制页面和功能。

**教师工作台**是第一个示例，支持排课、学生档案、课时扣减、续费记录和数据备份。首次打开会显示示例数据，可以先试用流程，再切换到正式数据。

## 运行教师工作台

克隆仓库或下载源码后，用浏览器打开根目录的 `教师工作台.html`。网页可以离线运行，无需安装依赖或启动服务器。网页数据保存在当前浏览器中，可在「数据备份」里导出和导入。

### 从源码重新生成网页

安装 Node.js 20 或以上版本，在仓库根目录执行以下命令，然后用浏览器打开重新生成的 `教师工作台.html`。

```sh
npm ci
node build.mjs
```

本机装有 Google Chrome 时，可运行 `node test.mjs` 验证主要操作。

### 构建桌面版

- **macOS** 安装 Xcode 命令行工具并执行过 `npm ci` 后，运行 `bash build.sh`，再打开根目录生成的 `教师工作台.app`。
- **Windows x64** 在具备 Bash、Python 3、Go 1.26.2 或以上版本的构建环境中，先执行 `npm ci`，再将 Electron 45.8.2 的 Windows x64 ZIP 和适用于构建主机的 `go-winres` 可执行文件分别放到 `windows/cache/electron-v45.8.2-win32-x64.zip` 和 `windows/cache/go-winres`。运行 `bash windows/build.sh`，然后在 Windows 上打开根目录生成的 `TeacherDesk-Windows-x64.exe`。

## 制作自己的工作台

打开 [工作台定制单](工作台定制单.html) 选择功能和样式，并参考 [自制版上手指南](自制版上手.txt)，用 Codex 在项目中继续制作适合自己场景的工作台。
