/* One uninterrupted take. Stop on the returned portal, always respect pause. */
(() => {
 const clip=document.getElementById('ipad-film');
 const controls=document.querySelector('.transport');
 const play=controls.querySelector('button');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let visible=false, manualPause=false, pending=false;
 const quiet=()=>reduce.matches||navigator.connection?.saveData||!('IntersectionObserver'in window);
 const sync=()=>{
  const paused=clip.paused;
  play.classList.toggle('playing',!paused);
  play.querySelector('span').textContent=!paused?'Pause recording':clip.ended?'Replay recording':clip.currentTime>.05?'Resume recording':'Play recording';
 };
 const fallback=()=>{controls.hidden=true;clip.controls=true};
 const start=async(user)=>{
  if(pending||clip.error||document.hidden)return;
  pending=true;
  try{await clip.play()}catch(e){if(user&&e.name!=='AbortError')fallback()}
  finally{pending=false;sync()}
 };
 const toggle=()=>{
  if(!clip.paused){manualPause=true;clip.pause()}
  else{manualPause=false;start(true)}
 };
 const watch=()=>{
  if(!document.hidden&&(document.fullscreenElement===clip||clip.webkitDisplayingFullscreen))return;
  if(document.hidden||!visible){clip.pause();return}
  if(!manualPause&&!quiet()&&!clip.ended&&clip.paused&&!clip.controls)start(false)
 };
 if(clip&&!clip.error){
  clip.controls=false;clip.muted=true;controls.hidden=false;
  play.addEventListener('click',toggle);
  clip.addEventListener('click',()=>{if(!clip.controls)toggle()});
  for(const e of ['play','pause','ended'])clip.addEventListener(e,sync);
  clip.addEventListener('error',fallback);
  document.addEventListener('visibilitychange',watch);
  reduce.addEventListener('change',()=>{if(quiet())clip.pause();else watch()});
  if('IntersectionObserver'in window){
   new IntersectionObserver(([entry])=>{
     visible=entry.intersectionRatio>=.47;watch()
   },{threshold:[0,.47]}).observe(clip);
  }
 }
 const expand=controls.querySelector('.expand');
 if((clip.requestFullscreen&&document.fullscreenEnabled)||clip.webkitEnterFullscreen){
   expand.hidden=false;
   expand.addEventListener('click',async()=>{
     try{
       if(!clip.readyState){clip.preload='auto';clip.load()}
       clip.controls=true;
       if(clip.paused){manualPause=false;start(true)}
       if(clip.requestFullscreen&&document.fullscreenEnabled)await clip.requestFullscreen();
       else clip.webkitEnterFullscreen();
     } catch(e){clip.controls=true;expand.hidden=true;sync()}
   });
   const exit=()=>{
    if(!document.fullscreenElement&&!clip.webkitDisplayingFullscreen){
      clip.controls=false;manualPause=clip.paused;sync();if(!visible)clip.pause()
    }
   };
   document.addEventListener('fullscreenchange',exit);
   clip.addEventListener('webkitendfullscreen',exit);
 }
 const compact=matchMedia('(max-width:739px)');
 // Keep real, static footer headings on wide screens. Collapse only on phones.
 for(const section of document.querySelectorAll('.station .dest')){
   const header=section.querySelector('h2');
   const items=section.querySelector('div');
   const details=document.createElement('details');
   const title=document.createElement('summary');
   title.textContent=header.textContent;
   details.append(title);
   const align=()=>{
     if(compact.matches){
       if(section.contains(document.activeElement))details.open=true;
       details.append(items);
       section.replaceChildren(details);
     }else section.replaceChildren(header,items);
   };
   compact.addEventListener('change',align);align();
 }
 const art=document.querySelector('.pair-art');
 const pulse=art.querySelector('.signal');
 if(!quiet()&&pulse.animate){
   new IntersectionObserver(([entry],observer)=>{
     if(entry.intersectionRatio<.85||quiet())return;
     observer.disconnect();
     pulse.animate([{strokeDashoffset:'100px'},{strokeDashoffset:'-790px'}],{duration:1100,easing:'cubic-bezier(.38,0,.45,1)'})
   },{threshold:.85}).observe(art);
 }
})();
