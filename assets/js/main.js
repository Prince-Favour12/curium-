document.querySelector('#quiz-form').addEventListener('submit', function(e) {
  e.preventDefault();
  const correct = new FormData(e.currentTarget).get('answer') === 'correct';
  const result = document.querySelector('#quiz-result');
  result.textContent = correct ? 'Correct! Plants absorb carbon dioxide during photosynthesis.' : 'Not quite. Plants absorb carbon dioxide during photosynthesis.';
  result.style.color = correct ? '#2c604d' : '#9b643f';
});

const section = document.querySelector('#how');
const steps = [...section.querySelectorAll('.step')];
const preview = section.querySelector('.library');
const toggle = section.querySelector('.tour-toggle');
const originalPreview = preview.innerHTML;
const icon = name => `<img class="icon" src="./assets/icons/${name}.svg" alt="" aria-hidden="true">`;
const views = [originalPreview,
  `<div class="card-head"><div><b>${icon('chat')} <span>Make sense of it</span></b><small>Example explanation</small></div><span>LOCAL PREVIEW</span></div><div class="tour-explanation"><small>BIO 101 · PHOTOSYNTHESIS</small><h4>Photosynthesis, simply put</h4><p>Plants use sunlight to turn water and carbon dioxide into the energy they need to grow.</p></div><div class="tour-list">${icon('document')} Break a complex topic into clear ideas</div><div class="tour-list">${icon('chat')} Explore the concepts at your own pace</div><a href="#practice">Try a practice question ${icon('arrow')}</a>`,
  `<div class="card-head"><div><b>${icon('practice')} <span>Practise what you know</span></b><small>Example practice question</small></div><span>LOCAL PREVIEW</span></div><div class="tour-explanation"><small>BIO 101 · ACTIVE RECALL</small><h4>Ready to remember?</h4><p>Which gas do plants absorb during photosynthesis?</p></div><div class="tour-choice">◉ &nbsp; Carbon dioxide</div><div class="tour-choice">○ &nbsp; Oxygen</div><a href="#practice">Try the full question ${icon('arrow')}</a>`
];
let active = 0, timer = null, inView = false, paused = false;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
if (reduceMotion.matches) paused = true;
function render(index) {
  active = index;
  steps.forEach((step, i) => { step.classList.toggle('active', i === index); step.setAttribute('aria-current', i === index ? 'step' : 'false'); });
  preview.innerHTML = views[index];
  preview.classList.remove('preview-enter');
  void preview.offsetWidth;
  preview.classList.add('preview-enter');
}
function updateTimer() {
  clearInterval(timer); timer = null;
  const running = inView && !paused && !document.hidden;
  section.classList.toggle('tour-running', running);
  toggle.textContent = paused ? 'Play animation' : 'Pause animation';
  toggle.setAttribute('aria-pressed', String(paused));
  if (running) timer = setInterval(() => render((active + 1) % steps.length), 6000);
}
steps.forEach((step, i) => step.addEventListener('click', () => { render(i); updateTimer(); }));
toggle.addEventListener('click', () => { paused = !paused; updateTimer(); });
document.addEventListener('visibilitychange', updateTimer);
reduceMotion.addEventListener('change', event => { if (event.matches) { paused = true; updateTimer(); } });
new IntersectionObserver(entries => { inView = entries[0].isIntersecting; updateTimer(); }, { threshold: 0.25 }).observe(section);
render(0);
updateTimer();

// Animate sections once, as they enter the viewport, without hiding content if scripting is unavailable.
if (!reduceMotion.matches) {
  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('motion-in'); reveal.unobserve(entry.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll('.clarity-grid, .section-heading, .practice-grid, .routine > *, .mobile-grid > *, .faq > *, .cta-inner').forEach(el => reveal.observe(el));
}

// A relative URL keeps the PWA usable when hosted at a subpath (such as GitHub Pages).
if ('serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(new URL('service-worker.js', document.baseURI)).catch(error => console.error('Service worker registration failed:', error));
  });
}
let installPrompt = null;
const installButton = document.querySelector('.install-button');
const installNote = document.querySelector('.install-note');
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});
installButton.addEventListener('click', async () => {
  if (!installPrompt) return;
  const prompt = installPrompt;
  installPrompt = null;
  installButton.hidden = true;
  await prompt.prompt();
  const choice = await prompt.userChoice;
  if (choice.outcome === 'accepted') installNote.textContent = 'Curium is ready to add to your device.';
});
window.addEventListener('appinstalled', () => {
  installPrompt = null;
  installButton.hidden = true;
  installNote.textContent = 'Curium has been installed on this device.';
});
