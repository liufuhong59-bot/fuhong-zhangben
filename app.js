
const KEY='fuhong-zhangben-v1';
const GOALS=[5000,10000,20000,30000,50000,70000,100000,120000,150000,170000,200000,250000,300000,400000,500000,600000,700000,800000,900000,1000000,1200000];
const CATS=['餐饮','交通','购物','居住','医疗','娱乐','烟酒','其他'];
let tab='jizhang', month=new Date().toISOString().slice(0,7);
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function defaultData(){return {jizhang:[],customCats:[],yingkui:[],xiangyan:[],cigNames:[],baiwan:GOALS.map(a=>({id:uid(),amount:a,doneAt:null}))}}
let data;
try{data=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!data){data=defaultData();save()}
function save(){localStorage.setItem(KEY,JSON.stringify(data))}
const $=s=>document.querySelector(s), fmt=n=>'¥'+Number(n||0).toLocaleString('zh-CN',{maximumFractionDigits:2});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function shiftMonth(d){let[y,m]=month.split('-').map(Number);m+=d;if(m<1){m=12;y--}if(m>12){m=1;y++}month=y+'-'+String(m).padStart(2,'0');render()}
function monthHead(){return `<div class="card"><div class="month-nav"><button onclick="shiftMonth(-1)">‹</button><input type="month" value="${month}" onchange="month=this.value;render()"><button onclick="shiftMonth(1)">›</button></div><div id="sum"></div></div>`}
function tools(){return `<div class="card tools"><h2>备份</h2><button onclick="exportJson()">导出备份（全部四模块）</button><label class="file-btn">导入恢复<input type="file" accept=".json" hidden onchange="importJson(this)"></label><button onclick="exportCsv()">导出表格 CSV（记账+盈亏）</button></div>`}
function render(){document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
 ({jizhang:renderJizhang,yingkui:renderYingkui,xiangyan:renderXiangyan,baiwan:renderBaiwan}[tab])()}
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});

