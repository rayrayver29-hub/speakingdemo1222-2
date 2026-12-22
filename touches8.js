'use strict';
// Coordinates below are percentages of each uncropped 9:16 still.
const touches8=(()=>{
 const scenes={
  A03:{ask:'哪根线是 <b lang="en">compatible</b> 的？',key:0,
   done:'白线和这部手机兼容。',choices:[
    ['左侧手机和白色数据线',7,24,42,47,29,68],
    ['右侧手机和灰色数据线',51,24,42,47,71.5,68]
   ]},
  A07:{ask:'哪个是 <b lang="en">tablet</b>？',key:2,
   done:'对，tablet 就是平板电脑。',choices:[
    ['左侧的白色数据线',3,47,23,21,15,67],
    ['中间的黑色手机',26,44,22,24,37,67],
    ['右侧的银色平板电脑',50,38,47,36,73,67]
   ]},
  A10:{ask:'哪台手机显示了 <b lang="en">operating system</b> 的信息？',key:0,
   done:'operating system 就是操作系统。',choices:[
    ['左侧显示 Android 12 的手机',6,26,43,49,28,70],
    ['右侧显示风景照的手机',51,26,43,49,70,70]
   ]}
 };
 const film=document.querySelector('#stage .film'),card=document.getElementById('panel');
 let overlay,scene,observer;
 function clear(){
  observer?.disconnect();observer=null;overlay?.remove();overlay=null;scene=null;
  film.classList.remove('t8scene');
  if(card.classList.contains('t8card')){
   card.classList.remove('t8card','correct','t8retry','t8compact');card.replaceChildren()
  }
 }
 function mount(id){
  clear();scene=id;
  film.classList.add('t8scene');
  overlay=document.createElement('div');
  overlay.className='t8frame';
  overlay.dataset.scene=id;
  overlay.setAttribute('role','group');
  overlay.setAttribute('aria-labelledby','t8question');
  film.insertBefore(overlay,card);
  const fit=()=>{
   if(!overlay)return;
   const width=Math.min(film.clientWidth,film.clientHeight*9/16);
   overlay.style.width=width+'px';
   overlay.style.height=width*16/9+'px';
   card.classList.toggle('t8compact',film.clientHeight<530);
  };
  fit();observer=new ResizeObserver(fit);observer.observe(film);
  if(id==='A03'){
   overlay.innerHTML='<span class="t8screen" aria-hidden="true">正在充电</span><span class="t8screen" aria-hidden="true">此配件不受支持</span>';
  }
  scenes[id].choices.forEach(([label,x,y,w,h,px,py],i)=>{
   const btn=document.createElement('button');
   btn.type='button';btn.className='t8target';
   btn.dataset.do='choose';btn.dataset.i=String(i);
   btn.setAttribute('aria-label',label+(id==='A03'?(i?'，此配件不受支持':'，正在充电'):''));
   btn.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%';
   const dot=document.createElement('span');
   dot.className='t8dot';dot.setAttribute('aria-hidden','true');
   dot.style.left=(px-x)*100/w+'%';dot.style.top=(py-y)*100/h+'%';
   btn.appendChild(dot);
   // Downward extensions cover the curved real cables, including the plugs.
   if(id==='A03'){
    const cord=document.createElement('span');cord.className='t8cord';btn.appendChild(cord)
   }
   overlay.appendChild(btn)
  })
 }
 function render(id,good=false,message='',wrongIndex){
  const info=scenes[id];if(!info){clear();return}
  if(scene!==id||!overlay?.isConnected)mount(id);
  const retry=!good&&(!!message||wrongIndex!=null);
  card.hidden=false;
  card.removeAttribute('data-direct');card.removeAttribute('data-item');
  card.className='t8card'+(good?' correct':retry?' t8retry':'')+(film.clientHeight<530?' t8compact':'');
  overlay.querySelectorAll('.t8target').forEach((btn,i)=>{
   const right=good&&i===info.key,miss=retry&&wrongIndex!=null&&i===Number(wrongIndex);
   btn.disabled=good;
   btn.classList.toggle('t8yes',right);btn.classList.toggle('t8no',miss);
   btn.querySelector('.t8dot').textContent=right?'✓':miss?'×':''
  });
  const title=good?'回答正确':retry?'再选一次':'点选画面中的物品';
  card.innerHTML='<div class="t8head"><span>'+title+'</span>'+
   (good?'<div class="coin"><i>◆</i>铜板 +1</div>':'')+
   '</div><div id="t8question" class="t8question" role="status" aria-live="polite"></div>';
  const text=card.querySelector('.t8question');
  if(good||retry)text.textContent=message||(good?info.done:'再看一眼，点选画面中的物品。');
  else text.innerHTML=info.ask;
 }
 return {render,clear}
})();
