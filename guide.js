// A floating guide with a three-CSS-inch exclusion zone around the viewer's focus.
(() => {
 const guide=document.querySelector('.character-guide');
 const toggle=document.querySelector('.guide-toggle');
 const caption=guide.querySelector('.guide-caption');
 const layers=[...guide.querySelectorAll('.guide-art')];
 const media=matchMedia('(min-width:900px) and (hover:hover) and (pointer:fine)');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const motion=document.querySelector('.motion-toggle');
 const hero=document.querySelector('.cinematic-hero');
 const selector='.project-card, .hero-object, .flow-step, .filters button, .header nav a, .hero-actions a, .contact-actions a, .contact-actions button, .contact-links a';
 const focusSelector='a,button,input,label,h1,h2,h3,p,.project-visual,.project-meta,.tags';
 const MIN_DISTANCE=3*96, BUFFER=44, MARGIN=20;
 let hidden=false,active,candidate,pose='wave',pendingPose,poseTimer,targetTimer;
 let frame,lastTime=0,currentLean=0,desiredLean=0,layerIndex=0,lastChange=0;
 let current={x:innerWidth-174,y:innerHeight-248},destination={...current};
 let point={x:innerWidth/2,y:innerHeight/2},focusRect,started=false,safeSince=0;
 let obstacles=[],obstacleTime=-Infinity;
 function textBoxes(element){
  const boxes=[],walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
  let node;
  while((node=walker.nextNode())){
   if(!node.textContent.trim())continue;
   const range=document.createRange();range.selectNodeContents(node);
   boxes.push(...range.getClientRects());
  }
  return boxes;
 }
 function focusBox(element){
  const el=element?.closest(focusSelector);
  if(!el)return undefined;
  if(!el.matches('h1,h2,h3,p,label'))return el.getBoundingClientRect();
  const boxes=textBoxes(el).filter(b=>b.width&&b.height);
  if(!boxes.length)return el.getBoundingClientRect();
  return {left:Math.min(...boxes.map(b=>b.left)),right:Math.max(...boxes.map(b=>b.right)),top:Math.min(...boxes.map(b=>b.top)),bottom:Math.max(...boxes.map(b=>b.bottom))};
 }
 function refreshObstacles(force=false){
  if(!force&&performance.now()-obstacleTime<120)return;
  obstacleTime=performance.now();
  obstacles=[...document.querySelectorAll('h1,h2,h3,p,a,button,label,.project-visual,.project-meta,.tags')]
   .filter(el=>!el.closest('.character-guide,dialog,.header'))
   .flatMap(el=>el.matches('h1,h2,h3,p,label')?textBoxes(el):[el.getBoundingClientRect()])
   .filter(b=>b.width>0&&b.height>0&&b.bottom>0&&b.top<innerHeight);
 }
 try{hidden=localStorage.getItem('suhani-guide-hidden')==='true';}catch{}
 const paused=()=>hero.classList.contains('scene-paused');
 const available=()=>media.matches&&!hidden&&!document.hidden&&!document.body.classList.contains('hero-character-visible');
 const clearTarget=()=>{active?.classList.remove('guide-target');active=undefined;};
 const cancelPose=()=>{clearTimeout(poseTimer);pendingPose=undefined;};
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 function showPose(next,instant=false){
  if(pose===next)return;
  pose=next;guide.dataset.pose=next;lastChange=performance.now();
  if(instant){layers.forEach(layer=>layer.dataset.pose=next);return;}
  layerIndex=1-layerIndex;layers[layerIndex].dataset.pose=next;
  layers.forEach((layer,index)=>layer.classList.toggle('is-visible',index===layerIndex));
 }
 function requestPose(next){
  if(reduced.matches||!available()||paused())return;
  if(next===pose){cancelPose();return;}
  if(next===pendingPose)return;
  cancelPose();pendingPose=next;
  poseTimer=setTimeout(()=>{pendingPose=undefined;if(available()&&!paused())showPose(next);},Math.max(180,460-(performance.now()-lastChange)));
 }
 function bounds(position){return {left:position.x,top:position.y,right:position.x+154,bottom:position.y+228};}
 function cursorGap(position){
  const b=bounds(position);
  return Math.hypot(Math.max(b.left-point.x,point.x-b.right,0),Math.max(b.top-point.y,point.y-b.bottom,0));
 }
 function safe(position,distance=MIN_DISTANCE+10){
  const b=bounds(position),headerBottom=document.querySelector('.header').getBoundingClientRect().bottom;
  if(b.left<MARGIN-1||b.right>innerWidth-MARGIN+1||b.top<Math.max(MARGIN,headerBottom+12)-1||b.bottom>innerHeight-MARGIN+1)return false;
  if(cursorGap(position)<distance)return false;
  if(focusRect&&!(b.right<focusRect.left-18||b.left>focusRect.right+18||b.bottom<focusRect.top-18||b.top>focusRect.bottom+18))return false;
  return !obstacles.some(o=>b.right>o.left-6&&b.left<o.right+6&&b.bottom>o.top-6&&b.top<o.bottom+6);
 }
 function plan(){
  const top=Math.max(MARGIN,document.querySelector('.header').getBoundingClientRect().bottom+12);
  const maxX=innerWidth-154-MARGIN,maxY=innerHeight-228-MARGIN;
  if(maxX<MARGIN||maxY<top)return undefined;
  const side=current.x+77>=point.x?1:-1;
  const ideal={x:side>0?point.x+MIN_DISTANCE+BUFFER:point.x-MIN_DISTANCE-BUFFER-154,y:point.y-114};
  const options=[ideal,{x:point.x-MIN_DISTANCE-BUFFER-154,y:point.y-114},{x:point.x+MIN_DISTANCE+BUFFER,y:point.y-114},{x:point.x-77,y:point.y-MIN_DISTANCE-BUFFER-228},{x:point.x-77,y:point.y+MIN_DISTANCE+BUFFER},current];
  for(const x of [MARGIN,(MARGIN+maxX)/2,maxX])for(const y of [top,(top+maxY)/2,maxY])options.push({x,y});
  for(let i=0;i<16;i++){const a=i*Math.PI/8;options.push({x:point.x+Math.cos(a)*480-77,y:point.y+Math.sin(a)*480-114});}
  const possible=options.map(p=>({x:clamp(p.x,MARGIN,maxX),y:clamp(p.y,top,maxY)})).filter(p=>safe(p,MIN_DISTANCE+BUFFER));
  // When space is limited, honor the minimum even if the comfort buffer won't fit.
  const choices=possible.length?possible:options.map(p=>({x:clamp(p.x,MARGIN,maxX),y:clamp(p.y,top,maxY)})).filter(p=>safe(p));
  const score=p=>Math.hypot(p.x-ideal.x,p.y-ideal.y)+.35*Math.hypot(p.x-current.x,p.y-current.y);
  return choices.sort((a,b)=>score(a)-score(b))[0];
 }
 function render(now){
  frame=undefined;
  if(!available()){guide.classList.remove('is-ready');return;}
  const dt=lastTime?Math.min(40,now-lastTime):16;lastTime=now;
  if(destination&&!paused()){
   const ease=reduced.matches?1:1-Math.exp(-dt/180);
   current.x+=(destination.x-current.x)*ease;current.y+=(destination.y-current.y)*ease;
   currentLean+=(desiredLean-currentLean)*ease;
  }
  guide.style.transform=`translate3d(${current.x.toFixed(2)}px,${current.y.toFixed(2)}px,0)`;
  guide.style.setProperty('--guide-lean',`${currentLean.toFixed(3)}deg`);
  // If the pointer jumps into the safety zone, hide during the relocation rather
  // than ever travel visibly across the area the viewer is trying to read.
  const clear=!!destination&&safe(current);
  if(!clear){safeSince=0;guide.classList.remove('is-ready');}
  else {if(!safeSince)safeSince=now;if(now-safeSince>=100)guide.classList.add('is-ready');}
  if(!paused()&&destination&&(Math.hypot(current.x-destination.x,current.y-destination.y)>.1||Math.abs(currentLean-desiredLean)>.015||(clear&&now-safeSince<100)))frame=requestAnimationFrame(render);
  else lastTime=0;
 }
 function schedule(){if(!frame){lastTime=0;frame=requestAnimationFrame(render);}}
 function attend(x,y,element){
  refreshObstacles();point={x,y};focusRect=focusBox(element);
  if(!available())return;
  destination=plan();
  if(!started&&destination){current={...destination};started=true;}
  if(destination&&!paused()){
   const dx=x-destination.x-77,dy=y-destination.y-77;
   const slope=dy<0?Math.abs(dy)/Math.max(1,Math.abs(dx)):0;
   requestPose(element?.closest('#contact')?'wave':(pose==='up'?slope>1.05:slope>1.65)?'up':dx<0?'left':'right');
   desiredLean=reduced.matches?0:clamp(dx/280,-2.2,2.2);
  }
  if(!safe(current)){safeSince=0;guide.classList.remove('is-ready');}
  schedule();
 }
 function select(target){
  clearTarget();active=target;
  if(!target){caption.textContent='Take a look around.';return;}
  target.classList.add('guide-target');
  caption.textContent=target.closest('.project-card')?.querySelector('h3')?.textContent||(target.closest('#contact')?'Let’s connect.':'Worth exploring.');
 }
 function queueTarget(target){
  if(candidate===target)return;
  candidate=target;clearTimeout(targetTimer);
  targetTimer=setTimeout(()=>{if(available()&&!paused())select(target);},target?130:500);
 }
 function reset(){
  clearTimeout(targetTimer);cancelPose();candidate=undefined;clearTarget();
  desiredLean=0;currentLean=0;guide.style.removeProperty('--guide-lean');
  guide.classList.toggle('guide-frozen',paused()||reduced.matches);
  showPose('wave',paused()||reduced.matches);caption.textContent='Take a look around.';
  if(available())schedule();else guide.classList.remove('is-ready');
 }
 function sync(){
  guide.classList.toggle('is-hidden',hidden);
  toggle.setAttribute('aria-expanded',String(!hidden));
  toggle.setAttribute('aria-label',hidden?'Show character guide':'Hide character guide');
  toggle.textContent=hidden?'Show guide':'Hide guide';
  refreshObstacles(true);destination=plan();if(!started&&destination){current={...destination};started=true;}reset();
 }
 document.addEventListener('pointermove',event=>{
  if(event.pointerType!=='mouse'||!available())return;
  const target=event.target.closest(selector);
  if(!paused())queueTarget(target);
  attend(event.clientX,event.clientY,event.target);
 },{passive:true});
 document.addEventListener('focusin',event=>{
  if(!available()||event.target===toggle)return;
  const target=event.target.closest(selector);
  clearTimeout(targetTimer);candidate=target;select(target);
  const b=event.target.getBoundingClientRect();attend(b.left+b.width/2,b.top+b.height/2,event.target);
 });
 toggle.addEventListener('click',()=>{hidden=!hidden;try{localStorage.setItem('suhani-guide-hidden',String(hidden));}catch{}sync();});
 document.addEventListener('portfolio:herocharacter',()=>{refreshObstacles(true);destination=plan();reset();});
 motion.addEventListener('click',reset);media.addEventListener('change',sync);reduced.addEventListener('change',reset);
 document.addEventListener('pointerleave',reset);document.addEventListener('visibilitychange',reset);
 addEventListener('scroll',()=>{
  if(!available())return;
  refreshObstacles(true);const element=document.elementFromPoint(point.x,point.y);
  attend(point.x,point.y,element);queueTarget(element?.closest(selector));
 },{passive:true});
 addEventListener('resize',()=>{refreshObstacles(true);destination=plan();if(!started&&destination){current={...destination};started=true;}reset();},{passive:true});
 sync();
})();
