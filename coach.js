'use strict';
// Each question may play one correction per run, including after a skip or seek.
const wrongThisRun=lesson.map(()=>new Set());
const errFiles={};
const feedbackId=(l,i)=>'E'+L[l]+n2(i+1);
const canCoach=q=>!!q&&(q.type==='pick'||(!q.type&&!!q.sound));
const eligibleFeedback=new Set(lesson.flatMap((questions,l)=>
 questions.flatMap((q,i)=>!l&&canCoach(q)?[feedbackId(l,i)]:[])));
let draft='';
function resetCoach(){
 draft='';
}
function firstClip(){
 const q=step();
 if(!canCoach(q)||isListening(q)||wrongThisRun[level].has(index))return null;
 const id=feedbackId(level,index);
 return errFiles[id]||feedbackClips[id]
}
function warmFeedback(){
 const clip=firstClip();
 if(clip&&!clip.url&&!navigator.connection?.saveData)clipPool.get(filmURL(clip.key))
}
function playFeedback(clip){
 const {key,duration:dur,cues}=clip;
 const words=cues.map(([at,txt],n)=>({at,txt,k:key,n}));
 // A correction has its own seek bar. start() rebuilds the regular track.
 track=[{key,i:index,video:clip.url||filmURL(key),words,start:0,at:0,dur,wait:dur,end:dur,
  retry:true,pure:false,inBetween:false,freeze:true}];
 wholeLength=dur;slider.max=dur;$('total').textContent=stamp(Math.ceil(dur));
 goTo(0,0,false,false)
}
function retryUnavailable(){
 if(phase!=='play'||!page()?.retry)return;
 clearMovieBinding();cancelAnimationFrame(loopID);vid().pause();paused=false;phase='ask';
 show('ask');updateRail();renderAsk();inlineError()
}
function clearInlineError(){
 const status=$('retryMessage');
 if(status){status.hidden=true;status.textContent=''}
 panel.querySelector('.choice .wrong')?.classList.remove('wrong');
 const field=$('typed');
 if(field){field.removeAttribute('aria-invalid');field.removeAttribute('aria-describedby')}
}
function inlineError(option){
 const q=step(),status=$('retryMessage');
 if(!status)return;
 clearInlineError();
 let text='还没读对，再读一次吧';
 if(q.type==='pick'){
  const wrong=option??q.options.findIndex((_,i)=>i!==q.key);
  panel.querySelectorAll('.choice button')[wrong]?.classList.add('wrong');
  text=typing?'选错了，再选一次吧':'再试一次吧，可以说或点选'
 }else if(isFilling(q)){
  text='填得不对，再试一次吧'
 }else if(q.type==='swap'||q.type==='chat'){
  text='还没说对，再说一次吧'
 }
 status.textContent=text;status.hidden=false;
 // Repeat only the small status animation when the same answer is tried again.
 for(const effect of status.getAnimations?.()||[]){effect.currentTime=0}
 if(isFilling(q)){
  const field=$('typed');
  field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby','retryMessage');
  field.focus({preventScroll:true});field.select()
 }
}
function coachWrong(option){
 if(phase!=='ask'||!step()||isListening(step()))return;
 if(level){trip.answer(false);return}
 const clip=firstClip();
 wrongThisRun[level].add(index);
 voice.pause();vid().pause();cancelAnimationFrame(loopID);
 stopRec()
 if(clip){playFeedback(clip);return}
 // Keep the current form, hint and input focus. Never award or reveal on a miss.
 syncRecording();inlineError(option)
}
$('errFiles').onchange=async e=>{
 const files=Array.from(e.target.files);e.target.value='';
 let count=0;
 for(const file of files){
  const fileKey=file.name.split('.')[0].toUpperCase();
  const id=Object.keys(feedbackClips).find(k=>feedbackClips[k].key===fileKey)||fileKey;
  if(!eligibleFeedback.has(id))continue;
  const url=URL.createObjectURL(file);
  try{
   const duration=await getDuration(url),base=feedbackClips[id];
   const cues=base?base.cues.map(([at,txt])=>[duration*at/base.duration,txt]):[[0,'']];
   if(errFiles[id])URL.revokeObjectURL(errFiles[id].url);
   errFiles[id]={url,duration,key:base?.key||id,cues};count++
  }catch{URL.revokeObjectURL(url)}
 }
 notice='已载入 '+count+' 条答错短片。'+(count<files.length?'其余请核对编号和格式，仅支持跟读和选择题。':'');drawSettings()
};
