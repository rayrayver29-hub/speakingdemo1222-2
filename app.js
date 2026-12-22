"use strict";
const $=id=>document.getElementById(id), $$=s=>Array.from(document.querySelectorAll(s));
const icons={
 play:'<path d="M6 3.9v16.2a1 1 0 001.6.85l13-8.1a1 1 0 000-1.7l-13-8.1A1 1 0 006 3.9Z" stroke="none" fill="currentColor"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/>',
 volume:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8a5.7 5.7 0 010 8m3-11a10 10 0 010 14"/>',
 replay:'<path d="M4 4v6h6M4 10a8.3 8.3 0 118 10.5 8.5 8.5 0 01-7-3.7"/>',
 sliders:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.4"/><circle cx="15" cy="17" r="2.4"/>',
 focus:'<path d="M4 9V5a1 1 0 011-1h4m6 0h4a1 1 0 011 1v4m0 6v4a1 1 0 01-1 1h-4m-6 0H5a1 1 0 01-1-1v-4"/>',
 bag:'<path d="M5 7h14l2 13a1 1 0 01-1 1H4a1 1 0 01-1-1L5 7Z"/><path d="M9 10V6a3 3 0 016 0v4"/>',
 check:'<path d="M4 12l5 5L20 6" stroke-width="2.5"/>',
 close:'<path d="M6 6l12 12M6 18L18 6"/>',
 skip:'<path d="M4 6l8 6-8 6M12 6l8 6-8 6"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0014 0v-2m-7 9v3m-3 0h6"/>',
 pick:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
 book:'<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6v14"/>',
 swap:'<path d="M3 8h17l-4-4M21 16H4l4 4"/>',
 chat:'<path d="M21 12a9 9 0 01-13 8l-5 1 1-5a9 9 0 1117-4zm-13-1h.1m4 0h.1m4 0h.1"/>',
 pin:'<path d="M20 10c0 5.8-8 12-8 12S4 15.8 4 10a8 8 0 1116 0Z"/><circle cx="12" cy="10" r="2.7"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5"/>',
 wave:'<path d="M3 10v5m4.5-9v12M12 3v18m4.5-14v10M21 9v6" stroke-width="2.5"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
 video:'<rect x="2" y="5" width="14" height="14" rx="3"/><path d="M16 10l6-4v12l-6-4"/>'
};
function icon(name){return '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none">'+icons[name]+'</svg>'}
$$('[data-ico]').forEach(n=>n.innerHTML=icon(n.dataset.ico));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const phone='Is this compatible with my phone?',tablet='Is this compatible with my tablet?',system='Is this compatible with my operating system?';
const lesson=[
[
 {name:'compatible',kind:'跟读单词',ans:'compatible',cn:'兼容的 · 能一起用的',sound:'A01-compatible',tip:'第二个音节 PAT 读重一些。'},
 {name:'哪根线能用？',kind:'点选实物',type:'scene',scene:'A03',key:0,ok:'这根白线和手机兼容。',tip:'看看两块屏幕，哪台手机正在充电？'},
 {name:'compatible with my phone',kind:'短语跟读',ans:'compatible with my phone',cn:'和我的手机兼容',sound:'phone'},
 {name:'tablet',kind:'跟读单词',ans:'tablet',cn:'平板电脑',sound:'word2'},
 {name:'找出平板电脑',kind:'点选实物',type:'scene',scene:'A07',key:2,ok:'对，tablet 就是平板电脑。',tip:'再找一找，哪一台是平板电脑？'},
 {name:'和我的平板兼容',kind:'短语替换',type:'swap',ans:'compatible with my tablet',cn:'和我的平板兼容',mask:'compatible with <span class="blank"></span>',sound:'A8',missing:'my tablet'},
 {name:'operating system',kind:'跟读单词',ans:'operating system',cn:'操作系统',sound:'word3'},
 {name:'找到系统信息',kind:'点选实物',type:'scene',scene:'A10',key:0,ok:'Android 12 就是这台手机的操作系统。',tip:'看两块屏幕，哪一台显示的是系统信息？'},
 {name:'和我的操作系统兼容',kind:'挖空口翻',type:'swap',ans:'compatible with my operating system',cn:'和我的操作系统兼容',mask:'compatible with my <span class="blank"></span>',sound:'A9'},
 {name:'这个和我的手机兼容吗？',kind:'整句跟读',group:0,ans:phone,cn:'这个和我的手机兼容吗？',sound:'phone-question'}
]];
const mainDirections=$('instructions').textContent,voiceDirections=$('voiceHelp').textContent;
let level=0,index=0,phase='intro',muted=false,paused=false,helped=false,reveal=false,rec=false,typing=false;
let earned=[new Map()],active=0,token=0,timer=0,tipTimer=0,loopID=0,part=0,parts=[],lastCap='',closing=false;
const movies=[$('v0'),$('v1')],voice=new Audio(),board=$('board'),panel=$('panel'),media=[{}],L=['A'],lev=['第一关'],names=['学词和搭配 · 整句跟读'];
const step=()=>lesson[level][index],steps=()=>lesson[level].length,vid=()=>movies[active],page=()=>parts[part],size=()=>steps();
const n2=n=>('0'+n).slice(-2);
const mediaUrl=s=>window.embedded?.[s]||s;
function tip(t){$('tip').textContent=t;$('tip').hidden=false;clearTimeout(tipTimer);tipTimer=setTimeout(()=>$('tip').hidden=true,2400)}
let voiceTimer=0,voiceRun=0;
function cancelVoice(){
 ++voiceRun;clearTimeout(voiceTimer);voice.pause();voice.onended=voice.onplaying=voice.onerror=null;
}
function say(id,rate=1){
 if(!id)return;
 if(phase==='play'&&!paused)toggle();
 cancelVoice();
 const run=voiceRun;
 const url=mediaUrl(id+'.mp3');
 if(phase==='ask'&&!typing){playingModel=true;syncRecording()}
 if(voice.getAttribute('src')!==url||voice.error)voice.src=url;
 else voice.currentTime=0;
 voice.playbackRate=rate;
 const done=failed=>{
  if(run!==voiceRun)return;
  cancelVoice();finishModel();reflectReplay();
  if(failed)tip('示范暂时没能播放，可以再点一次')
 };
 voice.onended=()=>done(false);
 voice.onerror=()=>done(true);
 voice.onplaying=()=>{
  if(run!==voiceRun)return;
  clearTimeout(voiceTimer);
  voiceTimer=setTimeout(()=>done(true),2000+1000*(voice.duration||5)/rate)
 };
 voiceTimer=setTimeout(()=>done(true),4500);
 voice.play().catch(()=>done(true))
}
const transport=$('transport'),slider=$('slider'),poster=$('poster');
let track=[],wholeLength=0,nowPos=0,clockStart=0,sequence=0,transportTimer=0,sliding=false,resumeDrag=false,currentImage='';
let speed=1;
function resetClock(){clockStart=performance.now()-nowPos*1000/speed}
function rateMenu(open){
 $('speeds').hidden=!open;
 $('speed').setAttribute('aria-expanded',String(open))
}
function setSpeed(rate){
 if(![1,1.25,1.5,2].includes(rate))return;
 speed=rate;
 resetClock();
 for(const el of movies){
  el.defaultPlaybackRate=rate;el.playbackRate=rate;el.preservesPitch=true
 }
 const value=rate+'x';
 $('speed').textContent=value;
 $('speed').setAttribute('aria-label','播放倍速 '+value);
 $$('#speeds button').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.rate===rate)));
 rateMenu(false)
}
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#speeds,#speed'))rateMenu(false)
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('speeds').hidden){e.stopImmediatePropagation();rateMenu(false);$('speed').focus()}
});
const stamp=x=>Math.floor(x/60)+':'+n2(Math.floor(x%60));
const cachePics={};
// Reuse the actual playback element for a card's audio.
function preloadModel(number){
 const q=lesson[level][number];
 if(!q?.sound||!voice.paused||playingModel)return;
 const src=mediaUrl(q.sound+'.mp3');
 if(voice.getAttribute('src')===src)return;
 voice.preload='auto';voice.src=src
}
function buildTrack(){
 let dict=media[level],w=dict.whole;track=[];wholeLength=0;
 fileMap[level].forEach((codes,slot)=>{
  const i=slot;
  const endPart=i===steps();
  if(endPart&&w?.terminal)return;
  const pure=endPart;
  const sequence=codes;
  for(const key of (w?[codes[0]]:sequence)){
   const imported=dict[key],base=builtInClips.has(key)&&!w&&!imported;
   const clip=w?w.cues[slot]:imported||null;
   const captions=(w?codes:[key]).flatMap(k=>{
    let rows=timeline[k];
    return rows.map((row,n)=>({row,k,n}))
   });
   const normal=captions.reduce((s,t)=>s+t.row[0],0);
   const range=base?builtInRange[key]:clip;
   const start=range?.start??0,end=range?.end??normal,wait=range?.wait??end;
   const inBetween=!w&&key!==sequence.at(-1),video=w?.url||imported?.url||(base?filmURL(key):'');
   const dur=Math.max(.04,(w?(pure?end:wait):range?Math.min(end,wait+(endPart?.65:pure||inBetween?.18:0)):end)-start);
   let clock=0;const words=captions.map(({row:[len,txt],k,n})=>{let at=clock;clock+=len;return {at:at*dur/normal,txt,k,n}});
   track.push({key,i,video,pure,inBetween,words,start,dur,wait,end,at:wholeLength,picture:frames[key]||key+'.jpg',custom:!!clip,settle:!!range?.settle,freeze:true});
   wholeLength+=dur
  }
 });
 slider.max=wholeLength;$('total').textContent=stamp(Math.ceil(wholeLength));
}
function updateRail(){
 trip.shell(level===1);
 if(level===1){trip.rail();return}
 const locked=!level&&phase!=='intro'&&phase!=='finish'&&(step()?.type==='scene'||!!step()?.mask);
 const cnNames=lesson[0].map(q=>q.type||q.group!=null?q.name:q.cn.split(' · ')[0]);
 $$('.tabs button').forEach((n,i)=>n.setAttribute('aria-selected',i===level));
 $('items').innerHTML=lesson[level].map((q,i)=>{
   const curr=index===i&&!closing,done=earned[level].has(i);
   return '<button class="item '+(curr?'current ':'')+(done?'done':'')+'" data-do="step" data-i="'+i+'" '+(curr?'aria-current="step"':'')+'><span class="num">'+(done?icon('check'):L[level]+(i+1))+'</span><span class="name">'+(locked?cnNames[i]:q.name)+'</span><small>'+q.kind+'</small></button>'
 }).join('');
 $('instructions').textContent=mainDirections;$('voiceHelp').textContent=voiceDirections;
 if(!level&&media[0].whole)$('mediaLabel').textContent='已导入整关视频';
 if(!level&&!media[0].whole){
  const loaded=fileMap[0].flat().filter(id=>media[0][id]).length;
  $('mediaLabel').textContent='第一关 · 10 道题 · '+(loaded?('已接入 '+loaded+' / 15 段视频'):'15 段真人视频');
 }
 $('label').textContent=lev[level]+' · '+names[level];
 const completed=100*earned[0].size/steps();
 $('meter').firstChild.style.width=completed+'%';
 $('meter').setAttribute('aria-valuenow',Math.round(completed));
 $('pause').innerHTML=icon(paused?'play':'pause');$('pause').setAttribute('aria-label',paused?'继续播放':'暂停');
}
function show(what){
 if(!level)$('stage').dataset.v8='';else delete $('stage').dataset.v8;
 if(what!=='play')setDetails8('');

 // Only the teaching video carries notes. Clear them before the card enters.
 if(level||what!=='play')placeNote('');
 $('stage').dataset.state=what;
 $('start').hidden=what!=='intro';$('lesson').hidden=what!=='play';panel.hidden=what!=='ask';$('finish').hidden=what!=='finish';transport.hidden=what!=='play';
 if(what!=='play'){rateMenu(false);clearTimeout(transportTimer);transport.classList.remove('on')}
}
function controls(){
 if(phase!=='play')return;
 clearTimeout(transportTimer);transport.classList.add('on');
 if(!paused&&!sliding)transportTimer=setTimeout(()=>transport.classList.remove('on'),2200)
}
function picture(name){
 if(!level&&name)$('stage').style.setProperty('--still8','url("'+name+'")');

 if(currentImage!==name){poster.src=cachePics[name]?.src||mediaUrl(name);currentImage=name}
 poster.hidden=false;movies.forEach(v=>v.classList.remove('front'))
}
function home(l=level){
 if(l===1){trip.home();return}
 stop();level=0;index=0;closing=false;phase='intro';buildTrack();show('intro');picture(frames.A01a);warmStill(frames.A01b);
 $('start').innerHTML='<button class="go" data-do="begin">开始上课</button>';
 updateRail();const first=track[0],v=vid(),t=token;
 if(first.video){
  const item=clipPool.get(first.video,true);
  const ready=src=>{
   if(!src||token!==t||phase!=='intro')return;
   setMovie(v,first,0,src);
   if(first.custom){
    const showFirst=()=>{if(token===t&&phase==='intro'){v.classList.add('front');poster.hidden=true}};
    if(v.readyState>=2)showFirst();else v.addEventListener('loadeddata',showFirst,{once:true})
   }
  };
  if(item.src)ready(item.src);else item.ready.then(ready)
 }
}
function stop(keepCaption=false){
 touches8.clear();setDetails8(''); 

 if(level===1)trip.resetScene();
 clearMovieBinding();restartMovie=false;sliding=false;resetCoach();
 ++token;clearTimeout(timer);clearTimeout(transportTimer);cancelAnimationFrame(loopID);stopRec();movies.forEach(v=>v.pause());paused=false;
 $('tip').hidden=true;clearTimeout(tipTimer);if(!keepCaption){lastCap='';board.innerHTML=''}reveal=false;helped=false;
}
function setMovie(v,r,offset,url){
 if(v.dataset.key!==r.video||v.getAttribute('src')!==url||v.error){
  v.dataset.key=r.video;v.src=url;v.load()
 }
 v.defaultPlaybackRate=speed;v.playbackRate=speed;v.preservesPitch=true;
 if(v.ended||Math.abs(v.currentTime-r.start-offset)>.025)v.currentTime=r.start+offset
}
function start(i=0,openControls=true){
 if(level===1){trip.start(i,openControls);return}
 buildTrack();

 const p=track.findIndex(x=>x.i===i);if(p<0){complete();return}
 goTo(p,0,false,openControls)
}
function goTo(p,offset,stay,openControls=false){
 const before=false;
 const carry=track[p].retry||helped&&phase==='play'&&index===track[p].i;
 const keepControls=phase==='play'&&transport.classList.contains('on');
 // A14a and A14b are one explanation. Keep its board and subtitle
 // in place until the incoming frame is ready, also on a seek.
 const keepQuestion=!level&&phase==='play'&&!noteEl.hidden&&
  noteEl.dataset.family==='wholePhone'&&hasPhoneBoard(track[p],offset);
 stop(keepQuestion);helped=carry;
 part=p;parts=track;let r=page();index=r.i;lastTimeDraw=-1;
 closing=index===steps();phase='play';paused=stay;
 nowPos=Math.min(Math.max(0,offset),r.dur);resetClock();
 show('play');updateRail();board.classList.toggle('continuous',before);
 if((openControls&&!level)||stay||keepControls)controls();
 if(!level&&!r.retry){
  if(r.video&&!r.custom){
   warmStill(frame8(r.key));
   if(!r.pure&&!closing)warmStill(frame8((r.inBetween?track[p+1].key:r.key)+'_end'))
  }
 }
 if(level===1)trip.enter(r);
 if(r.video){
  if(!level&&!r.retry){
   rim8Key='';syncRim8(r);
   if(!r.custom&&cut8[r.key])warmStill(frame8(r.key+'_end'))
  }
  if(!keepQuestion)placeNote('');
  timeUI(r.at+nowPos);openClip(r,nowPos);return
 }
 if(level!==1)picture(r.picture);paint();warmSuccessor(r);
 if(!paused)loopID=requestAnimationFrame(tick)
}
function playVideo(){
 if(moviePending||sliding||paused)return;
 const v=vid(),t=token;
 if(phase==='play')watchProgress();
 v.play().catch(e=>{
  if(t!==token||v!==vid()||paused||sliding||phase!=='play')return;
  if(e.name==='AbortError'&&!v.paused)return;
  showVideoProblem(e.name==='NotAllowedError')
 })
}
let lastTimeDraw=-1,lastStamp='';
function timeUI(sec){
 const label=stamp(sec);
 if(label!==lastStamp){$('now').textContent=label;lastStamp=label}
 if(!sliding&&Math.abs(sec-lastTimeDraw)<.066&&sec<wholeLength-.02)return;
 lastTimeDraw=sec;
 if(!sliding)slider.value=sec;
 slider.style.setProperty('--played',Math.min(100,sec/wholeLength*100).toFixed(2)+'%')
}
let currentDetail8='';
// Match the blurred margins to the current shot, including after seeking.
const cut8={A03:1.125,A04:3.125,A09:3.75};
let rim8Key='';
function syncRim8(r){
 const key=r.key+(!r.custom&&nowPos>=cut8[r.key]?'_end':'');
 if(rim8Key===key)return;
 rim8Key=key;
 $('stage').style.setProperty('--still8','url("'+frame8(key)+'")')
}
const detail8=$('detail8');
const resize8=new ResizeObserver(()=>{
 const w=Math.min($('stage').clientWidth,$('stage').clientHeight*9/16);
 detail8.style.width=w+'px';detail8.style.height=(w*16/9)+'px';
 const pad=Math.max(0,($('stage').clientHeight-w*16/9)*.5);
 $('stage').style.setProperty('--rim8',pad+'px')
});
resize8.observe($('stage'));
function setDetails8(id){
 if(id===currentDetail8)return;
 currentDetail8=id;detail8.dataset.shot=id;
 detail8.innerHTML=id==='A03_end'||id==='A04'?'<span>正在充电</span><span>此配件不受支持</span>':''
}
const noteEl=$('note'),film=noteEl.closest('.film');
// Keep the first row steady above the subtitles and playback controls.
function positionNote(){
 if(noteEl.hidden||level)return;
 const h=film.clientHeight, gap=Math.round(film.clientWidth*.034);
 const limit=$('lesson').offsetTop-gap-noteEl.offsetHeight;
 const target=Math.round(h*.66);
 noteEl.style.top=Math.max(0,Math.min(target,limit))+'px';
 noteEl.style.visibility=limit<0?'hidden':'';
}
const noteLayout=new ResizeObserver(positionNote);
for(const el of [film,noteEl,$('lesson')])noteLayout.observe(el);
let noteText='';
function hasPhoneBoard(r,offset){
 const w=r.words.filter(w=>w.at<=Math.max(0,offset)).at(-1);
 const key=w&&timeline[w.k]?.[w.n]?.[2];
 return key==='wholePhone'||key==='wholePhoneFocus'
}
function placeNote(key){
 if(!panel.hidden)key='';
 if(key===noteText)return;
 noteText=key;noteEl.hidden=!key;
 // Preserve the actual sentence / model row while emphasis changes below it.
 const family=key==='wholePhoneFocus'?'wholePhone':key==='iPad'||key.startsWith('tablet')&&!key.includes('Pair')?'devices':key.replace(/PairNext$/,'Pair');
 if(family!==noteEl.dataset.family){
  noteEl.replaceChildren();noteEl.dataset.family=family;
  if(!key)return;
  const el=document.createElement('div');
  el.className='inkNote';
  if(key==='compatibleIntro'){
   el.classList.add('introWord');
   el.innerHTML='<strong>compatible</strong><span lang="zh-CN">兼容的</span>';
  }else if(key==='stressCompatible'){
   el.classList.add('stressNote');
   el.innerHTML='com-<strong>PAT</strong>-i-ble';
  }else if(family==='devices'){
   el.classList.add('deviceNote');
   el.innerHTML='<div><span>iPad</span><span lang="zh-CN">特指苹果平板</span></div><div class="tabletLine"><span>tablet</span><span lang="zh-CN">泛指所有平板</span></div><div class="syllabic"><strong>tab</strong> + let</div>';
  }else if(key==='osParts'){
   el.classList.add('syllables');el.innerHTML='<span class="beat">operating</span><i></i><span>system</span>'
  }else if(family==='wholePhone'){
   el.classList.add('wholePhone');
   el.innerHTML=esc(phone).replace(/^Is this/,'<strong>Is this</strong>');

  }else if(family==='phonePair'||family==='tabletPair'){
   const phoneExample=family==='phonePair';
   const model=phoneExample?'my phone':'my tablet';
   const meaning=phoneExample?'和我的<strong>手机</strong>兼容':'和我的<strong>平板</strong>兼容';
   const prompt=phoneExample?'和我的<strong>平板</strong>兼容':'和我的<strong>操作系统</strong>兼容';
   el.classList.add('pairNote');
   el.innerHTML='<div class="modelLine"><span>compatible with</span><span class="replace8">'+model+'</span><span lang="zh-CN">'+meaning+'</span></div><div class="nextLine"><span></span><span class="replace8">'+(phoneExample?'my tablet':'')+'</span><span lang="zh-CN" class="osMean">'+prompt+'</span></div>';
  }else if(key==='A is compatible with B.'){
   el.classList.add('sentenceNote');
   el.innerHTML=esc(key).replace('compatible with','<b>compatible with</b>');
  }else{
   el.innerHTML=esc(key).replace(/\bwith\b/,'<b>with</b>');
  }
  noteEl.append(el);
 }
 noteEl.classList.toggle('focusOpening',key==='wholePhoneFocus');
 noteEl.classList.toggle('showTablet',family==='devices'&&key!=='iPad');
 noteEl.classList.toggle('showTabParts',key==='tabletParts'||key==='tabletStress');
 noteEl.classList.toggle('heavyTab',key==='tabletStress');
 noteEl.classList.toggle('showNext',key.endsWith('PairNext'));
 positionNote()
}
function paint(){
 const r=page();timeUI(r.at+nowPos);
 let which=0;r.words.forEach((w,n)=>{if(nowPos>=w.at)which=n});
 const word=r.words[which];
 if(level===1){trip.draw(r,word);return}
 const s=word.txt;
 if(!level){
  const row=timeline[word.k]?.[word.n];
  if(!r.retry){
   syncRim8(r);
   const overlayKey=word.k==='A03'&&nowPos>=r.dur*.582?'A03_end':word.k==='A04'&&nowPos<(r.custom?r.dur*.204:cut8.A04)?'A04':'';
   setDetails8(overlayKey)
  }
  let note=row?.[2]||'';
  if(word.k==='E01')note=nowPos<.77?'compatibleIntro':'stressCompatible';
  if(r.video&&!r.custom&&!r.retry){
   // The board can change mid-caption as the teacher reaches the key word.
   if(word.k==='A05'&&nowPos<6.5)note='';
   if(word.k==='A04'&&word.n===3&&nowPos<7.45)note='compatible';
   if(word.k==='A06'&&word.n===4&&nowPos<6.68)note='tablet';
   if(word.k==='A12'&&word.n===1&&nowPos<3.86)note='tabletPair';
   if(word.k==='A14b'&&word.n===2&&nowPos<3.69)note='wholePhone';
   if(word.k==='A13'&&word.n===2&&nowPos<3.45)note='';
  }
  placeNote(note);
 }
 if(!s&&lastCap){board.replaceChildren();lastCap=''}else if(lastCap!==s){
  const caption=document.createElement('div');caption.className='caption';caption.textContent=s;
  board.replaceChildren(caption);lastCap=s;
 }
}
function tick(){
 if(paused||sliding||moviePending)return;
 const r=page(),v=vid();if(!r)return;
 if(phase==='play'){
  if(r.video&&(v.seeking||v.readyState<2&&!v.ended)){loopID=requestAnimationFrame(tick);return}
  nowPos=Math.max(0,Math.min(r.dur,r.video?v.currentTime-r.start:(performance.now()-clockStart)*speed/1000));
  paint();
  if(nowPos>=r.dur-.014||(r.video&&v.ended)){
   if(level===1){trip.cueEnd(r);return}
   if(closing){complete();return}
   if(r.inBetween||r.pure){
    if(r.pure)earned[level].set(index,'view');
    goTo(part+1,0,false);return
   }
   ask();return
  }
 }else if(phase==='ask'||phase==='ok'){
  if(!r.video||r.freeze||r.settle||r.end-r.wait<=.6)return;
  if(v.currentTime>=Math.min(r.end-.1,r.wait+3.7)||v.ended){
   v.currentTime=r.wait+.065;if(v.paused)playVideo()
  }
 }else return;
 loopID=requestAnimationFrame(tick)
}
function toggle(){
 if(phase==='intro'){start(0);return}
 if(phase!=='play'||sliding)return;
 if(paused&&restartMovie){
  clipPool.forget(page().video);goTo(part,nowPos,false,true);return
 }
 paused=!paused;updateRail();controls();cancelAnimationFrame(loopID);
 if(paused){hideBuffer();vid().pause()}
 else if(moviePending){showBufferSoon();return}
 else{
  voice.pause();resetClock();playVideo();
  loopID=requestAnimationFrame(tick)
 }
}
function atTime(sec,hold=paused){
 if(phase!=='play')return;
 const clamped=Math.max(0,Math.min(wholeLength-.015,sec));let dest=0;
 for(let j=0;j<track.length;j++)if(track[j].at<=clamped)dest=j;
 let target=clamped-track[dest].at;
 goTo(dest,target,hold,true)
}
function jump(sec){if(phase==='play')atTime(page().at+nowPos+sec)}
function skip(){
 if(phase!=='play')return;
 if(level===1){trip.skip();return}
 if(closing){complete();return}
 if(page().pure){earned[level].set(index,'view');start(index+1);return}
 if(page().inBetween){let p=part;while(track[p].inBetween)p++;goTo(p,0,true)}
 ask(true)
}
function ask(jumpToEnd=false){
 hideBuffer();
 cancelAnimationFrame(loopID);paused=false;phase='ask';let r=page(),v=vid();
 if(r.video&&!moviePending){
  v.muted=true;
  if(r.retry){
   v.pause();
   if(jumpToEnd&&v.readyState>=1)v.currentTime=Math.max(0,r.end-.07)
  }else if(r.freeze){
   if(jumpToEnd&&v.readyState>=1)v.currentTime=Math.max(r.start,r.wait-.07);
   v.pause()
  }else{
   if(jumpToEnd||v.currentTime<r.wait-.12)v.currentTime=Math.min(r.wait+.05,r.end-.05);
   if(r.settle){if(v.paused&&!v.ended)playVideo()}
   else if(r.end-r.wait>.6){if(v.paused)playVideo()}else v.pause()
  }
 }
 if(!r.custom&&!r.retry&&r.video&&(jumpToEnd||step()?.type==='scene')){
  clearMovieBinding();v.pause();picture(frame8(r.key+'_end'))
 }else if(step()?.type==='scene'){
  clearMovieBinding();v.pause();picture(frame8(step().scene+'_end'))
 }
 show('ask');updateRail();preloadModel(index);renderAsk();
 if(!r.retry&&!moviePending)warmFeedback();
 if(r.video&&!r.freeze&&r.end-r.wait>.6)loopID=requestAnimationFrame(tick)
}
function scrubStart(){
 if(sliding||phase!=='play')return;
 hideBuffer();resumeDrag=!paused;sliding=true;vid().pause();cancelAnimationFrame(loopID);controls()
}
slider.addEventListener('pointerdown',scrubStart);
slider.addEventListener('input',()=>{
 scrubStart();
 timeUI(Number(slider.value))
});
function scrubEnd(){
 if(!sliding)return;
 sliding=false;atTime(Number(slider.value),!resumeDrag)
}
slider.addEventListener('change',scrubEnd);slider.addEventListener('pointercancel',scrubEnd);slider.addEventListener('pointerup',scrubEnd);slider.addEventListener('blur',scrubEnd);slider.addEventListener('lostpointercapture',scrubEnd);
$('stage').addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&phase==='play')controls()});
document.addEventListener('keydown',e=>{
 if(phase!=='play'||$('config').open||$('rail').classList.contains('open')||e.target.matches('input:not([type=range]),textarea')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();jump(e.key==='ArrowRight'?5:-5)}
 if(e.code==='Space'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();toggle()}
},true);

