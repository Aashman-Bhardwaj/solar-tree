/* Solar Tree student project site — plain JavaScript, no framework required. */
(function () {
  'use strict';

  // Mobile navigation
  const menuToggle = document.querySelector('.menu-toggle');
  const mainNav = document.querySelector('.main-nav');
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const open = mainNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
    mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }));
  }

  // Light / dark colour theme. Preference is remembered on this device.
  const themeToggle = document.querySelector('.theme-toggle');
  let savedTheme = null;
  try { savedTheme = localStorage.getItem('solarTreeTheme'); } catch (_) { /* storage may be unavailable */ }
  if (savedTheme === 'dark') document.body.classList.add('dark-mode');
  function updateThemeLabel() {
    if (!themeToggle) return;
    const dark = document.body.classList.contains('dark-mode');
    const icon = themeToggle.querySelector('.theme-icon');
    const label = themeToggle.querySelector('.theme-label');
    if (icon) icon.textContent = dark ? '☾' : '☼';
    if (label) label.textContent = dark ? 'Dark' : 'Light';
    themeToggle.setAttribute('aria-label', dark ? 'Switch to light colour theme' : 'Switch to dark colour theme');
  }
  updateThemeLabel();
  if (themeToggle) themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    try { localStorage.setItem('solarTreeTheme', document.body.classList.contains('dark-mode') ? 'dark' : 'light'); } catch (_) { /* continue without persistence */ }
    updateThemeLabel();
  });

  // Home page energy journey tabs.
  const energySteps = [...document.querySelectorAll('.energy-step')];
  const energyDetail = document.querySelector('.energy-detail p');
  const energyLabel = document.querySelector('.detail-label');
  const energyCopy = [
    ['STEP 01 / THE SOURCE', 'Sunlight is the starting point. The solar panels are positioned to receive light from different directions.'],
    ['STEP 02 / THE CONVERSION', 'Photovoltaic (PV) panels convert energy from sunlight into electrical energy. They form the “leaves” of the Solar Tree.'],
    ['STEP 03 / THE STORAGE', 'The electrical output is routed through suitable electronics to a rechargeable battery, which stores energy for later use.'],
    ['STEP 04 / THE OUTPUT', 'Stored energy can be used to power suitable outputs such as LED lighting or a charging point, depending on the system design.']
  ];
  function selectEnergyStep(index) {
    energySteps.forEach((button, i) => {
      const active = i === index;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
    });
    if (energyDetail) energyDetail.textContent = energyCopy[index][1];
    if (energyLabel) energyLabel.textContent = energyCopy[index][0];
  }
  energySteps.forEach((button, i) => button.addEventListener('click', () => selectEnergyStep(i)));

  // Applications category filters.
  const filterButtons = [...document.querySelectorAll('.filter-tab')];
  const applicationCards = [...document.querySelectorAll('.application-card')];
  filterButtons.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    applicationCards.forEach(card => {
      const categories = (card.dataset.category || '').split(' ');
      card.classList.toggle('is-hidden', filter !== 'all' && !categories.includes(filter));
    });
  }));

  // Materials checklist and build-step progress on Maanya's page.
  function connectChecklist(selector, progressId, labelId, totalLabel) {
    const checks = [...document.querySelectorAll(selector)];
    const progress = document.getElementById(progressId);
    const label = labelId ? document.getElementById(labelId) : null;
    if (!checks.length || !progress) return;
    const page = document.body.dataset.page || 'page';
    const key = `solarTree_${page}_${selector.replace(/[^a-z]/gi, '')}`;
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '[]');
      checks.forEach((check, i) => { check.checked = saved.includes(i); });
    } catch (_) { /* defaults remain unchecked */ }
    function refresh() {
      const count = checks.filter(check => check.checked).length;
      progress.style.width = `${(count / checks.length) * 100}%`;
      if (label) label.textContent = `${totalLabel.replace('{count}', count).replace('{total}', checks.length)}`;
      if (selector === '[data-material]') {
        const counter = document.getElementById('materials-count');
        if (counter) counter.textContent = `${count} / ${checks.length} READY`;
      }
      try { localStorage.setItem(key, JSON.stringify(checks.map((check, i) => check.checked ? i : -1).filter(i => i >= 0))); } catch (_) { /* progress still works for this session */ }
    }
    checks.forEach(check => check.addEventListener('change', refresh));
    refresh();
  }
  connectChecklist('[data-material]', 'materials-progress', null, '');
  connectChecklist('[data-build]', 'build-progress', 'build-progress-label', 'Your build journey: {count} of {total} steps complete');

  // Circuit explainer on Aashman's page.
  const circuitNodes = [...document.querySelectorAll('.circuit-node')];
  const circuitCounter = document.getElementById('circuit-counter');
  const circuitTitle = document.getElementById('circuit-title');
  const circuitDescription = document.getElementById('circuit-description');
  const circuitCopy = [
    ['Sunlight is the source', 'The solar panels are positioned on the branches to receive sunlight from different angles. This is the energy input for the system.'],
    ['PV panels convert light', 'Photovoltaic panels turn sunlight into electrical energy. The panels are connected with wires that carry the output down towards the base.'],
    ['Manage and store the energy', 'A suitable blocking diode or charge controller helps connect the panel output to a rechargeable battery. The battery stores energy for later use.'],
    ['Power a useful output', 'The battery can be connected through a switch to a suitable output such as mini LED lights or a small charging module.']
  ];
  circuitNodes.forEach((node, index) => node.addEventListener('click', () => {
    circuitNodes.forEach((item, i) => item.classList.toggle('active', i === index));
    if (circuitCounter) circuitCounter.textContent = `STAGE 0${index + 1} OF 04`;
    if (circuitTitle) circuitTitle.textContent = circuitCopy[index][0];
    if (circuitDescription) circuitDescription.textContent = circuitCopy[index][1];
  }));

  // Five-question Solar Tree quiz.
  const quizData = [
    { q: 'What does the word phyllotaxy refer to in this project?', a: ['The battery storage method', 'A spiral pattern in which leaves or panels are arranged', 'The colour of the solar panels', 'The concrete foundation'], correct: 1, why: 'Correct! Phyllotaxy is the spiral pattern inspired by the arrangement of leaves in nature.' },
    { q: 'What is the main job of the photovoltaic (PV) panels?', a: ['To store water', 'To support the tree trunk', 'To convert sunlight into electricity', 'To make the model heavier'], correct: 2, why: 'Correct! Photovoltaic panels convert energy from sunlight into electrical energy.' },
    { q: 'Which component stores electrical energy for later use?', a: ['The battery', 'The metal branch', 'The base board', 'The paint'], correct: 0, why: 'Correct! A rechargeable battery stores energy so it can be used later.' },
    { q: 'According to the project guide, a parallel connection is used to increase what?', a: ['The height of the tree', 'The current', 'The number of branches', 'The size of the base'], correct: 1, why: 'Correct! The guide says parallel connections increase current. Series connections are used when higher voltage is needed.' },
    { q: 'Which is an example of a Solar Tree application?', a: ['A public charging station', 'A coal mine', 'A petrol-only generator', 'A plastic water tank'], correct: 0, why: 'Correct! Solar Trees can provide public charging points, lighting, smart-city features and more.' }
  ];
  const quizQuestion = document.getElementById('quiz-question');
  const quizOptions = document.getElementById('quiz-options');
  const quizSubmit = document.getElementById('quiz-submit');
  const quizNext = document.getElementById('quiz-next');
  const quizFeedback = document.getElementById('quiz-feedback');
  const quizProgress = document.getElementById('quiz-progress');
  const quizProgressLabel = document.getElementById('quiz-progress-label');
  const quizScoreLabel = document.getElementById('quiz-score-label');
  const quizBox = document.getElementById('quiz-box');
  if (quizBox && quizQuestion && quizOptions && quizSubmit) {
    let current = 0;
    let score = 0;
    let selected = null;
    let answered = false;
    const letters = ['A', 'B', 'C', 'D'];
    function renderQuestion() {
      const item = quizData[current];
      selected = null;
      answered = false;
      quizQuestion.textContent = item.q;
      quizOptions.innerHTML = '';
      item.a.forEach((answer, index) => {
        const option = document.createElement('button');
        option.type = 'button';
        option.className = 'quiz-option';
        option.innerHTML = `<span class="option-letter">${letters[index]}</span><span></span>`;
        option.querySelector('span:last-child').textContent = answer;
        option.addEventListener('click', () => {
          if (answered) return;
          selected = index;
          quizOptions.querySelectorAll('.quiz-option').forEach((el, i) => el.classList.toggle('selected', i === index));
          quizSubmit.disabled = false;
        });
        quizOptions.appendChild(option);
      });
      quizFeedback.textContent = '';
      quizFeedback.className = 'quiz-feedback';
      quizSubmit.hidden = false;
      quizSubmit.disabled = true;
      quizSubmit.innerHTML = 'Check answer <span>↗</span>';
      quizNext.hidden = true;
      quizProgressLabel.textContent = `QUESTION 0${current + 1} / 05`;
      quizScoreLabel.textContent = `SCORE ${score}`;
      quizProgress.style.width = `${(current / quizData.length) * 100}%`;
    }
    quizSubmit.addEventListener('click', () => {
      if (selected === null || answered) return;
      answered = true;
      const item = quizData[current];
      const options = [...quizOptions.querySelectorAll('.quiz-option')];
      options[item.correct].classList.add('correct');
      if (selected === item.correct) {
        score++;
        quizFeedback.textContent = item.why;
        quizFeedback.className = 'quiz-feedback';
      } else {
        options[selected].classList.add('wrong');
        quizFeedback.textContent = `Not quite. ${item.why}`;
        quizFeedback.className = 'quiz-feedback incorrect';
      }
      quizScoreLabel.textContent = `SCORE ${score}`;
      quizProgress.style.width = `${((current + 1) / quizData.length) * 100}%`;
      quizSubmit.hidden = true;
      quizNext.hidden = false;
      quizNext.textContent = current === quizData.length - 1 ? 'See my result →' : 'Next question →';
    });
    quizNext.addEventListener('click', () => {
      if (current < quizData.length - 1) {
        current++;
        renderQuestion();
      } else {
        showResult();
      }
    });
    function showResult() {
      const message = score === 5 ? 'Solar Tree superstar!' : score >= 3 ? 'Great work — you know your Solar Tree basics.' : 'Good start. Explore the sections again and try once more.';
      quizBox.innerHTML = `<div class="quiz-result"><span class="section-kicker">YOUR PROJECT SCORE</span><strong>${score} / 5</strong><h3>${message}</h3><p>You have completed the Solar Tree knowledge check.</p><button class="button button-primary" id="quiz-restart">Try again <span>↻</span></button></div>`;
      document.getElementById('quiz-restart').addEventListener('click', () => {
        current = 0;
        score = 0;
        quizBox.innerHTML = `<div class="quiz-topline"><span id="quiz-progress-label">QUESTION 01 / 05</span><span id="quiz-score-label">SCORE 0</span></div><div class="quiz-progress"><span id="quiz-progress"></span></div><h3 id="quiz-question"></h3><div class="quiz-options" id="quiz-options"></div><div class="quiz-feedback" id="quiz-feedback" aria-live="polite"></div><div class="quiz-controls"><button class="button button-primary" id="quiz-submit" disabled>Check answer <span>↗</span></button><button class="text-link" id="quiz-next" hidden>Next question →</button></div>`;
        // Rebind the quiz UI after restoring its markup.
        bindRestartedQuiz();
      });
    }
    function bindRestartedQuiz() {
      const q = document.getElementById('quiz-question');
      const opts = document.getElementById('quiz-options');
      const submit = document.getElementById('quiz-submit');
      const next = document.getElementById('quiz-next');
      const feedback = document.getElementById('quiz-feedback');
      const progress = document.getElementById('quiz-progress');
      const progressLabel = document.getElementById('quiz-progress-label');
      const scoreLabel = document.getElementById('quiz-score-label');
      function render() {
        selected = null; answered = false; q.textContent = quizData[current].q; opts.innerHTML = '';
        quizData[current].a.forEach((answer, index) => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'quiz-option';
          const letter = document.createElement('span'); letter.className = 'option-letter'; letter.textContent = letters[index];
          const text = document.createElement('span'); text.textContent = answer; b.append(letter, text);
          b.addEventListener('click', () => { if (answered) return; selected = index; opts.querySelectorAll('.quiz-option').forEach((x, i) => x.classList.toggle('selected', i === index)); submit.disabled = false; });
          opts.appendChild(b);
        });
        feedback.textContent = ''; feedback.className = 'quiz-feedback'; submit.hidden = false; submit.disabled = true; next.hidden = true;
        progressLabel.textContent = `QUESTION 0${current + 1} / 05`; scoreLabel.textContent = `SCORE ${score}`; progress.style.width = `${(current / 5) * 100}%`;
      }
      submit.addEventListener('click', () => {
        if (selected === null || answered) return; answered = true; const item = quizData[current]; const list = [...opts.querySelectorAll('.quiz-option')]; list[item.correct].classList.add('correct');
        if (selected === item.correct) { score++; feedback.textContent = item.why; feedback.className = 'quiz-feedback'; } else { list[selected].classList.add('wrong'); feedback.textContent = `Not quite. ${item.why}`; feedback.className = 'quiz-feedback incorrect'; }
        scoreLabel.textContent = `SCORE ${score}`; progress.style.width = `${((current + 1) / 5) * 100}%`; submit.hidden = true; next.hidden = false; next.textContent = current === 4 ? 'See my result →' : 'Next question →';
      });
      next.addEventListener('click', () => { if (current < 4) renderAndAdvance(); else { const msg = score === 5 ? 'Solar Tree superstar!' : score >= 3 ? 'Great work — you know your Solar Tree basics.' : 'Good start. Explore the sections again and try once more.'; quizBox.innerHTML = `<div class="quiz-result"><span class="section-kicker">YOUR PROJECT SCORE</span><strong>${score} / 5</strong><h3>${msg}</h3><p>You have completed the Solar Tree knowledge check.</p><button class="button button-primary" id="quiz-restart-again">Try again <span>↻</span></button></div>`; document.getElementById('quiz-restart-again').addEventListener('click', () => { current = 0; score = 0; location.reload(); }); } });
      function renderAndAdvance() { current++; render(); }
      render();
    }
    renderQuestion();
  }
})();
