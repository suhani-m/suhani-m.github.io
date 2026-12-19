const projects = {
  finops: {
    label: 'JLL · ENTERPRISE AI', title: 'FinOps, in plain English.',
    intro: 'An LLM agent that gives finance teams a conversational way to explore their Databricks data.',
    metric: '900+ Unity Catalog tables · Data retrieval reduced from days to minutes',
    sections: [
      ['The problem', 'Finance teams often needed a data engineer to write a query before they could investigate cloud spending. The delay made answering everyday questions a manual task.'],
      ['What I built', 'I built an LLM agent using LangChain and Model Context Protocol (MCP) tool calling. The agent connected natural language questions to data in Databricks Unity Catalog, giving FinOps teams a self-service way to retrieve information.'],
      ['The engineering focus', ['Connecting language model tool calls to enterprise data access.', 'Supporting questions across more than 900 Unity Catalog tables.', 'Making the application useful to teams who did not write SQL.']],
      ['The result', 'Ad hoc data retrieval went from taking days to taking minutes. The project brought together my background in data engineering with building an AI application around a concrete business need.']
    ], tags: ['LangChain', 'MCP', 'Databricks', 'Unity Catalog'], note: 'Professional work at JLL. This description shares high-level project details; source code and internal data are not included.'
  },
  rag: {
    label: 'JLL · RETRIEVAL INFRASTRUCTURE', title: 'Knowledge that keeps up.',
    intro: 'A parallel, incremental document ingestion pipeline for JLLGPT, JLL’s internal retrieval augmented generation application.',
    metric: '72% increase in document ingestion throughput',
    sections: [
      ['The problem', 'A weekly batch ingestion process meant the application’s document knowledge depended on a periodic refresh. Processing the full batch also limited how efficiently updates could move through the pipeline.'],
      ['What I built', 'I replaced the weekly batch flow with a parallel incremental pipeline. It detected changes in SharePoint documents and processed updated files using Azure Document Intelligence and Azure Functions.'],
      ['The pipeline', ['Discover documents and detect what changed in SharePoint.', 'Process updated files through Azure Document Intelligence.', 'Use parallel incremental processing to improve ingestion throughput.']],
      ['The result', 'Document ingestion throughput increased by 72%. This work reinforced how much an AI application depends on the data and document systems behind it.']
    ], tags: ['SharePoint', 'Azure Document Intelligence', 'Azure Functions', 'RAG'], note: 'Professional work at JLL. The illustration represents the ingestion concept and does not reproduce an internal interface.'
  },
  language: {
    label: 'CARNEGIE MELLON · COURSE PROJECT', title: 'Inside a language model.',
    intro: 'A hybrid language model built by implementing recurrent sequence processing and self-attention components.',
    metric: 'RNN cell, sequence model, self-attention, training, and validation tests passed',
    sections: [
      ['The goal', 'Understand how recurrent state and self-attention work by implementing the components and fitting them together in a language model.'],
      ['What I implemented', ['An RNN cell that combines the current input with the previous hidden state.', 'Recurrent processing across a sequence of inputs.', 'A self-attention layer and a hybrid language model.', 'Training and validation loops.']],
      ['What I focused on', 'I worked through tensor shapes, the flow of hidden state across time, and the way attention combines information from a sequence. The completed implementation passed the assignment’s component and end-to-end tests.']
    ], tags: ['Python', 'Recurrent neural networks', 'Self-attention', 'Language modeling'], note: 'Academic course work. Implementation details here describe the concepts without distributing assignment solutions.'
  },
  color: {
    label: 'VIT VELLORE · COMPUTER VISION', title: 'A little more color.',
    intro: 'A convolutional autoencoder that learns a mapping from grayscale CIFAR-10 images to color images.',
    metric: '256-dimensional latent representation · CIFAR-10',
    sections: [
      ['The idea', 'Colorization is an interesting learning problem because the grayscale input does not uniquely determine the original colors. I explored how an autoencoder can learn visual patterns from image data.'],
      ['What I built', 'I built the model in TensorFlow and Keras, using a convolutional encoder, a 256-dimensional latent representation, and a transposed-convolution decoder.'],
      ['The engineering focus', ['Learning a compact representation of the input images.', 'Reconstructing the color output through the decoder.', 'Using learning-rate scheduling to improve convergence.']]
    ], tags: ['TensorFlow', 'Keras', 'Convolutional autoencoder', 'CIFAR-10'], note: 'The interactive landscape illustrates the grayscale-to-color idea; it is not a model prediction.'
  },
  stress: {
    label: 'VIT VELLORE · PREDICTIVE MODELING', title: 'Understanding student stress.',
    intro: 'A machine learning project exploring stress classification using more than 1,000 student survey responses.',
    metric: '1,000+ responses · Best reported classification accuracy: 90% (SVM)',
    sections: [
      ['The goal', 'Explore patterns in student survey responses and compare different modeling approaches for stress classification.'],
      ['What I built', 'I built a Python pipeline to clean the survey data and extract features, then compared support vector machines, Random Forest, Naive Bayes, and neural networks.'],
      ['The result', 'SVM achieved the highest reported accuracy at 90%. The work involved both preparing the data and evaluating alternative models on the classification task.']
    ], tags: ['Python', 'scikit-learn', 'SVM', 'Random Forest', 'Data preparation'], note: 'Academic project metric from my résumé. This model is not a clinical diagnostic tool. The scatterplot is an illustrative graphic, not the survey dataset.'
  }
};

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
menuButton.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(expanded));
  navigation.classList.toggle('open', expanded);
  menuButton.querySelector('span').textContent = expanded ? '−' : '+';
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.querySelector('span').textContent = '+';
}));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    navigation.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.querySelector('span').textContent = '+';
    menuButton.focus();
  }
});