// Quiet mode follows the learner across questions, but each task has its own response.
const isListening=q=>typing&&!!q?.sound&&!q.type;
const isFilling=q=>typing&&(q?.type==='swap'||q?.type==='chat');
const missingWords=q=>q.missing??q.ans.split('my ').at(-1).replace(/\?$/,'');
function taskTitle(q){
 if(isListening(q))return '再听一遍';
 if(isFilling(q))return '填入缺失部分';
 return q.type==='pick'?'选择正确表达':q.type==='swap'||q.type==='chat'?'读出完整表达':'跟读这个表达'
}
function reflectReplay(){
 const next=$('listenNext');
 if(!next)return;
 const playing=!voice.paused&&!voice.ended&&!voice.error;
 panel.classList.toggle('listening',playing);
 next.disabled=playing;
 next.textContent=playing?'播放中…':'继续';
}
for(const event of ['playing','ended','pause','error','emptied'])voice.addEventListener(event,reflectReplay);
function startReplay(){
 if(phase!=='ask'||!isListening(step()))return;
 say(step().sound);
 reflectReplay()
}
function speakButton(){
 return '<button type="button" data-do="listen" class="pronounce" aria-label="播放发音">'+icon('volume')+'</button>'
}
function questionHtml(q,good=false){
 if(q.type==='pick'){
  return '<div class="target cn">'+esc(q.ask)+'</div>'+(!good&&!typing?'<div class="choiceHint">说出英文答案，或直接点选</div>':'')
 }
 if(isFilling(q)&&!good){
  if(q.type==='swap'&&q.missing)return '<div class="target long fillLine">'+q.mask+'</div><div class="mean">'+esc(q.cn)+'</div>';
  const lead=q.type==='chat'?'Is this compatible with<br>':'compatible with ';
  const gap='<span class="unit">my <span class="blank"></span>'+(q.type==='chat'?'?':'')+'</span>';
  return '<div class="target long fillLine">'+lead+gap+'</div><div class="mean">'+esc(q.cn)+'</div>'
 }
 let cn=q.type==='chat'&&!good&&!reveal;
 let txt=cn?q.cn:(!reveal&&!good&&q.mask?q.mask:q.ans);
 if(!cn&&q.group!=null&&txt.includes('compatible with ')){
   const tail='my phone';
   if(txt.startsWith('Is this'))txt='Is this compatible with<br><span class="unit">'+tail+'?</span>';
   else txt='compatible with<br><span class="unit">'+tail+'</span>';
 }
 if((good||reveal)&&q.type==='swap')txt=q.ans.replace(missingWords(q),'<em>'+missingWords(q)+'</em>');
 if(good&&isFilling(q)&&q.type==='chat')txt=txt.replace(missingWords(q),'<em>'+missingWords(q)+'</em>');
 let style=cn?'cn':txt.replace(/<[^>]+>/g,'').length>21?'long':txt.length>13?'mid':'';
 if(!level&&index===2)style+=' phonePhrase';
 if(!level&&q.group!=null)style+=' storeQuestion';
 const sound=!!q.sound&&!good&&!cn&&(!q.mask||reveal||q.group!=null);
 return '<div class="reading'+(q.sound&&!q.type?' spoken':'')+'"><div class="target '+style+'">'+txt+'</div>'+(sound?speakButton():'')+'</div>'+(cn?'':'<div class="mean">'+q.cn+'</div>')
}
function renderAsk(message=''){
 if(level===1){trip.panel();return}
 const q=step(),good=phase==='ok',isChoice=q.type==='pick',useKeys=isFilling(q)&&!good,listenOnly=isListening(q);

 if(q.type==='scene'){touches8.render(q.scene,good,message);return}
 panel.className=good?'correct':'';
 let top='<div class="row panelTop"><span class="typeTitle">'+(good?icon('check')+(listenOnly?'已完成':'回答正确'):taskTitle(q))+'</span><span class="spacer"></span>';
 if(good)top+='<div class="coin"><i>◆</i>铜板 +1</div>';
 else top+='<button class="quiet" type="button" data-do="type" role="switch" aria-checked="'+typing+'">现在不方便开口<span class="track" aria-hidden="true"></span></button>';
 let h=top+'</div><div id="question">'+questionHtml(q,good)+'</div>';
 if(message)h+='<div class="feedback" role="status">'+esc(message)+'</div>';
 if(!good&&!listenOnly)h+='<div id="retryMessage" class="retryMessage" role="status" aria-live="polite" hidden></div>';
 const fail=good?'':'<button class="fail" type="button" data-do="simWrong">模拟答错</button>';
 if(isChoice){
  h+='<div class="choice '+(index===6?'full':'')+'">'+q.options.map((s,i)=>'<button '+(good?'disabled':'')+' class="'+(good&&i===q.key?'right':'')+'" data-do="choose" data-i="'+i+'">'+s+'</button>').join('')+'</div>';
  if(!good)h+=typing?'<div class="auxRow">'+fail+'</div>':recordTools('',fail);
 }else if(listenOnly){
  h+=good?'<div class="listenDone">'+icon('check')+'</div>':'<button type="button" id="listenNext" data-do="listenNext" class="go">继续</button>';
 }else if(useKeys){
  h+='<form id="typeForm"><input autocomplete="off" autocapitalize="off" spellcheck="false" id="typed" lang="en" enterkeyhint="send" placeholder="只输入空白处的英文" aria-label="填入缺失部分"><button class="primary" type="submit">提交</button></form><div class="auxRow">'+fail+'</div>';
 }else if(good&&isFilling(q)){
  h+='<div class="listenDone">'+icon('check')+'</div>';
 }else{
  const hint=!good&&(q.mask||q.type==='chat')?'<button data-do="help" class="assist">'+icon('eye')+(reveal?'收起提示':q.type==='swap'?'看提示':'看整句')+'</button>':'';
  h+=good?'<div class="tools"><button class="mic" disabled aria-label="回答正确">'+icon('check')+'</button></div>':recordTools(hint,fail);
 }
 panel.removeAttribute('data-direct');
 panel.dataset.item=String(index);
 panel.innerHTML=h;syncRecording();
 if(listenOnly&&!good)startReplay();
 if(useKeys){
  const form=$('typeForm'),field=$('typed');
  form.onsubmit=e=>{e.preventDefault();grade(field.value)};
  field.value=draft;
  field.oninput=()=>{draft=field.value;clearInlineError()};
  field.focus({preventScroll:true})
 }
}
function choose(i){if(phase!=='ask')return;let q=step();if(i===q.key)reward();else if(q.type==='scene')touches8.render(q.scene,false,q.tip,i);else coachWrong(i)}
function grade(val){
 const q=step();
 if(phase!=='ask'||!isFilling(q))return;
 if(!val.trim()){$('typed').focus();return}
 const typed=val.trim().toLowerCase().replace(/\s+/g,' ').replace(/[?.!。！？]+$/,'').trim();
 if(level===1){trip.submit(typed);return}
 if(typed===missingWords(q)){reward();return}
 coachWrong()
}
function reward(){
 if(phase!=='ask')return;
 if(level===1){trip.answer(true);return}
 const q=step();stopRec();voice.pause();phase='ok';earned[level].set(index,isListening(q)?'listen':helped||isFilling(q)?'help':'ok');
 renderAsk(q.ok||'');updateRail();
 timer=setTimeout(()=>{
  if(index+1<steps()||!media[level].whole?.terminal)start(index+1,false);
  else complete()
 },q.type==='scene'?1450:q.type==='pick'?1250:q.type==='chat'?1050:level||q.group!=null?800:970)
}
function complete(){
 stop();phase='finish';closing=true;show('finish');updateRail();
 warmMovie('trip/B00.mp4');
 const report='compatible with ...';
 const models=['compatible with my phone','compatible with my tablet','compatible with my operating system'];
 $('finish').innerHTML='<div class="loc">'+icon('check')+lev[level]+' · 练习回顾</div><h2>和......兼容</h2><p>'+report+'</p><div class="review">'+models.map((x,i)=>'<button data-do="review" data-i="'+i+'">'+icon('volume')+x+'</button>').join('')+'</div><button class="go" data-do="toStore">进入第二关 · 进店实战</button><button class="link" data-do="restart">重练本关</button>'
}
// The demo simulates speech. A deliberate stop represents a correct oral
// answer. Time spent reading the options can never award a point.
let playingModel=false;
function recordTools(hint,fail){
 const wave='<span class="soundWave" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
 return '<div class="tools">'+hint+'<div class="recordGroup">'+wave+
  '<button type="button" class="mic" aria-label="结束录音" id="mic" data-do="mic">'+icon('stop')+'</button>'+
  wave+'<span class="recStatus" id="recStatus" role="status"></span></div>'+fail+'</div>'
}
function syncRecording(){
 const mic=$('mic');
 rec=!!(mic&&phase==='ask'&&!typing&&!playingModel&&!document.hidden&&!$('config').open&&!$('rail').classList.contains('open'));
 panel.classList.toggle('rec',rec);
 if(!mic)return;
 mic.disabled=!rec;
 $('recStatus').textContent=rec?'录音中 · 点按结束':playingModel?'示范播放中':'录音已暂停';
}
function stopRec(){
 cancelVoice();rec=false;playingModel=false;
 panel.classList.remove('rec');
 if($('mic')){$('mic').disabled=true;$('recStatus').textContent='录音已暂停'}
}
function finishModel(){
 if(!playingModel)return;
 playingModel=false;syncRecording()
}

