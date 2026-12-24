import {build} from 'esbuild'
import fs from 'node:fs'
const result=await build({entryPoints:['src/main.js'],bundle:true,write:false,minify:true})
fs.writeFileSync('教师工作台.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>教师工作台</title><style>${fs.readFileSync('src/style.css')}</style><body><aside></aside><main></main><dialog></dialog><div id="toast" role="status"></div><script>${result.outputFiles[0].text}</script></body></html>`)
