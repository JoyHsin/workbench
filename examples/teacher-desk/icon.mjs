import {chromium} from 'playwright-core'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({viewport:{width:1024,height:1024}})
const svg=fs.readFileSync(new URL('src/main.js', import.meta.url),'utf8').match(/<svg width="44".*?<\/svg>/)[0]
await p.setContent('<style>body{margin:100px}svg{width:824px;height:824px}</style>'+svg)
await p.screenshot({path:'/tmp/teacher-logo.png',omitBackground:true})
await b.close()
