import {_electron} from 'playwright-core'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'

const electronPath = 'cache/mac/Electron.app/Contents/MacOS/Electron'
const exampleElectron = new URL(electronPath, import.meta.url)
const electronExecutable = fs.existsSync(exampleElectron)
  ? exampleElectron
  : new URL(`../../../windows/${electronPath}`, import.meta.url)
const appDirectory = fileURLToPath(new URL('app', import.meta.url))
const base=fs.mkdtempSync(path.join(os.tmpdir(),'测试 工作台-'))
const file=path.join(base,'TeacherDesk','data.json')
const backup=path.join(base,'export.json')
const read=()=>JSON.parse(fs.readFileSync(file))
let electron,p
async function launch(){
 electron=await _electron.launch({executablePath:fileURLToPath(electronExecutable),args:[appDirectory],env:{...process.env,LOCALAPPDATA:base},timeout:12000})
 p=await electron.firstWindow({timeout:10000})
 p.setDefaultTimeout(3500)
 p.on('pageerror',e=>console.error(e))
 await p.waitForSelector('aside button')
}
const click=prefix=>p.locator('[data-act^="'+prefix+'"]').first().click()
const submit=()=>p.locator('dialog form button:not([type])').click()
try{
 await launch()
 assert.equal(read().mode,'demo')
 await click('switch');await submit()
 await click('go:2');await click('student')
 await p.fill('[name=name]','小明');await p.fill('[name=count]','3');await submit()
 await click('go:0');await click('new');await p.check('[name=ids]');await submit()
 await click('done:')
 assert.equal(read().real.classes[0].status,'已上课')
 assert.equal(JSON.parse(fs.readFileSync(path.join(base,'TeacherDesk','data.previous.json'))).real.classes[0].status,'待上课')
 await electron.close()
 await launch()
 await p.getByText('剩 2 节',{exact:true}).first().waitFor()
 await click('go:5')
 await p.getByText('打开数据文件夹').waitFor()
 await electron.evaluate(({dialog},filePath)=>{dialog.showSaveDialog=async()=>({filePath,canceled:false})},backup)
 await click('export')
 await p.getByText('备份已导出').waitFor()
 assert.deepEqual(JSON.parse(fs.readFileSync(backup)),read().real)
 await p.locator('#file').setInputFiles(backup);await submit()
 assert.deepEqual(JSON.parse(fs.readFileSync(backup)),read().real)
 console.log('Electron local persistence, previous version, restart, export/import passed')
}finally{await electron?.close()}