function endRec(){
 if(!rec||phase!=='ask'||typing)return;
 if(step().type==='pick')choose(step().key);
 else reward()
}
let overlayResume=false;
function menu(open){
 if(open){
 if(!document.body.classList.contains('focus')&&innerWidth>799){const el=document.querySelector('.item.current')||$('items');el.scrollIntoView({behavior:'smooth',block:'nearest'});el.focus({preventScroll:true});tip('可在左侧目录切换环节');return}
 if(phase==='ask'){stopRec();voice.pause()}
 overlayResume=phase==='play'&&!paused;if(overlayResume)toggle()
 }
 $('rail').classList.toggle('open',open);$('shade').hidden=!open;
 if(!open&&phase==='ask')syncRecording()
}
function closeMenu(resume=false){
 const restore=$('rail').classList.contains('open')&&overlayResume;
 menu(false);overlayResume=false;if(resume&&restore&&paused)toggle()
}
function change(l){
 closeMenu();
 const hash=l===1?'#v2':'';
 if(location.hash!==hash){try{history.replaceState(null,'',location.pathname+location.search+hash)}catch{}}
 home(l===1?1:0)
}
function restart(){if(level===1){closeMenu();trip.begin();return}wrongThisRun[level].clear();earned[level].clear();closeMenu();start(0)}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b||b.disabled)return;
 const a=b.dataset.do,n=Number(b.dataset.i);
 if(a==='toStore'){change(1);return}
 if(level===1&&trip.handle(a,n))return;
 if(a==='toggle')toggle();
 if(a==='surface'){
  if(phase==='intro')start(0);
  else if(phase==='play'){if(paused)toggle();else if(transport.classList.contains('on'))transport.classList.remove('on');else controls()}
 }
 if(a==='back')jump(-5);
 if(a==='forward')jump(5);
 if(a==='begin')start(0);
 if(a==='speed')rateMenu($('speeds').hidden);
 if(a==='rate'){setSpeed(+b.dataset.rate);$('speed').focus({preventScroll:true})}
 if(a==='skip')skip();
 if(a==='menu')menu(true);
 if(a==='close')closeMenu(true);
 if(a==='settings')openSettings();
 if(a==='focus'){closeMenu();document.body.classList.toggle('focus');if(document.body.classList.contains('focus'))tip('按 Esc 退出专注模式')}
 if(a==='level'){change(n);return}
 if(a==='step'){closeMenu();start(n,false)}
 if(a==='word')say('A01-compatible');
 
 if(a==='choose')choose(n);
 if(a==='simWrong')coachWrong();
 if(a==='type'&&phase==='ask'&&step()?.type!=='scene'){
  stopRec();voice.pause();reveal=false;typing=!typing;renderAsk()
 }
 if(a==='mic'&&!b.disabled)endRec()
 if(a==='help'&&phase==='ask'&&!typing){helped=true;reveal=!reveal;renderAsk()}
 if(a==='listen'&&phase==='ask'){if(!level)helped=true;if(isListening(step()))startReplay();else say(step().sound)}
 if(a==='listenNext'&&phase==='ask'&&isListening(step()))reward();
 if(a==='review')say(['phone','A8','A9'][n]);
 if(a==='restart')restart();
 if(a==='leaveFocus'){document.body.classList.remove('focus');closeMenu(true)}
})
document.addEventListener('keydown',e=>{
 if($('config').open||e.target.matches('input, textarea'))return;
 if(e.key==='Escape'){if($('rail').classList.contains('open'))closeMenu(true);else document.body.classList.remove('focus')}
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&!e.repeat){e.preventDefault();if(phase==='ask')endRec();else toggle()}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(sliding){resumeDrag=false;scrubEnd()}if(phase==='play'&&!paused)toggle();stopRec();voice.pause()}else if(phase==='ask')syncRecording()})


// Lift the card above the on-screen keyboard on phones using the visual viewport.
function fitAnswerCard(){
 const vp=window.visualViewport;
 const gap=vp?Math.max(0,innerHeight-vp.height-vp.offsetTop):0;
 panel.style.setProperty('--ime',gap+'px');
 panel.style.setProperty('--vheight',(vp?.height||innerHeight)+'px')
}
window.visualViewport?.addEventListener('resize',fitAnswerCard);
window.visualViewport?.addEventListener('scroll',fitAnswerCard);
fitAnswerCard();
