// A local, illustrative walkthrough of the systems described in the portfolio.
const walkthroughs = {
  finops: {
    question: 'Where is our cloud spending going?', labels: ['Data', 'Agent + tools', 'Answer'],
    stages: [
      ['THE DATA LAYER', 'Start with enterprise data.', 'The FinOps agent connects finance questions to more than 900 tables in Databricks Unity Catalog.'],
      ['THE APPLICATION LAYER', 'Give the model useful tools.', 'LangChain and MCP tool calling connect a plain English question to enterprise data access.'],
      ['THE HUMAN LAYER', 'Make answers easier to reach.', 'Finance teams can retrieve information themselves, reducing ad hoc retrieval from days to minutes.']
    ]
  },
  rag: {
    question: 'How do we keep document knowledge current?', labels: ['Documents', 'Ingestion', 'Knowledge'],
    stages: [
      ['THE SOURCE', 'Find what actually changed.', 'Detect changes in SharePoint documents so the pipeline can focus on updated files.'],
      ['THE PROCESSING', 'Process documents in parallel.', 'Azure Document Intelligence and Azure Functions process updated files through the incremental pipeline.'],
      ['THE RESULT', 'Keep the knowledge moving.', 'The new pipeline increased document ingestion throughput by 72% for JLL’s internal RAG application.']
    ]
  },
  color: {
    question: 'What could this image look like in color?', labels: ['Grayscale', 'Model', 'Color'],
    stages: [
      ['THE INPUT', 'Start with shades of gray.', 'Grayscale CIFAR-10 images provide the inputs for learning a mapping to color images.'],
      ['THE REPRESENTATION', 'Learn the visual patterns.', 'A convolutional encoder compresses the input into a 256-dimensional latent representation.'],
      ['THE RECONSTRUCTION', 'Bring the color back.', 'A transposed-convolution decoder reconstructs the color output. Explore the color slider in the project below.']
    ]
  }
};
const explorer = document.querySelector('.system-art');
const stageButtons = [...document.querySelectorAll('[data-step]')];
const systemButtons = [...document.querySelectorAll('[data-system]')];
const playButton = document.querySelector('.walkthrough-button');
let activeSystem = 'finops';
let activeStage = 0;
let walkthroughTimer;
let walkthroughPlaying = false;

function renderStage(index) {
  activeStage = index;
  const stage = walkthroughs[activeSystem].stages[index];
  stageButtons.forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === index));
    button.classList.toggle('stage-complete', i < index);
  });
  document.querySelectorAll('.flow-connector').forEach((line, i) => line.classList.toggle('traversed', i < index));
  ['#stage-caption', '#stage-title', '#stage-explanation'].forEach((selector, i) => document.querySelector(selector).textContent = stage[i]);
  explorer.dataset.stage = String(index);
  if (!walkthroughPlaying) playButton.querySelector('span').textContent = index === 2 ? 'Replay walkthrough' : 'Play walkthrough';
}
function stopWalkthrough() {
  clearTimeout(walkthroughTimer);
  walkthroughPlaying = false;
  explorer.classList.remove('is-playing');
  playButton.setAttribute('aria-pressed', 'false');
  playButton.querySelector('span').textContent = activeStage === 2 ? 'Replay walkthrough' : 'Play walkthrough';
}
function advanceWalkthrough() {
  walkthroughTimer = setTimeout(() => {
    if (activeStage < 2) {
      renderStage(activeStage + 1);
      advanceWalkthrough();
    } else stopWalkthrough();
  }, 2000);
}
playButton.addEventListener('click', () => {
  if (walkthroughPlaying) return stopWalkthrough();
  renderStage(0);
  walkthroughPlaying = true;
  explorer.classList.add('is-playing');
  playButton.setAttribute('aria-pressed', 'true');
  playButton.querySelector('span').textContent = 'Pause walkthrough';
  advanceWalkthrough();
});
stageButtons.forEach(button => button.addEventListener('click', () => {
  stopWalkthrough();
  renderStage(Number(button.dataset.step));
}));
systemButtons.forEach(button => button.addEventListener('click', () => {
  stopWalkthrough();
  activeSystem = button.dataset.system;
  const example = walkthroughs[activeSystem];
  systemButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  document.querySelector('#system-question').textContent = example.question;
  ['#source-label', '#engine-label', '#result-label'].forEach((selector, i) => document.querySelector(selector).textContent = example.labels[i]);
  document.querySelector('.explorer-project').dataset.project = activeSystem;
  renderStage(0);
}));
document.addEventListener('visibilitychange', () => { if (document.hidden) stopWalkthrough(); });

// The slider reveals a colored illustration. It does not run an ML model.
const colorSlider = document.querySelector('#color-slider');
colorSlider.addEventListener('input', () => {
  const value = colorSlider.value;
  document.querySelector('.color-reveal').style.setProperty('--reveal', `${value}%`);
  document.querySelector('#color-value').textContent = `${value}%`;
  colorSlider.setAttribute('aria-valuetext', `${value}% color revealed`);
});

