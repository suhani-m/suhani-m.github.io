// Original particle scene and movable illustrations for Suhani's portfolio.
const sceneHero = document.querySelector('.cinematic-hero');
const sceneCanvas = document.querySelector('#particle-scene');
const sceneContext = sceneCanvas.getContext('2d');
const sceneObjects = [...document.querySelectorAll('[data-hero-mode]')];
const sceneMotionButton = document.querySelector('.motion-toggle');
const sceneResetButton = document.querySelector('.scene-reset');
const sceneReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const sceneTitles = {finops:'Agent systems', rag:'Data & retrieval', color:'Machine vision'};
let sceneMode = 'finops';
let sceneMotion = !sceneReducedMotion.matches;
let sceneVisible = true;
let sceneAnimationFrame;
let sceneLastFrame = 0;
let sceneClock = 0;
let sceneWidth = 0;
let sceneHeight = 0;
let sceneDpr = 1;
let sceneParticles = [];
const scenePointer = {x:0, y:0, inside:false};

function setSceneMode(mode, updateWalkthrough = true) {
  if (!sceneTitles[mode]) return;
  sceneMode = mode;
  sceneHero.dataset.scene = mode;
  document.querySelector('#scene-label').textContent = sceneTitles[mode];
  sceneObjects.forEach(object => object.setAttribute('aria-pressed', String(object.dataset.heroMode === mode)));
  if (updateWalkthrough) document.querySelector(`[data-system="${mode}"]`)?.click();
  if (!sceneMotion) paintScene();
}
systemButtons.forEach(button => button.addEventListener('click', () => setSceneMode(button.dataset.system, false)));
quickEntries.push({id:'systems',title:'Inside the systems',type:'Section',search:'systems walkthrough architecture agents retrieval machine vision under the hood'});

