const {app,BrowserWindow,dialog,ipcMain,Menu,shell,session}=require('electron')
const fs=require('node:fs'),path=require('node:path')
const dir=path.join(process.env.LOCALAPPDATA||app.getPath('appData'),'TeacherDesk')
const html=path.join(__dirname,'desk.html')
let win
app.setPath('userData',path.join(dir,'profile'))
app.setAppUserModelId('TeacherDesk.Local')
if(!app.requestSingleInstanceLock()){app.quit()}else{
 app.on('second-instance',()=>{
  if(!win)return
  if(win.isMinimized())win.restore()
  win.show()
  win.focus()
 })
 app.on('window-all-closed',()=>app.quit())
 app.whenReady().then(async()=>{
  const store=require('./storage.cjs')(dir)
  Menu.setApplicationMenu(null)
  session.defaultSession.setPermissionRequestHandler((wc,perm,done)=>done(false))
  session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']},(_,cb)=>cb({cancel:true}))
  win=new BrowserWindow({
   width:1360,height:930,minWidth:960,minHeight:600,title:'教师工作台',
   icon:path.join(__dirname,'icon.png'),backgroundColor:'#f6f8f5',
   webPreferences:{preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false,devTools:false}
  })
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  win.webContents.on('will-navigate',e=>e.preventDefault())
  const trusted=e=>e.sender===win.webContents&&e.senderFrame===win.webContents.mainFrame
  ipcMain.on('load-data',e=>{e.returnValue=trusted(e)?store.read():null})
  ipcMain.on('save-data',(e,text)=>{
   try{
    if(!trusted(e))throw Error('页面来源无效')
    store.write(text)
    e.returnValue='ok'
   }catch(err){e.returnValue=err.message}
  })
  ipcMain.handle('open-directory',e=>trusted(e)?shell.openPath(dir):'')
  ipcMain.handle('export-data',async e=>{
   if(!trusted(e))return
   try{
    const state=JSON.parse(store.read())
    const text=JSON.stringify(state[state.mode],null,2)
    const {filePath,canceled}=await dialog.showSaveDialog(win,{
     defaultPath:path.join(app.getPath('documents'),'工作台备份-'+state.mode+'-'+Date.now()+'.json'),
     filters:[{name:'JSON',extensions:['json']}]
    })
    if(canceled)return
    if(['data.json','data.previous.json'].some(f=>filePath.toLowerCase()===path.join(dir,f).toLowerCase()))throw Error('请另选文件名，不能覆盖工作台的数据文件。')
    fs.writeFileSync(filePath,text,{flush:true})
    return '备份已导出'
   }catch(err){return '导出失败：'+err.message}
  })
  await win.loadFile(html)
 }).catch(err=>{
  dialog.showErrorBox('无法打开教师工作台',err.message+'\n数据目录：'+dir+'\n如数据损坏，请保留原文件，可从 data.previous.json 恢复上一次保存。')
  app.quit()
 })
}