function renderJizhang(){const rows=data.jizhang.filter(r=>r.date.startsWith(month)).sort((a,b)=>b.date.localeCompare(a.date));
 const inc=rows.filter(r=>r.type==='income').reduce((s,r)=>s+r.amount,0),exp=rows.filter(r=>r.type==='expense').reduce((s,r)=>s+r.amount,0);
 const yr=data.jizhang.filter(r=>r.date.startsWith(month.slice(0,4)));
 const yInc=yr.filter(r=>r.type==='income').reduce((s,r)=>s+r.amount,0),yExp=yr.filter(r=>r.type==='expense').reduce((s,r)=>s+r.amount,0);
 const cats={};rows.filter(r=>r.type==='expense').forEach(r=>cats[r.category]=(cats[r.category]||0)+r.amount);
 const max=Math.max(1,...Object.values(cats));
 $('#view').innerHTML=monthHead()+`<div class="card"><h2>本月类别（支出）</h2>${Object.keys(cats).length?Object.entries(cats).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="bar-row">${esc(k)} ${fmt(v)}<div class="bar"><i style="width:${v/max*100}%"></i></div></div>`).join(''):'<p class="empty">这个月还没有支出</p>'}</div>
 <div class="card"><h2>记录</h2>${rows.length?rows.map(r=>`<button class="row" onclick="editJizhang('${r.id}')"><span>${esc(r.category)}<small>${r.date} ${esc(r.note)}</small></span><strong class="${r.type}">${r.type==='income'?'+':'-'}${fmt(r.amount)}</strong></button>`).join(''):'<p class="empty">还没有记录，点「记一笔」开始</p>'}</div>`+tools()+`<button class="fab" onclick="editJizhang()">＋ 记一笔</button>`;
 $('#sum').innerHTML=`<div class="totals"><div><span>收入</span><strong class="income">${fmt(inc)}</strong></div><div><span>支出</span><strong class="expense">${fmt(exp)}</strong></div><div><span>结余</span><strong>${fmt(inc-exp)}</strong></div></div><p class="year">${month.slice(0,4)}年：收入 ${fmt(yInc)} · 支出 ${fmt(yExp)} · 结余 ${fmt(yInc-yExp)}</p>`}

function renderYingkui(){const rows=data.yingkui.filter(r=>r.date.startsWith(month)).sort((a,b)=>b.date.localeCompare(a.date));
 const dep=rows.reduce((s,r)=>s+r.deposit,0),wd=rows.reduce((s,r)=>s+r.withdraw,0);
 const yr=data.yingkui.filter(r=>r.date.startsWith(month.slice(0,4)));
 const yDep=yr.reduce((s,r)=>s+r.deposit,0),yWd=yr.reduce((s,r)=>s+r.withdraw,0);
 $('#view').innerHTML=monthHead()+`<div class="card"><h2>记录（同日自动合并）</h2>${rows.length?rows.map(r=>`<button class="row" onclick="editYingkui('${r.id}')"><span>${r.date}<small>${esc(r.note)}</small></span><span>充 ${fmt(r.deposit)}<br>提 ${fmt(r.withdraw)}<br><strong class="${r.withdraw-r.deposit>=0?'win':'lose'}">${r.withdraw-r.deposit>=0?'赢':'亏'} ${fmt(Math.abs(r.withdraw-r.deposit))}</strong></span></button>`).join(''):'<p class="empty">这个月还没有记录</p>'}</div>`+tools()+`<button class="fab" onclick="editYingkui()">＋ 记一笔</button>`;
 $('#sum').innerHTML=`<div class="totals"><div><span>总充</span><strong>${fmt(dep)}</strong></div><div><span>总提</span><strong>${fmt(wd)}</strong></div><div><span>盈亏</span><strong class="${wd-dep>=0?'win':'lose'}">${fmt(wd-dep)}</strong></div></div><p class="year">${month.slice(0,4)}年：总充 ${fmt(yDep)} · 总提 ${fmt(yWd)} · ${yWd-yDep>=0?'赢':'亏'} ${fmt(Math.abs(yWd-yDep))}</p>`}

function renderXiangyan(){const rows=data.xiangyan.filter(r=>r.date.startsWith(month)).sort((a,b)=>b.date.localeCompare(a.date));
 const cost=rows.reduce((s,r)=>s+r.cost,0),qty=rows.reduce((s,r)=>s+r.quantity,0);
 const yr=data.xiangyan.filter(r=>r.date.startsWith(month.slice(0,4)));
 $('#view').innerHTML=monthHead()+`<div class="card"><h2>记录</h2>${rows.length?rows.map(r=>`<button class="row" onclick="editXiangyan('${r.id}')"><span>${esc(r.name)}<small>${r.date} ${r.quantity}包 × ${fmt(r.price)} ${esc(r.note)}</small></span><strong>${fmt(r.cost)}</strong></button>`).join(''):'<p class="empty">这个月还没有记录</p>'}</div>`+tools()+`<button class="fab" onclick="editXiangyan()">＋ 记一笔</button>`;
 $('#sum').innerHTML=`<div class="totals"><div><span>数量</span><strong>${qty}包</strong></div><div><span>本月费用</span><strong>${fmt(cost)}</strong></div><div><span>笔数</span><strong>${rows.length}</strong></div></div><p class="year">${month.slice(0,4)}年共 ${fmt(yr.reduce((s,r)=>s+r.cost,0))} · ${yr.reduce((s,r)=>s+r.quantity,0)}包</p>`}

function renderBaiwan(){const done=data.baiwan.filter(g=>g.doneAt).sort((a,b)=>a.amount-b.amount);
 const next=data.baiwan.filter(g=>!g.doneAt).sort((a,b)=>a.amount-b.amount)[0];
 $('#view').innerHTML=`<div class="card"><h2>百万富翁 · 存款目标</h2><p>${done.length?'已完成到 '+fmt(done[done.length-1].amount):'还没有打对号，点圆圈补打'}${next?'，下一档 '+fmt(next.amount):'，全部完成！'}</p>
 ${[...data.baiwan].sort((a,b)=>a.amount-b.amount).map(g=>`<div class="goal"><button class="check ${g.doneAt?'done':''}" onclick="toggleGoal('${g.id}')">${g.doneAt?'✓':''}</button><div><strong>${fmt(g.amount)}</strong>${g.doneAt?`<br><small><input type="datetime-local" value="${g.doneAt}" onchange="setGoalTime('${g.id}',this.value)"></small>`:''}</div></div>`).join('')}
 <label>自定义目标（元）<input type="number" id="newGoal" inputmode="numeric" placeholder="如 10000000"></label><button class="primary" onclick="addGoal()">添加目标</button></div>`+tools()}
function toggleGoal(id){const g=data.baiwan.find(x=>x.id===id);if(g.doneAt){if(!confirm('取消这个对号？'))return;g.doneAt=null}else{const d=new Date();g.doneAt=d.toISOString().slice(0,10)+'T'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}save();render()}
function setGoalTime(id,v){data.baiwan.find(x=>x.id===id).doneAt=v;save()}
function addGoal(){const v=Number($('#newGoal').value);if(v>0){data.baiwan.push({id:uid(),amount:v,doneAt:null});save();render()}}

function openForm(html,onSave,onDelete){const f=$('#form');f.innerHTML=html+`<div class="actions">${onDelete?'<button type="button" class="danger" id="del">删除</button>':''}<button type="button" onclick="document.querySelector('#dlg').close()">取消</button><button class="primary">保存</button></div>`;
 $('#dlg').showModal();f.onsubmit=e=>{e.preventDefault();onSave(new FormData(f));save();$('#dlg').close();render()};
 if(onDelete)$('#del').onclick=()=>{if(confirm('删除这条？')){onDelete();save();$('#dlg').close();render()}}}
const today=()=>new Date().toISOString().slice(0,10);

function editJizhang(id){const r=data.jizhang.find(x=>x.id===id)||{type:'expense',amount:'',date:today(),category:'餐饮',note:''};
 const cats=[...CATS,...data.customCats];
 openForm(`<h2>${id?'编辑':'记一笔'}</h2><div class="toggle"><button type="button" id="tExp" class="${r.type==='expense'?'active':''}">支出</button><button type="button" id="tInc" class="${r.type==='income'?'active':''}">收入</button></div>
 <input type="hidden" name="type" id="fType" value="${r.type}">
 <label>金额（元）<input name="amount" type="number" step="0.01" min="0" required value="${r.amount}"></label>
 <label>日期<input name="date" type="date" required value="${r.date}"></label>
 <label>类别<select name="category" id="fCat">${cats.map(c=>`<option ${c===r.category?'selected':''}>${esc(c)}</option>`).join('')}<option value="__custom">＋ 自定义</option></select></label>
 <label id="customWrap" hidden>自定义类别<input name="customCat"></label>
 <label>备注<input name="note" value="${esc(r.note)}"></label>`,
 fd=>{let cat=fd.get('category');if(cat==='__custom'){cat=fd.get('customCat').trim()||'其他';if(!cats.includes(cat))data.customCats.push(cat)}
  const rec={id:id||uid(),type:fd.get('type'),amount:Number(fd.get('amount')),date:fd.get('date'),category:cat,note:fd.get('note')};
  if(id)data.jizhang=data.jizhang.map(x=>x.id===id?rec:x);else data.jizhang.push(rec)},
 id?()=>data.jizhang=data.jizhang.filter(x=>x.id!==id):null);
 $('#tExp').onclick=()=>{$('#fType').value='expense';$('#tExp').classList.add('active');$('#tInc').classList.remove('active')};
 $('#tInc').onclick=()=>{$('#fType').value='income';$('#tInc').classList.add('active');$('#tExp').classList.remove('active')};
 $('#fCat').onchange=e=>$('#customWrap').hidden=e.target.value!=='__custom'}

function editYingkui(id){const r=data.yingkui.find(x=>x.id===id)||{date:today(),deposit:'',withdraw:'',note:''};
 openForm(`<h2>${id?'编辑':'记一笔'}盈亏</h2><label>日期<input name="date" type="date" required value="${r.date}"></label>
 <label>总充（元）<input name="deposit" type="number" step="0.01" min="0" value="${r.deposit}"></label>
 <label>总提（元）<input name="withdraw" type="number" step="0.01" min="0" value="${r.withdraw}"></label>
 <label>备注<input name="note" value="${esc(r.note)}"></label>`,
 fd=>{const rec={id:id||uid(),date:fd.get('date'),deposit:Number(fd.get('deposit')||0),withdraw:Number(fd.get('withdraw')||0),note:fd.get('note')};
  if(id)data.yingkui=data.yingkui.filter(x=>x.id!==id);
  const same=data.yingkui.find(x=>x.date===rec.date);
  if(same){same.deposit+=rec.deposit;same.withdraw+=rec.withdraw;if(rec.note)same.note=same.note?same.note+'；'+rec.note:rec.note}
  else data.yingkui.push(rec)},
 id?()=>data.yingkui=data.yingkui.filter(x=>x.id!==id):null)}

function editXiangyan(id){const r=data.xiangyan.find(x=>x.id===id)||{date:today(),name:'香烟',quantity:'',price:'',note:''};
 const names=[...new Set([...data.cigNames,...data.xiangyan.map(x=>x.name),'香烟'])];
 openForm(`<h2>${id?'编辑':'记一笔'}香烟</h2><label>日期<input name="date" type="date" required value="${r.date}"></label>
 <label>香烟名称<select name="name" id="fName">${names.map(n=>`<option ${n===r.name?'selected':''}>${esc(n)}</option>`).join('')}<option value="__custom">＋ 自定义</option></select></label>
 <label id="customWrap" hidden>自定义名称<input name="customName"></label>
 <label>数量（包）<input name="quantity" type="number" step="0.5" min="0" required value="${r.quantity}"></label>
 <label>单价（元）<input name="price" type="number" step="0.01" min="0" required value="${r.price}"></label>
 <label>备注<input name="note" value="${esc(r.note)}"></label>`,
 fd=>{let name=fd.get('name');if(name==='__custom'){name=fd.get('customName').trim()||'其他'} 
  data.cigNames=[name,...data.cigNames.filter(n=>n!==name)];
  const q=Number(fd.get('quantity')),p=Number(fd.get('price'));
  const rec={id:id||uid(),date:fd.get('date'),name,quantity:q,price:p,cost:Math.round(q*p*100)/100,note:fd.get('note')};
  if(id)data.xiangyan=data.xiangyan.map(x=>x.id===id?rec:x);else data.xiangyan.push(rec)},
 id?()=>data.xiangyan=data.xiangyan.filter(x=>x.id!==id):null);
 $('#fName').onchange=e=>$('#customWrap').hidden=e.target.value!=='__custom'}

function download(name,content,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click()}
function exportJson(){download('福红的账本备份.json',JSON.stringify(data,null,2),'application/json')}
function importJson(input){const f=input.files[0];if(!f)return;f.text().then(t=>{const d=JSON.parse(t);
 if(!d.jizhang||!d.yingkui||!d.xiangyan||!d.baiwan){alert('文件不对');return}
 if(confirm('导入会覆盖现在的数据，确定？')){data=d;save();render()}}).catch(()=>alert('导入失败'))}
function exportCsv(){let s='记账\n日期,类型,类别,金额,备注\n'+data.jizhang.map(r=>[r.date,r.type==='income'?'收入':'支出',r.category,r.amount,JSON.stringify(r.note||'')].join(',')).join('\n');
 s+='\n\n盈亏记录\n日期,总充,总提,盈亏,备注\n'+data.yingkui.map(r=>[r.date,r.deposit,r.withdraw,r.withdraw-r.deposit,JSON.stringify(r.note||'')].join(',')).join('\n');
 download('福红的账本.csv','\ufeff'+s,'text/csv')}
render();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
