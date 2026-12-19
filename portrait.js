// A hero character anchored beside the name, with gentle in-place reactions.
(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(hover:hover) and (pointer:fine)');
 const hero=document.querySelector('.cinematic-hero');
 const portrait=hero.querySelector('.portrait-hero');
 const layers=[...portrait.querySelectorAll('.portrait-wave')];
 const otherPortraits=[...document.querySelectorAll('.suhani-portrait:not(.portrait-hero)')];
 let frame,poseTimer,pending,pose='wave',layerIndex=0,lastChange=0;
 const paused=()=>hero.classList.contains('scene-paused');
 function changePose(next,instant=false){
  if(next===pose)return;
  pose=next;portrait.dataset.pose=next;lastChange=performance.now();
  if(instant){layers.forEach(layer=>layer.dataset.pose=next);return;}
  layerIndex=1-layerIndex;layers[layerIndex].dataset.pose=next;
  layers.forEach((layer,index)=>layer.classList.toggle('is-visible',index===layerIndex));
 }
 function requestPose(next){
  if(reduced.matches||paused())return;
  if(next===pose){clearTimeout(poseTimer);pending=undefined;return;}
  if(next===pending)return;
  clearTimeout(poseTimer);pending=next;
  poseTimer=setTimeout(()=>{pending=undefined;if(!reduced.matches&&!paused())changePose(next);},Math.max(160,420-(performance.now()-lastChange)));
 }
 function react(x,y){
  if(reduced.matches||paused())return;
  const box=portrait.getBoundingClientRect(),dx=x-box.left-box.width/2,dy=y-box.top-box.height/2;
  const slope=dy<0?Math.abs(dy)/Math.max(1,Math.abs(dx)):0;
  requestPose((pose==='up'?slope>1.05:slope>1.6)?'up':dx<0?'left':'right');
  portrait.style.setProperty('--hero-character-lean',`${Math.max(-2,Math.min(2,dx/300))}deg`);
 }
 const reset=()=>{
  clearTimeout(poseTimer);pending=undefined;
  if(frame)cancelAnimationFrame(frame);
  portrait.style.removeProperty('--hero-character-lean');
  changePose('wave',reduced.matches||paused());
  otherPortraits.forEach(el=>['--portrait-x','--portrait-y','--portrait-angle'].forEach(key=>el.style.removeProperty(key)));
 };
 hero.addEventListener('pointermove',event=>{
  if(!fine.matches||event.pointerType!=='mouse'||paused())return;
  if(frame)cancelAnimationFrame(frame);
  const x=event.clientX,y=event.clientY;frame=requestAnimationFrame(()=>react(x,y));
 },{passive:true});
 hero.addEventListener('focusin',event=>{const b=event.target.getBoundingClientRect();react(b.left+b.width/2,b.top+b.height/2);});
 hero.querySelectorAll('.hero-object').forEach(button=>button.addEventListener('click',()=>{const b=button.getBoundingClientRect();react(b.left+b.width/2,b.top+b.height/2);}));
 hero.addEventListener('pointerleave',reset);
 // Avoid displaying a second floating character while the hero copy is visible.
 function setHeroVisible(visible){
  if(document.body.classList.contains('hero-character-visible')===visible)return;
  document.body.classList.toggle('hero-character-visible',visible);
  document.dispatchEvent(new CustomEvent('portfolio:herocharacter'));
 }
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>setHeroVisible(entries[0].isIntersecting),{threshold:0}).observe(portrait);
 otherPortraits.forEach(p=>{
  p.closest('section').addEventListener('pointermove',event=>{
   if(reduced.matches||!fine.matches||paused())return;
   if(frame)cancelAnimationFrame(frame);
   const x=event.clientX,y=event.clientY;
   frame=requestAnimationFrame(()=>{const b=p.getBoundingClientRect();p.style.setProperty('--portrait-angle',`${Math.max(-3,Math.min(3,(x-b.left-b.width/2)/120))}deg`);});
  },{passive:true});
 });
 reduced.addEventListener('change',reset);
 document.querySelector('.motion-toggle').addEventListener('click',reset);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
})();
