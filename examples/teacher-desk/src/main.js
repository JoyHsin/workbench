import {createElement,House,CalendarDays,Users,Clock3,CreditCard,Database, CircleHelp,CheckCheck, ChevronRight,ChevronLeft,Plus,Check,Bell,Calendar,NotebookPen,UserRound,X,Settings2,ArrowRight,Download,Upload,CalendarCheck,ChevronsUpDown} from 'lucide'
const $=sel=>document.querySelector(sel)
const icon=(i,size=17)=>createElement(i,{width:size,height:size,'stroke-width':1.8}).outerHTML
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const uid=()=>crypto.randomUUID()
const pad=n=>String(n).padStart(2,'0')
const iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
const today=()=>iso(new Date())
const date=d=>new Date(d+'T12:00:00')
function shift(d,n){let t=date(d); t.setDate(t.getDate()+n); return iso(t)}
const weekday=d=>(date(d).getDay()+6)%7
const days=d=>Array.from({length:7},(_,i)=>shift(d,i-weekday(d)))
const md=d=>d.slice(5).split('-').map(Number).join('.')
const cn=d=>date(d).toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric'})+'　星期'+'一二三四五六日'[weekday(d)]
const blank=()=>({teacher:'我的课堂',students:[],classes:[],payments:[],adjustments:[]})
function demo(){
 const db=blank(), t=today()
 db.teacher='小高老师'
 const names=['晓逸','小捷','晨晨','雨茉','妃妃','柯丞','许意','朱思霖','月汐','子墨','安雨萌','恒承']
 function lesson(offset,i,start,end,status='待上课'){
 db.classes.push({id:uid(),day:shift(t,offset),ids:[db.students[i].id],start,end,status,note:'',title:''})
 }
 names.forEach((name,i)=>{
 const id=uid()
 db.students.push({name,id,contact:'',memo:'',color:i%6})
 db.payments.push({id:uid(),sid:id,count:[6,4,6,5,6,6,6,6,10,12,8,9][i],day:shift(t,-16),amount:'',note:''})
 ;[-14,-11,-7,-4].forEach(n=>lesson(n,i,pad(i+8)+':00',pad(i+9)+':00','已上课'))
 })
 lesson(0,0,'19:00','20:00');lesson(0,1,'20:30','21:30');lesson(0,9,'21:45','22:45')
 for(let n=-3;n<=6;n++){
 if(!n)continue
 ;[9,11,13,15,17,19].slice(0,[2,0,3,2,4,6,6][weekday(shift(t,n))]).forEach((h,j)=>lesson(n,(j+Math.abs(n))%12,pad(h)+':00',pad(h+1)+':00'))
 }
 return db
}
const key='teacher-desk-v1'
const fileDesk=window.fileDesk
const native=window.webkit?.messageHandlers?.desk
const read=()=>fileDesk?fileDesk.read():native?window.initialData:localStorage.getItem(key)
let raw=read(), state=raw?JSON.parse(raw):{mode:'demo',demo:demo(),real:blank()}
let db=state[state.mode],day=today(),page=0,query='',timer
function toast(s){($('dialog').open?$('dialog'):document.body).append($('#toast'));$('#toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2700)}
function save(msg='已保存'){
 try{
 if(native||fileDesk){let result=fileDesk?fileDesk.write(JSON.stringify(state)):prompt('save',JSON.stringify(state));if(result!=='ok')throw Error(result)}
 else {if(read()!==raw)throw Error('其他窗口已更新数据，请刷新后重试');localStorage.setItem(key,JSON.stringify(state))}
 raw=JSON.stringify(state)
 }catch(e){alert('未保存：'+e.message);if((native||fileDesk)&&raw){state=JSON.parse(raw);db=state[state.mode];go(0)}else if(!native&&!fileDesk)location.reload();else document.body.textContent='保存失败，请检查本机存储权限并重启。';return}
 $('dialog').close();render();toast(msg)
}
const student=id=>db.students.find(s=>s.id===id)
const roster=c=>c.ids.map(id=>student(id).name).join('、')||c.title
const classes=d=>db.classes.filter(c=>c.day===d).sort((a,b)=>a.start.localeCompare(b.start))
const history=id=>db.classes.filter(c=>c.ids.includes(id)).sort((a,b)=>(b.day+b.start).localeCompare(a.day+a.start))
const total=arr=>arr.reduce((sum,x)=>sum+x.count,0)
function account(id){
 const pays=db.payments.filter(p=>p.sid===id),done=history(id).filter(c=>c.status==='已上课')
 const bought=total(pays),adj=total(db.adjustments.filter(a=>a.sid===id))
 const latest=pays.slice().sort((a,b)=>b.day.localeCompare(a.day))[0]
 return {bought,adj,done,left:bought+adj-done.length,latest,term:done.filter(c=>c.day>=(latest?.day||''))}
}
const btn=(label,act,cls='plain',extra='')=>`<button type="button" class="${cls}" data-act="${act}" ${extra}>${label}</button>`
const primary=(label,act)=>btn(icon(Plus)+label,act,'green')
const box=html=>'<div class="box">'+html+'</div>'
const badge=(text,cls='')=>`<span class="badge ${cls}">${text}</span>`
const balance=n=>badge('剩 '+n+' 节',n<=2?'amber':'mint')
const avatar=s=>`<span class="avatar color${s.color}">${esc(Array.from(s.name)[0])}</span>`
const person=s=>avatar(s)+esc(s.name)
const empty=s=>'<div class="empty">'+s+'</div>'
const pages=['今日课程','每周课表','学生档案','课时管理','续费记录','数据备份']
const logo=`<svg width="44" height="44" viewBox="0 0 44 44"><rect width="44" height="44" rx="12" fill="#117858"/><path fill="#fff" d="M6 13Q14 12 21 17V36Q15 31 6 32M38 13Q30 12 23 17V36Q29 31 38 32"/><path fill="#ffcf65" d="M21 14Q21 4 31 5Q30 13 21 14"/><path stroke="#87be9e" stroke-width="1.6" d="M10 19l7 2m-7 3 7 2m10-5 7-2m-7 7 7-2"/></svg>`
function nav(){
 $('aside').innerHTML=btn(logo+'<div>'+esc(db.teacher)+'<small>工作台</small></div>','settings','brand','title="修改工作台名称"')+
 '<nav>'+pages.map((p,i)=>btn(icon([House,CalendarDays,Users,Clock3,CreditCard,Database][i],19)+p,'go:'+i,page===i?'active':'')).join('')+'</nav>'+
 '<footer>'+btn(icon(ChevronsUpDown)+(state.mode==='demo'?'示例数据':'正式数据'),'switch')+btn(icon(CircleHelp)+'使用指南','help')+'<small>'+icon(CheckCheck)+'本机自动保存</small></footer>'
}
function header(sub,actions='',title=pages[page]){
 return `<header><div><h1>${title}</h1><small>${sub}</small></div><div class="row">${actions}</div></header>`
}
const dateButtons=()=> (day!==today()?btn('今天','today','outline'):'')+btn(icon(Calendar)+'选择日期','date','outline')+primary('临时加课','new')
function home(){
 const list=classes(day),active=list.filter(c=>c.ids.length),pending=active.filter(c=>c.status==='待上课')
 const low=db.students.filter(s=>account(s.id).left<=2).sort((a,b)=>account(a.id).left-account(b.id).left)
 return header(cn(day),dateButtons(),day===today()?pages[0]:'当日课程')+
 box('<div class="strip">'+btn(icon(ChevronLeft,20),'move:-7','arrow','aria-label="上周"')+days(day).map((d,i)=>{
 const n=classes(d).filter(c=>!['已取消','已请假'].includes(c.status)).length
 return btn(`<b>${+d.slice(-2)}</b><div>${d===today()?'今天':'周'+'一二三四五六日'[i]}<small>${n?n+' 节':'休息'}</small></div>`,'day:'+d,d===day?'green':'')
 }).join('')+btn(icon(ChevronRight,20),'move:7','arrow','aria-label="下周"')+'</div>')+
 '<div class="layout"><section>'+box('<div class="stats">'+['全部课程','已完成','待上课'].map((l,i)=>`<div><i>${icon([CalendarDays,Check,Clock3][i],22)}</i><div><small>${l}</small><strong>${[active.length,active.filter(c=>c.status==='已上课').length,pending.length][i]}</strong></div></div>`).join('')+'</div>')+
 '<div class="between heading"><h2>课程安排</h2>'+btn('查看周课表'+icon(ChevronRight,15),'go:1')+'</div>'+
 (list.map(c=>card(c,c===pending[0])).join('')||box(empty('当天暂无课程')+btn('添加课程','new','soft wide')))+
 '</section><section class="reminders">'+box('<div class="between"><h2>'+icon(Bell,19)+'续费提醒</h2>'+badge(low.length+' 人','amber')+'</div><small>剩余 2 节及以下</small><div class="people">'+(low.map(s=>btn(person(s)+balance(account(s.id).left),'account:'+s.id)).join('')||empty('暂无续费提醒'))+'</div>'+btn('全部课时账户'+icon(ArrowRight,16),'go:3','soft wide'))+'</section></div>'
}
function card(c,next){
 const id=c.ids[0],a=id&&account(id),waiting=c.status==='待上课'
 return `<article class="box ${next?'next':''}"><div class="between"><div class="row"><b>${c.start} – ${c.end}</b>${badge(id?(next?'下一节课':c.status):'个人安排',next?'mint':waiting?'':'blue')}</div>${a?balance(a.left):''}</div>
 <h3>${esc(roster(c))}</h3>${btn(icon(NotebookPen,15)+esc(c.note||'还没有课堂笔记'),'note:'+c.id,'note')}
 ${id?btn(`已购 ${a.bought} 节　·　已上 ${a.done.length} 节<span>${a.done.slice(0,4).reverse().map(l=>md(l.day)).join('、')}</span>`+icon(ChevronRight,14),'account:'+id,'history'):''}
 <div class="between actions">${id?btn(icon(UserRound,15)+'查看档案','profile:'+id):''}<div class="row">${waiting?(id?btn('请假','leave:'+c.id):'')+btn(id?'名单 / 调课':'编辑','edit:'+c.id)+btn('取消','cancel:'+c.id)+btn(icon(Check)+(id?'已上课':'完成'),'done:'+c.id,'green'):btn('撤销'+c.status.replace('已',''),'undo:'+c.id,'outline')}</div></div></article>`
}
function week(){
 const ds=days(day),all=ds.flatMap(classes)
 return header(cn(ds[0]).split('　')[0]+' — '+md(ds[6])+'　共 '+all.length+' 项安排',dateButtons())+
 '<div class="between heading"><h2>本周安排</h2><div class="row">'+btn('‹ 上周','move:-7')+btn('本周','today','soft')+btn('下周 ›','move:7')+'</div></div>'+
 box('<div class="scroll"><div class="week">'+ds.map((d,i)=>btn('周'+'一二三四五六日'[i]+'　'+md(d),'day:'+d,d===day?'green':'soft')).join('')+
 ['上午','下午','晚上'].map((label,j)=>ds.map((d,i)=>`<div class="slot ${d===day?'current':''}">${!i?'<small>'+label+'</small>':''}${classes(d).filter(c=>(c.start<'12:00'?0:c.start<'18:00'?1:2)===j).map(c=>btn(c.start+'–'+c.end+'<b>'+esc(roster(c))+'</b>'+(c.status==='待上课'?'':c.status),'day:'+d,'event color'+(student(c.ids[0])?.color??6))).join('')}${btn('+','slot:'+d+':'+j,'add','title="添加安排"')}</div>`).join('')).join('')+'</div></div>')
}
const table=(heads,rows)=>box('<div class="scroll"><table><thead><tr>'+heads.split(' ').map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+(rows.length?'':empty('暂无记录'))+'</div>')
const link=s=>btn(person(s),'profile:'+s.id,'person')
const renew=id=>btn('登记续费','renew:'+id,'soft')
function students(){
 return header('共 '+db.students.length+' 位学生',primary('新增学生','student'))+
 '<input id="search" placeholder="搜索姓名或联系方式" value="'+esc(query)+'"><div id="results">'+results()+'</div>'
}
function results(){
 const hours=page===3
 return table(hours?'学生 累计购买 已上课 校准 剩余课时 操作':'学生 联系方式 备注 剩余课时 操作',db.students.filter(s=>(s.name+s.contact).includes(query)).map(s=>{
 const a=account(s.id)
 return [link(s),...(hours?[a.bought,a.done.length,a.adj]:[esc(s.contact||'—'),esc(s.memo||'—')]),balance(a.left),'<div class="row">'+btn(hours?'课时明细':'编辑',hours?'account:'+s.id:'student:'+s.id)+renew(s.id)+'</div>']
 }))
}
const money=v=>'¥ '+Number(v).toFixed(2)
function records(){
 return header('共 '+db.payments.length+' 笔续费　·　已填写金额合计 '+money(db.payments.reduce((n,p)=>n+Math.round(Number(p.amount)*100),0)/100),btn('课时管理','go:3','outline'))+
 table('缴费日期 学生 新购 实收金额 备注 操作',db.payments.slice().sort((a,b)=>b.day.localeCompare(a.day)).map(p=>[p.day,link(student(p.sid)),p.count+' 节',p.amount===''?'未填写':money(p.amount),esc(p.note),btn('修改','payment:'+p.id)]))+
 '<h2 class="heading">余额校准记录</h2>'+table('日期 学生 变动 原因',db.adjustments.map(a=>[a.day,link(student(a.sid)),(a.count>0?'+':'')+a.count+' 节',esc(a.note)]))
}
function backup(){
 return header('当前使用'+(state.mode==='demo'?'示例数据':'正式数据')+'，数据仅保存在本机',fileDesk?btn('打开数据文件夹','folder','outline'):'')+
 [['导出备份','保存当前数据的完整副本，包含档案、课程、课堂笔记和缴费记录。','导出 JSON','export',Download],['恢复备份','恢复将覆盖当前所选的数据，请先导出现有记录。','选择备份文件','import',Upload],['切换数据','示例与正式数据各自独立，切换时保留两边的记录。','切换数据','switch',ChevronsUpDown]].map(([t,s,b,a,i])=>box('<div class="backup between"><div><h2>'+t+'</h2><small>'+s+'</small></div>'+btn(icon(i)+b,a,'outline')+'</div>')).join('')+'<input type="file" hidden id="file" accept=".json">'
}
function render(){nav();$('main').innerHTML=[home,week,students,students,records,backup][page]()}
function go(n){page=n;query='';$('dialog').close();render();window.scrollTo(0,0)}
function modal(title,body,submit,fn){
 document.body.append($('#toast'));const d=$('dialog')
 d.innerHTML='<div class="between"><h2>'+esc(title)+'</h2>'+btn(icon(X,20),'close','plain','aria-label="关闭"')+'</div><form>'+body+(submit?'<div class="end">'+btn('取消','close','outline')+'<button class="green">'+submit+'</button></div>':'')+'</form>'
 d.querySelector('form').onsubmit=e=>{e.preventDefault();if(fn)fn(Object.fromEntries(new FormData(e.target)))}
 if(!d.open)d.showModal()
 d.scrollTop=0
}
const field=(label,name,v='',type='text',extra='required')=>`<label>${label}<input name="${name}" type="${type}" value="${esc(v)}" ${extra}></label>`
const memo=(v='',label='备注（选填）')=>'<label>'+label+'<textarea name="note">'+esc(v)+'</textarea></label>'
const confirmAction=(title,msg,fn)=>modal(title,'<p>'+esc(msg)+'</p>','确认',fn)
function editStudent(s){
 modal(s?'编辑学生':'新增学生',field('学生姓名','name',s?.name,'text','required maxlength="30"')+field('联系方式','contact',s?.contact,'text','')+memo(s?.memo)+(s?'':field('初始剩余课时','count',0,'number','min="0" required')),'保存',f=>{
 if(!f.name.trim())return toast('请填写姓名')
 const data={name:f.name.trim(),contact:f.contact,memo:f.note}
 if(s)Object.assign(s,data)
 else {
 const id=uid()
 db.students.unshift({...data,id,color:db.students.length%6})
 if(+f.count)db.payments.unshift({id:uid(),day:today(),sid:id,count:+f.count,amount:'',note:'初始课时'})
 }
 save()
 })
}
function editLesson(c,d=day,j=2){
 const start=c?.start||['09:00','14:00','19:00'][j],end=c?.end||['10:00','15:00','20:00'][j]
 modal(c?'名单 / 调课':'临时加课',field('上课日期','day',c?.day||d,'date','required min="1900-01-01" max="9998-12-31"')+'<div class="row">'+field('开始时间','start',start,'time')+field('结束时间','end',end,'time')+'</div><label>学生名单（可多选）</label><div class="choose">'+db.students.map(s=>`<label><input name="ids" type="checkbox" value="${s.id}" ${c?.ids.includes(s.id)?'checked':''}>${esc(s.name)}</label>`).join('')+(db.students.length?'':btn('先新增学生','student','soft'))+'</div>'+field('个人安排（不选学生时填写）','title',c?.title,'text','')+(c?'':field('每周重复次数（含本周）','repeat',1,'number','min="1" max="52" required'))+memo(c?.note,'课堂笔记'),c?'保存调整':'加入课表',f=>{
 const ids=[...document.querySelectorAll('[name=ids]:checked')].map(x=>x.value)
 if(!ids.length&&!f.title.trim())return toast('请选择学生或填写个人安排')
 if(f.end<=f.start)return toast('结束时间须晚于开始时间')
 const additions=Array.from({length:+f.repeat||1},(_,i)=>({ids,day:shift(f.day,7*i),start:f.start,end:f.end,title:f.title,note:f.note,status:'待上课',id:c?.id||uid()}))
 const conflict=additions.find(l=>classes(l.day).some(x=>x!==c&&!['已取消','已请假'].includes(x.status)&&x.start<l.end&&l.start<x.end))
 if(conflict)return toast(conflict.day+' 已有安排，请调整时间')
 if(c)Object.assign(c,additions[0]);else db.classes.push(...additions)
 day=f.day;save('已更新课表');if(page!==1)go(0)
 })
}
function payment(s,p){
 const left=account(s.id).left-(p?.count||0)
 modal(s.name+' · '+(p?'修改续费':'登记续费'),'<div class="summary"></div>'+field('新购买节数','count',p?.count??5,'number','required min="1"')+field('缴费日期','day',p?.day||today(),'date')+field('实收金额（元，选填）','amount',p?.amount,'number','min="0" step="0.01"')+memo(p?.note)+'<small>续费后从新一期开始，未用完的课时计入余额。</small>',p?'保存修改':'登记续费',f=>{
 const data={...f,count:+f.count}
 if(p)Object.assign(p,data);else db.payments.unshift({...data,id:uid(),sid:s.id})
 save('已更新课时余额')
 })
 const input=$('[name=count]')
 input.oninput=()=>$('.summary').textContent='当前剩 '+account(s.id).left+' 节　　'+(p?'修改':'续费')+'后剩 '+(left+Number(input.value))+' 节'
 input.oninput();input.select()
}
function details(s,hours){
 const a=account(s.id)
 modal(s.name+(hours?' 的课时':' 的档案'),(hours?'':'<p>联系方式　'+esc(s.contact||'未填写')+'<br>备注　'+esc(s.memo||'无')+'</p>')+
 '<div class="summary">已购 '+a.bought+' 节　 已上 '+a.done.length+' 节　 校准 '+a.adj+' 节　 剩 '+a.left+' 节</div><div class="row">'+renew(s.id)+btn(hours?'余额校准':'编辑档案',(hours?'adjust:':'student:')+s.id,'outline')+btn(hours?'查看档案':'课时明细',(hours?'profile:':'account:')+s.id)+'</div>'+
 (hours?'<h3>本期上课日期</h3><p>'+(a.term.map(c=>c.day).join('　')||'暂无')+'</p>':'')+
 '<h3>课程记录</h3>'+ (history(s.id).map(c=>btn(c.day+'　'+c.start+'　'+c.status+'<small>'+esc(c.note)+'</small>','day:'+c.day,'record')).join('')||empty('暂无课程')))
}
window.restore=text=>{
 try{
 const x=JSON.parse(text),str=v=>typeof v==='string',validId=v=>str(v)&&/^[a-f0-9-]{36}$/.test(v)
 const validDate=d=>str(d)&&/^\d{4}-\d\d-\d\d$/.test(d)&&iso(date(d))===d
 const time=t=>str(t)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t)
 const ids=new Set()
 for(const list of [x.students,x.classes,x.payments,x.adjustments]){
 if(!Array.isArray(list))throw Error()
 for(const item of list){
 if(!validId(item.id)||ids.has(item.id))throw Error()
 ids.add(item.id)
 }}
 const known=id=>x.students.some(s=>s.id===id)
 if(!str(x.teacher)||!x.students.every(s=>[s.name,s.memo,s.contact].every(str)&&Number.isInteger(s.color))||
 !x.classes.every(c=>Array.isArray(c.ids)&&c.ids.every(known)&&validDate(c.day)&&time(c.start)&&time(c.end)&&c.start<c.end&&['待上课','已请假','已上课','已取消'].includes(c.status)&&str(c.note)&&str(c.title))||
 ![...x.payments,...x.adjustments].every(p=>known(p.sid)&&Number.isSafeInteger(p.count)&&validDate(p.day)&&str(p.note))||
 !x.payments.every(p=>p.count>0&&str(p.amount)&&Number.isFinite(+p.amount)))throw Error()
 confirmAction('恢复备份','将用 '+x.students.length+' 位学生、'+x.classes.length+' 条课程记录覆盖当前'+(state.mode==='demo'?'示例':'正式')+'数据。',()=>{db=state[state.mode]=x;save('已恢复')})
 }catch{toast('备份文件无效，未更改数据')}
}
document.oninput=e=>{if(e.target.id==='search'){query=e.target.value;$('#results').innerHTML=results()}}
document.onchange=async e=>{if(e.target.id==='file'&&e.target.files.length){const text=await e.target.files[0].text();e.target.value='';window.restore(text)}}
document.onclick=e=>{
 const b=e.target.closest('[data-act]');if(!b)return
 const [action,id,j]=b.dataset.act.split(':'),s=student(id),c=db.classes.find(c=>c.id===id)
 switch(action){
 case 'close':return $('dialog').close()
 case 'go':return go(+id)
 case 'today':day=today();return go(page)
 case 'day':day=id;return go(0)
 case 'move':day=shift(day,+id);return render()
 case 'date':return modal('选择日期',field('日期','day',day,'date','required min="1900-01-01" max="9998-12-31"'),'确定',f=>{day=f.day;go(page)})
 case 'new':return editLesson()
 case 'slot':return editLesson(null,id,+j)
 case 'edit':return editLesson(c)
 case 'note':return modal(roster(c)+' · 课堂笔记',memo(c.note,c.day+'　'+c.start),'保存',f=>{c.note=f.note;save()})
 case 'done':case 'leave':case 'cancel':case 'undo':{
 const status={done:'已上课',leave:'已请假',cancel:'已取消',undo:'待上课'}[action]
 const apply=()=>{c.status=status;save('已更新课程状态')}
 if(action==='undo'&&classes(c.day).some(x=>x!==c&&!['已请假','已取消'].includes(x.status)&&x.start<c.end&&c.start<x.end))return toast('时段已被占用，请先调课')
 if(action==='done'&&c.ids.some(id=>account(id).left<=0))return confirmAction('课时不足','确认上课后，每位学生扣 1 节，余额不足的账户将显示负数。',apply)
 if(action==='cancel')return confirmAction('取消安排',roster(c)+'　'+c.start+'，取消后可撤销。',apply)
 return apply()
 }
 case 'student':return editStudent(s)
 case 'profile':case 'account':return details(s,action==='account')
 case 'renew':return payment(s)
 case 'payment':{const p=db.payments.find(p=>p.id===id);return payment(student(p.sid),p)}
 case 'adjust':{
 const left=account(id).left
 return modal(s.name+' · 余额校准',field('实际剩余课时','count',left,'number')+field('校准原因','note'),'保存校准',f=>{
 if(+f.count!==left)db.adjustments.unshift({id:uid(),sid:id,day:today(),count:+f.count-left,note:f.note})
 save()
 })}
 case 'folder':return fileDesk.openDirectory().then(err=>{if(err)toast(err)})
 case 'export':{
 if(fileDesk)return fileDesk.exportData().then(msg=>{if(msg)toast(msg)})
 const text=JSON.stringify(db,null,2)
 if(native)return native.postMessage(text)
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download='工作台-'+state.mode+'-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);return
 }
 case 'import':return native?native.postMessage('import'):$('#file').click()
 case 'settings':return modal('工作台设置',field('名称','teacher',db.teacher,'text','required maxlength="12"'),'保存',f=>{db.teacher=f.teacher.trim()||'我的课堂';save()})
 case 'switch':{
 const mode=state.mode==='demo'?'real':'demo'
 return confirmAction('切换至'+(mode==='real'?'正式数据':'示例数据'),'当前记录会单独保留，可随时切换回来。',()=>{db=state[mode];state.mode=mode;day=today();save('已切换');go(0)})
 }
 case 'help':return modal('使用指南','<h3>开始使用</h3><p>点左下角切换到正式数据，点击左上角修改名称。在学生档案新增学生，填写已有余额。</p><h3>排课与消课</h3><p>临时加课可一次安排多周。点击周课表中的课程进入当天，点击课堂笔记即可编辑。多人课首页展示第一位学生的余额，点击已上课会给名单中每人扣一节。请假和取消不扣课时，撤销会恢复原状态。</p><h3>续费和备份</h3><p>点击提醒名单登记续费。本期从最近缴费日算起，余额累计结转。备份只包含当前所选数据，请妥善保管含学生信息的文件。</p><p>'+(fileDesk?'本机文件位于 %LOCALAPPDATA%&#92;TeacherDesk&#92;data.json，可在数据备份页打开文件夹。':native?'本机文件位于 ~/Library/Application Support/TeacherDesk/data.json':'数据保存在当前浏览器，清理浏览数据或移动网页前请导出备份。')+'</p>')
 }}
render()
if(!raw){if(!native&&!fileDesk){localStorage.setItem(key,JSON.stringify(state));raw=read()}else save('已载入示例数据')}