// Search the portfolio locally, with keyboard support and no external calls.
const quickDialog = document.querySelector('.quick-dialog');
const quickSearch = document.querySelector('#quick-search');
const quickResults = document.querySelector('#quick-results');
const quickOpen = document.querySelector('.quick-open');
const quickEntries = [
  ...Object.entries(projects).map(([id, project]) => ({id, title:project.title, type:'Project', search:`${project.label} ${project.title} ${project.intro} ${project.tags.join(' ')}`})),
  {id:'work', title:'Selected work', type:'Section', search:'all projects portfolio selected work'},
  {id:'experience', title:'Experience', type:'Section', search:'career JLL Tech Mahindra work history experience'},
  {id:'about', title:'About & skills', type:'Section', search:'about skills education Carnegie Mellon CMU VIT Toastmasters PyTorch TensorFlow scikit-learn transformers RAG LangChain MCP Python SQL Databricks PySpark Azure Unity Catalog GitHub Actions'},
  {id:'contact', title:'Let’s talk', type:'Section', search:'contact email LinkedIn GitHub resume connect'}
];
let quickOpener;
let quickSelection;
function normalizeSearch(value) { return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }
function renderQuickResults() {
  const terms = normalizeSearch(quickSearch.value).split(/\s+/).filter(Boolean);
  const matches = quickEntries.filter(entry => terms.every(term => normalizeSearch(entry.search).includes(term)));
  quickResults.replaceChildren();
  matches.forEach(entry => {
    const item = document.createElement('li');
    const button = createElement('button', '', 'quick-result');
    button.type = 'button';
    const name = createElement('span', entry.title);
    const type = createElement('span', entry.type, 'quick-type');
    button.append(name, type);
    button.addEventListener('click', () => { quickSelection = entry; quickDialog.close(); });
    item.append(button);
    quickResults.append(item);
  });
  if (!matches.length) quickResults.append(createElement('li', 'No matches yet. Try “RAG”, “Python”, or “Contact”.', 'quick-empty'));
  document.querySelector('#quick-status').textContent = `${matches.length} ${matches.length === 1 ? 'result' : 'results'}.`;
}
function openQuickFind() {
  if (dialog.open || quickDialog.open) return;
  quickOpener = document.activeElement instanceof HTMLElement ? document.activeElement : quickOpen;
  quickSelection = undefined;
  quickSearch.value = '';
  renderQuickResults();
  quickDialog.showModal();
  document.body.style.overflow = 'hidden';
  quickSearch.focus();
}
quickOpen.addEventListener('click', openQuickFind);
document.querySelector('.quick-close').addEventListener('click', () => quickDialog.close());
document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (quickDialog.open) quickDialog.close();
    else openQuickFind();
  }
});
quickSearch.addEventListener('input', renderQuickResults);
quickSearch.addEventListener('keydown', event => {
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    quickResults.querySelector('button')?.focus();
  } else if (event.key === 'Enter') {
    event.preventDefault();
    quickResults.querySelector('button')?.click();
  }
});
quickResults.addEventListener('keydown', event => {
  if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
  const buttons = [...quickResults.querySelectorAll('button')];
  const current = buttons.indexOf(document.activeElement);
  if (current < 0) return;
  event.preventDefault();
  const next = current + (event.key === 'ArrowDown' ? 1 : -1);
  if (next < 0) quickSearch.focus();
  else buttons[Math.min(next, buttons.length - 1)]?.focus();
});
quickDialog.addEventListener('click', event => {
  const bounds = quickDialog.getBoundingClientRect();
  if (event.target === quickDialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) quickDialog.close();
});
quickDialog.addEventListener('close', () => {
  document.body.style.overflow = '';
  if (quickSelection?.type === 'Project') {
    openProject(quickSelection.id, quickOpener);
  } else if (quickSelection) {
    const target = document.getElementById(quickSelection.id);
    const heading = target.querySelector('h2');
    navigation.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.querySelector('span').textContent = '+';
    target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    if (heading) { heading.tabIndex = -1; heading.focus({preventScroll:true}); }
  } else quickOpener?.focus({preventScroll:true});
});
if (!/Mac|iPhone|iPad/.test(navigator.platform)) quickOpen.querySelector('kbd').textContent = 'Ctrl K';

// Small interaction details: reading progress, active navigation, and card depth.
const progressBar = document.querySelector('.reading-progress');
const topButton = document.querySelector('.back-to-top');
let scrollQueued = false;
function updateReadingProgress() {
  const range = document.documentElement.scrollHeight - innerHeight;
  progressBar.style.transform = `scaleX(${range > 0 ? scrollY / range : 0})`;
  topButton.hidden = scrollY < 650;
  scrollQueued = false;
}
addEventListener('scroll', () => {
  if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateReadingProgress); }
}, {passive:true});
addEventListener('resize', updateReadingProgress, {passive:true});
topButton.addEventListener('click', () => {
  window.scrollTo({top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  document.querySelector('.brand').focus({preventScroll:true});
});
updateReadingProgress();

if ('IntersectionObserver' in window) {
  const activeNav = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navigation.querySelectorAll('a[href^="#"]').forEach(link => {
        if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, {rootMargin:'-15% 0px -55% 0px'});
  document.querySelectorAll('main>section[id]').forEach(section => activeNav.observe(section));

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); reveal.unobserve(entry.target); }
    }), {threshold:0.06});
    document.querySelectorAll('.project-card, .timeline-item, .about-card, .contact-section').forEach(element => {
      element.classList.add('reveal-item');
      reveal.observe(element);
    });
  }
}

if (matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('.project-card').forEach(card => {
    let pointerFrame;
    card.addEventListener('pointermove', event => {
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      pointerFrame = requestAnimationFrame(() => {
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;
        card.style.setProperty('--tilt-x', `${(0.5 - y) * 2.6}deg`);
        card.style.setProperty('--tilt-y', `${(x - 0.5) * 2.6}deg`);
        card.style.setProperty('--pointer-x', `${x * 100}%`);
        card.style.setProperty('--pointer-y', `${y * 100}%`);
      });
    });
    card.addEventListener('pointerleave', () => {
      cancelAnimationFrame(pointerFrame);
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });
}
