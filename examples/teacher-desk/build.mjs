import {build} from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const result = await build({
  absWorkingDir: fileURLToPath(new URL('.', import.meta.url)),
  entryPoints: ['src/main.js'],
  bundle: true,
  write: false,
  minify: true,
})
const style = fs.readFileSync(new URL('src/style.css', import.meta.url), 'utf8')
const html = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>教师工作台</title><style>${style}</style><body><aside></aside><main></main><dialog></dialog><div id="toast" role="status"></div><script>${result.outputFiles[0].text}</script></body></html>`

fs.writeFileSync(new URL('教师工作台.html', import.meta.url), html)
fs.writeFileSync(new URL('windows/app/desk.html', import.meta.url), html)

const outputDirectory = process.env.WORKBENCH_TEACHER_OUTPUT_DIR
if (outputDirectory) {
  fs.writeFileSync(path.join(outputDirectory, '教师工作台.html'), html)
}
