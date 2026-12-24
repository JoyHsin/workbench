# Workbench

Workbench 是一个用来制作不同场景工作台的项目。你可以按实际流程选择要管理的信息和常用操作，再定制页面和功能。

各场景的示例放在 `examples/` 下。[教师工作台](examples/teacher-desk/) 是第一个示例，支持排课、学生档案、课时扣减、续费记录和数据备份。首次打开会显示示例数据，可以先试用流程，再切换到正式数据。

## 从空白模板创建新场景

双击 [空白工作台](examples/template/index.html) 的本地文件即可离线试用，无需安装依赖或启动服务。模板带有一个可替换的空白便签，内容按页面路径保存在当前浏览器中。

1. 复制整个 `examples/template/` 到新目录，例如 `examples/studio-desk/`。在仓库根目录也可以执行 `cp -R examples/template examples/studio-desk`。
2. 编辑副本的 `index.html`，把 `<title>空白工作台</title>` 改成自己的名称，页面标题会同步更新。
3. 在 `<main>` 里添加功能区，或替换便签的 `<section>` 和对应脚本。双击副本的 `index.html` 运行，修改后刷新页面即可。

## 运行教师工作台

克隆仓库或下载源码后，用浏览器打开 `examples/teacher-desk/教师工作台.html`。网页可以离线运行，无需安装依赖或启动服务器。网页数据保存在当前浏览器中，可在「数据备份」里导出和导入。

如果此前使用根目录的 HTML，可以运行原来的 `node build.mjs` 生成旧路径的文件，继续从原位置打开。切换到示例目录里的网页前，可以先在旧页面导出备份，再到新页面导入。

### 从源码重新生成网页

安装 Node.js 20 或以上版本，在仓库根目录执行以下命令，然后用浏览器打开重新生成的 `examples/teacher-desk/教师工作台.html`。

```sh
npm ci
node examples/teacher-desk/build.mjs
```

本机装有 Google Chrome 时，可运行 `node examples/teacher-desk/test.mjs` 验证主要操作。

### 构建桌面版

- **macOS** 安装 Xcode 命令行工具并执行过 `npm ci` 后，运行 `bash examples/teacher-desk/build.sh`，再打开生成的 `examples/teacher-desk/教师工作台.app`。
- **Windows x64** 在具备 Bash、Python 3、Go 1.26.2 或以上版本的构建环境中，先执行 `npm ci`。将 Electron 45.8.2 的 Windows x64 ZIP（`electron-v45.8.2-win32-x64.zip`）和适用于构建主机的 `go-winres` 可执行文件放到 `examples/teacher-desk/windows/cache/`。已有的根目录 `windows/cache/` 也可以继续使用。运行 `bash examples/teacher-desk/windows/build.sh`，然后在 Windows 上打开生成的 `examples/teacher-desk/TeacherDesk-Windows-x64.exe`。

原来的 `node build.mjs`、`node test.mjs`、`bash build.sh` 和 `bash windows/build.sh` 也可以继续从仓库根目录运行。通过这些入口生成的网页和桌面应用仍可在仓库根目录找到。

## 制作自己的工作台

打开 [工作台定制单](工作台定制单.html) 选择功能和样式，并参考 [自制版上手指南](自制版上手.txt)，用 Codex 在项目中继续制作适合自己场景的工作台。