// Seeded points make each mode stable while motion and pointer position change.
function seedSceneParticles(count) {
  let seed = 731;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  sceneParticles = Array.from({length:count}, () => ({a:random(), b:random(), c:random()}));
}
function resizeScene() {
  if (!sceneContext) return;
  const bounds = sceneHero.getBoundingClientRect();
  sceneWidth = bounds.width;
  sceneHeight = bounds.height;
  sceneDpr = Math.min(devicePixelRatio || 1, 1.5);
  sceneCanvas.width = Math.round(sceneWidth * sceneDpr);
  sceneCanvas.height = Math.round(sceneHeight * sceneDpr);
  sceneContext.setTransform(sceneDpr,0,0,sceneDpr,0,0);
  const count = sceneWidth < 641 ? 700 : 1800;
  if (sceneParticles.length !== count) seedSceneParticles(count);
  paintScene();
}
function paintScene() {
  if (!sceneContext || !sceneWidth || !sceneHeight) return;
  const ctx = sceneContext;
  ctx.clearRect(0,0,sceneWidth,sceneHeight);
  const tau = Math.PI * 2;
  const t = sceneClock;
  const pointerX = scenePointer.inside ? (scenePointer.x / sceneWidth - .5) * .15 : 0;
  const pointerY = scenePointer.inside ? (scenePointer.y / sceneHeight - .5) * .1 : 0;
  const angleY = .24 + t * .09 + pointerX;
  const angleX = .48 + pointerY;
  const cy = Math.cos(angleY), sy = Math.sin(angleY), cx = Math.cos(angleX), sx = Math.sin(angleX);
  const scale = Math.min(sceneWidth * .38, 530);
  const lightTheme = document.documentElement.dataset.theme === 'light';
  const palette = lightTheme ? ['#197f70','#276d5b','#478f7b','#286c52'] : ['#70d9bf','#a8f3d0','#4d968a','#d0f4d9'];
  for (const p of sceneParticles) {
    let x, y, z;
    const a = p.a * tau, b = p.b * tau;
    if (sceneMode === 'finops') {
      const radius = 1 + .31 * Math.cos(b);
      x = radius * Math.cos(a);
      y = radius * Math.sin(a) * .7;
      z = .42 * Math.sin(b) + .1 * Math.sin(a * 3 + t * .4);
    } else if (sceneMode === 'rag') {
      x = (p.a - .5) * 3;
      y = (p.b - .5) * 1.9 + .16 * Math.sin(p.a * 14 + t * .45);
      z = .43 * Math.sin(p.a * 8 + t * .35) + .2 * Math.cos(p.b * 10 - t * .2);
    } else {
      const v = (p.b - .5) * 2;
      x = Math.sin(a) * (1 + .19 * v);
      y = v * .8 + .15 * Math.cos(a * 2 + t * .3);
      z = Math.cos(a) * (.65 + .2 * Math.sin(v * 2 + t * .25));
    }
    const rx = x * cy + z * sy;
    const rz = -x * sy + z * cy;
    const ry = y * cx - rz * sx;
    const depth = y * sx + rz * cx;
    const perspective = 2.9 / (2.9 + depth);
    let px = sceneWidth / 2 + rx * scale * perspective;
    let py = sceneHeight * .45 + ry * scale * .78 * perspective;
    let highlight = 0;
    if (scenePointer.inside) {
      const dx = px - scenePointer.x, dy = py - scenePointer.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      highlight = Math.max(0,1 - distance / 220);
      if (distance > 1 && distance < 180) {
        px += dx / distance * highlight * 17;
        py += dy / distance * highlight * 17;
      }
    }
    const radius = (.35 + p.c * .67 + highlight * .8) * perspective;
    ctx.globalAlpha = Math.min(.82,.12 + p.c * .28 + highlight * .45 + (depth + 1) * .05);
    ctx.fillStyle = palette[Math.floor(p.c * palette.length)];
    ctx.beginPath();
    ctx.arc(px,py,radius,0,tau);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function animateScene(now) {
  sceneAnimationFrame = undefined;
  if (!sceneMotion || !sceneVisible || document.hidden || !sceneContext) return;
  if (now - sceneLastFrame >= 32) {
    const elapsed = Math.min((now - sceneLastFrame) / 1000,.05);
    sceneClock += elapsed;
    sceneLastFrame = now;
    paintScene();
  }
  sceneAnimationFrame = requestAnimationFrame(animateScene);
}
function syncSceneMotion() {
  sceneHero.classList.toggle('scene-paused', !sceneMotion);
  sceneMotionButton.setAttribute('aria-pressed', String(sceneMotion));
  sceneMotionButton.textContent = sceneMotion ? 'Pause motion' : 'Play motion';
  if (sceneAnimationFrame) cancelAnimationFrame(sceneAnimationFrame);
  sceneAnimationFrame = undefined;
  if (sceneMotion && sceneVisible && !document.hidden && sceneContext) {
    sceneLastFrame = performance.now();
    sceneAnimationFrame = requestAnimationFrame(animateScene);
  } else paintScene();
}
sceneMotionButton.addEventListener('click', () => { sceneMotion = !sceneMotion; syncSceneMotion(); });
sceneReducedMotion.addEventListener('change', event => {
  if (event.matches) { sceneMotion = false; syncSceneMotion(); }
});
sceneHero.addEventListener('pointermove', event => {
  const bounds = sceneHero.getBoundingClientRect();
  scenePointer.x = event.clientX - bounds.left;
  scenePointer.y = event.clientY - bounds.top;
  scenePointer.inside = true;
  if (!sceneMotion) paintScene();
}, {passive:true});
sceneHero.addEventListener('pointerleave', () => { scenePointer.inside = false; if (!sceneMotion) paintScene(); });
document.addEventListener('visibilitychange', syncSceneMotion);
document.addEventListener('portfolio:themechange', paintScene);
if ('IntersectionObserver' in window) {
  const sceneVisibility = new IntersectionObserver(entries => {
    sceneVisible = entries[0].isIntersecting;
    syncSceneMotion();
  });
  sceneVisibility.observe(sceneHero);
}

// Native buttons remain keyboard operable; dragging only changes their position.
const sceneObjectState = new Map();
function moveSceneObject(object, x, y) {
  const state = sceneObjectState.get(object);
  const bounds = object.getBoundingClientRect();
  const area = sceneHero.getBoundingClientRect();
  state.x = Math.max(state.x + area.left + 10 - bounds.left,Math.min(x,state.x + area.right - 10 - bounds.right));
  state.y = Math.max(state.y + area.top + 10 - bounds.top,Math.min(y,state.y + area.bottom - 75 - bounds.bottom));
  object.style.setProperty('--drag-x', `${state.x}px`);
  object.style.setProperty('--drag-y', `${state.y}px`);
  sceneResetButton.hidden = ![...sceneObjectState.values()].some(item => Math.abs(item.x) > 1 || Math.abs(item.y) > 1);
}
function resetSceneObjects(focusObject = false) {
  sceneObjectState.forEach((state, object) => {
    state.x = 0;
    state.y = 0;
    state.drag = undefined;
    state.suppressClick = false;
    object.classList.remove('dragging');
    object.style.setProperty('--drag-x','0px');
    object.style.setProperty('--drag-y','0px');
  });
  sceneResetButton.hidden = true;
  if (focusObject) sceneObjects[0].focus({preventScroll:true});
}
sceneObjects.forEach(object => {
  const state = {x:0,y:0,drag:undefined,suppressClick:false};
  sceneObjectState.set(object,state);
  object.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    event.preventDefault();
    object.focus({preventScroll:true});
    object.setPointerCapture(event.pointerId);
    state.drag = {id:event.pointerId,startX:event.clientX,startY:event.clientY,x:state.x,y:state.y,moved:false};
  });
  object.addEventListener('pointermove', event => {
    if (!state.drag || event.pointerId !== state.drag.id) return;
    const dx = event.clientX - state.drag.startX, dy = event.clientY - state.drag.startY;
    if (Math.abs(dx) + Math.abs(dy) > 7) state.drag.moved = true;
    if (state.drag.moved) {
      object.classList.add('dragging');
      moveSceneObject(object,state.drag.x + dx,state.drag.y + dy);
    }
  });
  const endDrag = event => {
    if (!state.drag || state.drag.id !== event.pointerId) return;
    state.suppressClick = state.drag.moved;
    state.drag = undefined;
    object.classList.remove('dragging');
    if (object.hasPointerCapture(event.pointerId)) object.releasePointerCapture(event.pointerId);
  };
  object.addEventListener('pointerup',endDrag);
  object.addEventListener('pointercancel',endDrag);
  object.addEventListener('click',event => {
    if (state.suppressClick && event.detail !== 0) { state.suppressClick = false; event.preventDefault(); return; }
    state.suppressClick = false;
    setSceneMode(object.dataset.heroMode);
  });
  object.addEventListener('keydown',event => {
    const directions = {ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]};
    const delta = directions[event.key];
    if (!delta) return;
    event.preventDefault();
    moveSceneObject(object,state.x + delta[0],state.y + delta[1]);
  });
});
sceneResetButton.addEventListener('click', () => resetSceneObjects(true));
let sceneLastWidth = innerWidth;
addEventListener('resize',() => {
  if (Math.abs(innerWidth - sceneLastWidth) > 40) { resetSceneObjects(); sceneLastWidth = innerWidth; }
  resizeScene();
}, {passive:true});
if ('ResizeObserver' in window) new ResizeObserver(resizeScene).observe(sceneHero);
resizeScene();
syncSceneMotion();
