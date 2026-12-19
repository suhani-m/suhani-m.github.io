// Original character acting; native scene controls and dragging stay operable.
(() => {
  const hero = document.querySelector('.cinematic-hero');
  const toys = [...hero.querySelectorAll('.hero-object')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const timers = new Map();
  const note = document.querySelector('#character-note');
  const messages = {finops:['Big questions.','Useful answers.'],rag:['Connecting dots.','Keeping knowledge moving.'],color:['A fresh perspective.','A little more color.']};
  let frame;
  const canMove = () => !reduce.matches && !hero.classList.contains('scene-paused');
  const reset = () => {
    if (frame) cancelAnimationFrame(frame);
    toys.forEach(toy => ['--toy-x','--toy-y','--gaze-x','--gaze-y'].forEach(key => toy.style.removeProperty(key)));
    hero.style.removeProperty('--light-x');hero.style.removeProperty('--light-y');
    toys.forEach(toy => toy.classList.remove('is-delighted'));
    timers.forEach(clearTimeout);timers.clear();
  };
  hero.addEventListener('pointermove', event => {
    if (!canMove() || !fine.matches) return;
    if (frame) cancelAnimationFrame(frame);
    const x = event.clientX, y = event.clientY;
    frame = requestAnimationFrame(() => {
      const area = hero.getBoundingClientRect();
      hero.style.setProperty('--light-x',`${(x-area.left)/area.width*100}%`);
      hero.style.setProperty('--light-y',`${(y-area.top)/area.height*100}%`);
      toys.forEach(toy => {
        if (toy.classList.contains('dragging')) return;
        const box = toy.getBoundingClientRect();
        const dx=x-box.left-box.width/2,dy=y-box.top-box.height/2;
        toy.style.setProperty('--toy-y',`${Math.max(-15,Math.min(15,dx/45))}deg`);
        toy.style.setProperty('--toy-x',`${Math.max(-10,Math.min(10,-dy/50))}deg`);
        toy.style.setProperty('--gaze-x',`${Math.max(-5,Math.min(5,dx/75))}px`);
        toy.style.setProperty('--gaze-y',`${Math.max(-4,Math.min(4,dy/75))}px`);
      });
    });
  }, {passive:true});
  toys.forEach(toy => {
    let start, moved=false;
    toy.addEventListener('pointerdown', event => {start={x:event.clientX,y:event.clientY};moved=false;});
    toy.addEventListener('pointermove', event => {if(start && Math.abs(start.x-event.clientX)+Math.abs(start.y-event.clientY)>7)moved=true;});
    toy.addEventListener('pointerup', () => {start=undefined;});
    toy.addEventListener('pointercancel', () => {start=undefined;moved=true;});
    toy.addEventListener('click',event => {
      if(event.detail!==0 && moved)return;
      const lines=messages[toy.dataset.heroMode];
      note.replaceChildren(document.createTextNode(lines[0]),document.createElement('br'),document.createTextNode(lines[1]));
      if(!canMove())return;
      clearTimeout(timers.get(toy));
      toy.classList.remove('is-delighted');
      // Restart a finite greeting after each deliberate click or keyboard activation.
      void toy.offsetWidth;
      toy.classList.add('is-delighted');
      timers.set(toy,setTimeout(()=>{toy.classList.remove('is-delighted');timers.delete(toy);},950));
    });
  });
  hero.addEventListener('pointerleave',reset);
  document.querySelector('.motion-toggle').addEventListener('click',reset);
  reduce.addEventListener('change',reset);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
})();