const filterButtons = [...document.querySelectorAll('[data-filter]')];
const projectCards = [...document.querySelectorAll('.project-card')];
filterButtons.forEach(button => button.addEventListener('click', () => {
  filterButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  let count = 0;
  projectCards.forEach(card => {
    card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter;
    if (!card.hidden) count++;
  });
  document.querySelector('#filter-status').textContent = `Showing ${count} ${button.dataset.filter === 'all' ? '' : button.dataset.filter === 'systems' ? 'AI systems ' : 'machine learning '}projects.`;
}));

const dialog = document.querySelector('.project-dialog');
let dialogOpener;
let projectContactPending = false;
function createElement(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}
function openProject(projectId, opener = document.activeElement) {
  const project = projects[projectId];
  if (!project || dialog.open) return;
  const content = document.querySelector('#dialog-content');
  content.replaceChildren();
  document.querySelector('#dialog-label').textContent = project.label;
  const title = createElement('h2', project.title);
  title.id = 'dialog-title';
  content.append(title, createElement('p', project.intro, 'dialog-intro'), createElement('div', project.metric, 'dialog-stats'));
  project.sections.forEach(([heading, body]) => {
    content.append(createElement('h3', heading));
    if (Array.isArray(body)) {
      const list = document.createElement('ul');
      body.forEach(item => list.append(createElement('li', item)));
      content.append(list);
    } else content.append(createElement('p', body));
  });
  const tags = createElement('div', '', 'tags');
  project.tags.forEach(tag => tags.append(createElement('span', tag)));
  const contact = createElement('div', '', 'dialog-contact');
  const link = createElement('a', 'Talk to me about this project', 'button button-primary');
  link.href = '#contact';
  link.addEventListener('click', event => {
    event.preventDefault();
    selectProjectContact(project);
    projectContactPending = true;
    dialog.close();
  });
  contact.append(link);
  content.append(tags, createElement('p', project.note, 'dialog-note'), contact);
  dialogOpener = opener;
  dialog.showModal();
  document.body.style.overflow = 'hidden';
  dialog.scrollTop = 0;
}
document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => openProject(button.dataset.project, button)));
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const bounds = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
});
dialog.addEventListener('close', () => {
  document.body.style.overflow = '';
  if (projectContactPending) {
    projectContactPending = false;
    const section = document.querySelector('#contact');
    const heading = document.querySelector('#contact-title');
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
    if (location.hash !== '#contact') history.pushState(null, '', '#contact');
    section.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  } else if (dialogOpener) dialogOpener.focus({preventScroll:true});
});

document.querySelector('.copy-email').addEventListener('click', async () => {
  const status = document.querySelector('#copy-status');
  try {
    await navigator.clipboard.writeText('suhanimathur123@gmail.com');
    status.textContent = 'Email copied. Say hello whenever you like.';
  } catch {
    status.textContent = 'Copy isn’t available here. Choose an email option above.';
  }
});

// Project conversations always lead to a visible contact destination.
const projectContactEmail = document.querySelector('.contact-email');
const projectContactGmail = document.querySelector('.contact-gmail');
const projectContactTopic = document.querySelector('#contact-topic');
function selectProjectContact(project) {
  const subject = project ? 'Let’s talk about ' + project.title : 'Let’s connect';
  const body = project ? 'Hi Suhani,\n\nI’d love to learn more about your project: ' + project.title + '\n\n' : 'Hi Suhani,\n\n';
  projectContactEmail.href = 'mailto:suhanimathur123@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  projectContactEmail.textContent = project ? 'Email about this project' : 'Say hello';
  const gmail = new URL('https://mail.google.com/mail/');
  gmail.search = new URLSearchParams({view:'cm', fs:'1', to:'suhanimathur123@gmail.com', su:subject, body}).toString();
  projectContactGmail.href = gmail.href;
  projectContactTopic.hidden = !project;
  projectContactTopic.querySelector('span').textContent = project ? 'About: ' + project.title : '';
}
document.querySelector('.project-contact-clear').addEventListener('click', () => {
  selectProjectContact(null);
  projectContactEmail.focus({preventScroll:true});
});
selectProjectContact(null);
