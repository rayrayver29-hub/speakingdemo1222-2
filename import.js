"use strict";
let chosen=0,returnPlay=false,dirty=false,busy=false,inputMode='',notice='',storageOK=true;
const config=$('config'),manage=$('manage');
let dbp;
function db(){
 if(!dbp)dbp=new Promise((ok,fail)=>{
 let req=indexedDB.open('compatible-1216-plus-three',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('videos');
 req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error)
 });return dbp
}
async function transaction(which,l,obj){
 let d=await db();
 return new Promise((ok,fail)=>{
 let tx=d.transaction('videos',which==='get'?'readonly':'readwrite'),s=tx.objectStore('videos');
 const key='store-v9';
 let r=which==='get'?s.get(key):which==='delete'?s.delete(key):s.put(obj,key);
 tx.oncomplete=()=>ok(r.result);tx.onabort=()=>fail(tx.error);tx.onerror=()=>fail(tx.error)
 })
}
async function saveMedia(l){
 let entries={};
 for(let k in media[l]){let {url,...rest}=media[l][k];entries[k]=rest}
 try{await transaction(Object.keys(entries).length?'put':'delete',l,entries);storageOK=true}
 catch{storageOK=false;try{await transaction('delete',l)}catch{}}
}
function clearSet(l){
 for(let k in media[l]){URL.revokeObjectURL(media[l][k].url)}
 media[l]={}
}
function openSettings(){
 chosen=0;dirty=false;notice='';
 returnPlay=overlayResume||phase==='play'&&!paused;closeMenu();
 if(returnPlay&&!paused)toggle();stopRec();voice.pause();
 if(phase==='ask'){vid().pause();cancelAnimationFrame(loopID)}
 drawSettings();config.showModal()
}
config.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
config.addEventListener('close',()=>{
 if(dirty&&chosen===level)home(chosen);
 else if(returnPlay&&phase==='play'&&paused)toggle();
 else if(phase==='ask'){renderAsk();if(level)return;if(page().video&&!page().freeze&&(page().settle?!vid().ended:page().end-page().wait>.6))playVideo();cancelAnimationFrame(loopID);loopID=requestAnimationFrame(tick)}
})
function importCodes(l){
 const ids=fileMap[l].flat();

 return ids
}
function drawSettings(){
 let l=chosen,dict=media[l],w=dict.whole;
 $('resetM').disabled=busy||!Object.keys(dict).length;
 $$('[data-do="configClose"]').forEach(b=>b.disabled=busy);
 let ids=importCodes(l),n=Object.keys(dict).length;
 let h='';
 h+='<h3>'+(w?'整关视频已接入':n?'已替换 '+n+' / '+ids.length+' 段':'第一关 · 已内置 15 段真人视频')+'</h3>';
 h+='<p>短片按下方片段编号命名，支持分批导入。也可直接选择整关视频。两种导入方式会互相替换。</p>';
 h+='<p>按 A01a、A01b 等 15 个编号导入。A07 后接 A11，再到 A08。A14a 和 A14b 连播，整句跟读后进入 A13。点选题使用固定题面，点击区域与实物对齐。</p>';
 h+='<div class="loadButtons"><button class="primary" data-do="files" data-mode="clips">'+icon('video')+'批量选短片</button><button class="secondary" data-do="files" data-mode="whole">导入整关</button></div>';
 h+='<div class="errTools"><b>答错反馈视频</b><p>跟读题仅在首次答错时播放已配置的纠音视频。内置第 1 题，支持临时导入，例如 EA03.mp4。点选错误可以直接重选。当前可用 '+new Set([...Object.keys(feedbackClips),...Object.keys(errFiles)]).size+' / '+eligibleFeedback.size+' 条。</p><button class="secondary" data-do="loadErr">导入答错短片</button></div>';
 h+='<div class="cfgMsg" role="status" id="report">'+esc(notice)+'</div>';
 if(!storageOK)h+='<p class="warn">当前浏览器无法保存视频，导入只在本次打开期间有效。</p>';
 if(w){
 h+='<p>'+esc(w.file.name)+' · '+w.end.toFixed(1)+' 秒</p>';
 h+='<p class="badge">识别到 '+w.found+' / '+(fileMap[l].length-1)+' 处出题停顿'+(w.terminal?' · 末题结束直接结算':'')+'</p>';
 if(!w.reliable)h+='<p class="warn">部分停顿为估算，请核对开口和续播时间。</p>';
 h+='<details open><summary>出题与续播时间（秒）</summary>前一栏是老师说完的时间，后一栏是继续讲课的时间。';
 w.cues.slice(0,-1).forEach((a,i)=>{
 h+='<div class="fileRow"><span>'+L[l]+(i+1)+' '+lesson[l][i].kind+'</span>'+field('wait',i,a.wait)+field('end',i,a.end)+'</div>'
 });h+='</details>'
 }else{
 h+='<details '+(n?'open':'')+'><summary>按片段替换与校准</summary><div>可单独替换任意一条。秒数是这条片里老师说完最后一个字的时间。橙色表示需要核对。</div>';
 ids.forEach(id=>{
 let a=dict[id];h+='<div class="fileRow"><code>'+id+'</code><span>'+esc(clipLabel[id])+
 (a?'<small class="fine '+(a.reliable?'':'bad')+'">'+(a.reliable?'已识别':'待核对')+' · '+a.end.toFixed(1)+' 秒</small>':'')+'</span>'+
 (a?field('wait',id,a.wait):'')+'<button data-do="files" data-mode="'+id+'">'+(a?'换片':builtInClips.has(id)?'换内置片':'选择')+'</button>'+
 (a?'<button class="xclip" aria-label="移除 '+id+'" data-do="drop" data-id="'+id+'">'+icon('close')+'</button>':'')+'</div>'
 });
 h+='</details>'
 }
 h+='<p style="margin:10px 0">推荐 MP4（H.264 + AAC）。导入视频仅保存在当前浏览器，不上传。未替换的片段保留内置视频或静帧，字幕照常显示。</p>';
 manage.innerHTML=h;manage.querySelectorAll('input,button').forEach(x=>x.disabled=busy)
}
function field(name,i,value){return '<input type="number" aria-label="'+i+(name==='wait'?'出题秒数':'续播秒数')+'" min="0" step="0.05" data-field="'+name+'" data-key="'+i+'" value="'+value.toFixed(2)+'">'}
function getDuration(url){
 return new Promise((ok,fail)=>{
 const el=document.createElement('video');el.preload='metadata';el.muted=true;el.playsInline=true;
 let timeout=setTimeout(()=>done(),12000);
 const done=d=>{clearTimeout(timeout);el.onloadedmetadata=el.onerror=null;el.removeAttribute('src');el.load();
 if(Number.isFinite(d)&&d>.2)ok(d);else fail(new Error('无法读取视频'))};
 el.onloadedmetadata=()=>done(el.duration);el.onerror=()=>done();el.src=url
 })
}
async function readVideo(file,id,l){
 let url=URL.createObjectURL(file);
 try{
 let end=await getDuration(url),whole=id==='whole',data;
 try{data=whole?await analysePauses(file,l):await analyseClip(file)}
 catch{data=whole?guessPauses(end,l):{wait:end,reliable:false}}
 if(whole){
 if(!data.cues||data.cues.length!==fileMap[l].length||!data.cues.every(c=>c.start<c.end&&c.wait>=c.start&&c.end>=c.wait&&c.end<=end+.3))data=guessPauses(end,l);
 if(!data.cues.every(c=>c.start<c.end&&c.wait>=c.start&&c.end>=c.wait))throw Error('时长不足')
 return {...data,url,file,end}
 }
 return {...data,wait:Math.min(end,data.wait),end,file,url}
 }catch(e){URL.revokeObjectURL(url);throw e}
}
function fileCode(name){
 const match=name.match(/(A)[ _-]?(\d{1,2})(?:[ _-]?([ab]))?(?![a-z0-9])/i);
 return match?match[1].toUpperCase()+n2(Number(match[2]))+(match[3]||'').toLowerCase():''
}
async function processFiles(files){
 if(!files.length||busy)return;
 busy=true;notice='正在读取视频…';drawSettings();
 let l=chosen,ids=importCodes(l),bad=[],success=0,check=0;let seen=new Set();
 for(let file of files){
 let id=inputMode==='clips'?fileCode(file.name):inputMode;
 if((id!=='whole'&&!ids.includes(id))||seen.has(id)){bad.push(file.name);continue}
 $('report').textContent='正在检查 '+file.name+' 的静音区间…';
 try{
 let x=await readVideo(file,id,l);seen.add(id);

 if(id==='whole'||media[l].whole)clearSet(l);
 if(media[l][id])URL.revokeObjectURL(media[l][id].url);
 media[l][id]=x;success++;dirty=true;if(!x.reliable)check++
 }catch(e){bad.push(file.name)}
 }
 if(success)await saveMedia(l);
 let partial=fileMap[l].filter(ids=>ids.some(id=>media[l][id])).flat().filter(id=>!builtInClips.has(id)&&!media[l][id]);
 notice=(success?'已接入 '+success+' 条视频。':'')+(check?(inputMode==='whole'?'请核对停顿时间。':check+' 条短片的结束时间需核对。'):'')+(partial.length?'同题还缺 '+partial.join('、')+'，暂用内置视频。':'')+(bad.length?'未导入 '+bad.join('、')+'。请检查关卡、编号和视频格式。':'');
 busy=false;drawSettings()
}
$('files').addEventListener('change',()=>{let f=[...$('files').files];$('files').value='';processFiles(f)});
config.addEventListener('click',async e=>{
 let b=e.target.closest('[data-do]');if(!b||busy)return;
 let a=b.dataset.do,l=chosen;
 if(a==='loadErr')$('errFiles').click();
 if(a==='configClose')config.close();
 if(a==='files'){inputMode=b.dataset.mode;$('files').multiple=inputMode==='clips';$('files').click()}
 if(a==='drop'||a==='resetMedia'){
 if(a==='drop'){let id=b.dataset.id;URL.revokeObjectURL(media[l][id].url);delete media[l][id]}
 else clearSet(l);
 dirty=true;notice=a==='drop'?'已移除本机替换片段。':'本关已恢复默认素材。';drawSettings();await saveMedia(l)
 }
})
manage.addEventListener('change',async e=>{
 let b=e.target;
 if(!b.dataset.field)return;
 let key=b.dataset.key,field=b.dataset.field,l=chosen,d=media[l],n=b.valueAsNumber,ok=false;
 if(d.whole){
 let list=d.whole.cues,i=Number(key),x=list[i],after=list[i+1];
 if(field==='split'&&n>x.start&&n<after.wait){x.wait=x.end=after.start=n;ok=true}
 if(field==='wait'&&n>x.start&&n<=x.end){x.wait=n;ok=true}
 if(field==='end'&&n>=x.wait&&n<after.wait){x.end=after.start=n;ok=true}
 }else if(n>.1&&n<=d[key].end+.005){d[key].wait=Math.min(n,d[key].end);d[key].reliable=true;ok=true}
 if(ok){notice='已更新停顿。';dirty=true;await saveMedia(l)}else notice='请填写有效的片内秒数，出题应早于续播。';
 if(!ok)drawSettings();else $('report').textContent=notice
})
function openLessonLink(){
 const tour=/^#v2(?:-(store|portal|[1-6]))?$/i.exec(location.hash);
 if(tour){closeMenu();trip.home(tour[1]?.toLowerCase());return}
 const lessonStart=/^#A([1-9]\d?)-play$/i.exec(location.hash);
 if(lessonStart&&Number(lessonStart[1])<=lesson[0].length){
  closeMenu();if(level===1)stop();level=0;buildTrack();
  const i=Number(lessonStart[1])-1;
  goTo(track.findIndex(r=>r.i===i),0,true,true);return
 }
 const target=/^#(A)([1-9]\d?)$/i.exec(location.hash);
 if(!target){change(0);return}
 closeMenu();if(level===1)stop();level=0;
 const i=Number(target[2])-1;
 if(i>=steps()){home(level);return}
 buildTrack();
 const p=track.findLastIndex(r=>r.i===i);
 if(p<0){home(level);return}
 goTo(p,Math.max(0,track[p].dur-.06),true,false);ask(true)
}
openLessonLink();
window.addEventListener('hashchange',openLessonLink);
(async()=>{
 try{
 let all=[await transaction('get',0)];
 all.forEach((data,l)=>{if(data&&!Object.keys(media[l]).length)for(let [key,x] of Object.entries(data)){
  if(!l&&![...importCodes(0),'whole'].includes(key))continue;
  media[l][key]={...x,url:URL.createObjectURL(x.file)}
 }});
 if(level!==1&&!config.open&&Object.keys(media[level]).length){
   if(phase==='intro')home(level);
   else if(/^#A[1-9]\d?(-play)?$/i.test(location.hash)&&(phase==='ask'||(phase==='play'&&paused&&nowPos===0)))openLessonLink()
  }
 }catch{storageOK=false}
})();
