const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('fileDesk',{
 read:()=>ipcRenderer.sendSync('load-data'),
 write:text=>ipcRenderer.sendSync('save-data',text),
 exportData:()=>ipcRenderer.invoke('export-data'),
 openDirectory:()=>ipcRenderer.invoke('open-directory')
})
