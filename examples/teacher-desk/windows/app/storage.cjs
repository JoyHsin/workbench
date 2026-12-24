const fs=require('node:fs'),path=require('node:path')
function validate(text){
 const state=JSON.parse(text)
 if(!['demo','real'].includes(state?.mode))throw Error('数据格式错误')
 for(const data of [state.demo,state.real])
  if(typeof data?.teacher!=='string'|| !['classes','students','payments','adjustments'].every(k=>Array.isArray(data[k])))throw Error('数据不完整')
}
function replace(file,text){
 fs.writeFileSync(file+'.tmp',text,{flush:true})
 fs.renameSync(file+'.tmp',file)
}
module.exports=dir=>{
 fs.mkdirSync(dir,{recursive:true})
 const file=path.join(dir,'data.json'),previous=path.join(dir,'data.previous.json')
 function read(){
  try{return fs.readFileSync(file,'utf8')}
  catch(err){if(err.code==='ENOENT'&&!fs.existsSync(previous))return null;throw err}
 }
 let last=read()
 if(last!==null)validate(last)
 return {read:()=>last,write(text){
  validate(text)
  if(read()!==last)throw Error('本机数据已被其他程序修改。请重启工作台。')
  if(last!==null)replace(previous,last)
  replace(file,text)
  last=text
 }}
}
