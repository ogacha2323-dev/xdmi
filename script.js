/* ===================================
   INFORMATIKA O'QUV SAYTI — SCRIPT.JS
   =================================== */

let siteData = null;
let currentTest = null;
let currentQuestionIndex = 0;
let score = 0;
let answered = false;

// ─── INIT ───
async function init() {
  try {
    const res = await fetch('data.json');
    siteData = await res.json();
    renderModules();
    renderTestModuleSelect();
    setupNav();
  } catch (e) {
    console.error('data.json yuklanmadi:', e);
  }
}

// ─── NAV ───
function setupNav() {
  const links = document.querySelectorAll('nav a[data-section]');
  links.forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const target = link.dataset.section;
      showSection(target);
      links.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });
}

function showSection(id) {
  document.querySelectorAll('.page-section').forEach(s => s.style.display = 'none');
  const el = document.getElementById(id);
  if (el) el.style.display = 'block';

  // Scroll to top smoothly
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ─── MODULES ───
function renderModules() {
  const grid = document.getElementById('modules-grid');
  if (!grid || !siteData) return;

  grid.innerHTML = siteData.modules.map((mod, i) => `
    <div class="module-card" style="--module-color: ${mod.color}" onclick="openModule(${i})">
      <span class="module-icon">${mod.icon}</span>
      <h3>${mod.title}</h3>
      <p>${mod.description}</p>
      <span class="module-topics-count">📚 ${mod.topics.length} ta mavzu</span>
    </div>
  `).join('');
}

function openModule(index) {
  const mod = siteData.modules[index];
  if (!mod) return;

  document.getElementById('modal-icon').textContent = mod.icon;
  document.getElementById('modal-title').textContent = mod.title;
  document.getElementById('modal-subtitle').textContent = mod.description;

  const list = document.getElementById('modal-topics');
  list.innerHTML = mod.topics.map((t, i) => `
    <li>
      <span class="topic-num">${i + 1}.</span>
      <span>${t}</span>
    </li>
  `).join('');

  // Link test button to this module
  const testBtn = document.getElementById('modal-test-btn');
  testBtn.onclick = () => {
    closeModal();
    goToTest(mod.id);
  };

  document.getElementById('overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('overlay').classList.remove('open');
  document.body.style.overflow = '';
}

// Close on overlay click
document.getElementById('overlay')?.addEventListener('click', e => {
  if (e.target === document.getElementById('overlay')) closeModal();
});

// Close on Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ─── TESTS ───
function renderTestModuleSelect() {
  const container = document.getElementById('test-module-select');
  if (!container || !siteData) return;

  container.innerHTML = siteData.modules.map(mod => `
    <button class="test-module-btn" onclick="selectTestModule('${mod.id}', this)">
      ${mod.icon} ${mod.title}
    </button>
  `).join('');
}

function goToTest(moduleId) {
  showSection('test-section');
  document.querySelectorAll('nav a').forEach(l => l.classList.remove('active'));
  document.querySelector('nav a[data-section="test-section"]')?.classList.add('active');

  // Select correct module button
  const btns = document.querySelectorAll('.test-module-btn');
  btns.forEach(btn => {
    if (btn.textContent.includes(siteData.modules.find(m => m.id === moduleId)?.icon)) {
      btn.classList.add('selected');
      selectTestModule(moduleId, btn);
    }
  });
}

function selectTestModule(moduleId, btn) {
  document.querySelectorAll('.test-module-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');

  const testData = siteData.tests.find(t => t.moduleId === moduleId);
  if (!testData) return;

  currentTest = testData;
  currentQuestionIndex = 0;
  score = 0;
  answered = false;

  document.getElementById('test-container').style.display = 'block';
  document.getElementById('test-result').style.display = 'none';
  renderQuestion();
}

function renderQuestion() {
  if (!currentTest) return;
  const q = currentTest.questions[currentQuestionIndex];
  const total = currentTest.questions.length;

  // Progress
  const pct = ((currentQuestionIndex) / total) * 100;
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('progress-text').textContent =
    `Savol ${currentQuestionIndex + 1} / ${total}`;

  // Question
  document.getElementById('question-text').textContent = q.q;

  // Options
  const letters = ['A', 'B', 'C', 'D'];
  const optList = document.getElementById('options-list');
  optList.innerHTML = q.options.map((opt, i) => `
    <li>
      <button class="option-btn" onclick="selectAnswer(${i})">
        <span class="option-letter">${letters[i]}</span>
        ${opt}
      </button>
    </li>
  `).join('');

  // Next button
  document.getElementById('next-btn').style.display = 'none';
  answered = false;
}

function selectAnswer(index) {
  if (answered) return;
  answered = true;

  const q = currentTest.questions[currentQuestionIndex];
  const buttons = document.querySelectorAll('.option-btn');

  buttons.forEach((btn, i) => {
    btn.disabled = true;
    if (i === q.answer) btn.classList.add('correct');
    else if (i === index) btn.classList.add('wrong');
  });

  if (index === q.answer) score++;

  document.getElementById('next-btn').style.display = 'flex';
}

function nextQuestion() {
  currentQuestionIndex++;
  if (currentQuestionIndex >= currentTest.questions.length) {
    showResult();
  } else {
    renderQuestion();
  }
}

function showResult() {
  const total = currentTest.questions.length;
  const pct = Math.round((score / total) * 100);

  document.getElementById('progress-fill').style.width = '100%';
  document.getElementById('test-container').style.display = 'none';
  const result = document.getElementById('test-result');
  result.style.display = 'block';

  let emoji, message;
  if (pct >= 80) {
    emoji = '🏆';
    message = 'Ajoyib natija! Siz bu mavzuni yaxshi o\'zlashtirgansiz.';
    result.querySelector('.result-score').style.color = 'var(--success)';
  } else if (pct >= 60) {
    emoji = '👍';
    message = 'Yaxshi natija! Bir oz ko\'proq mashq qilsangiz, mukammal bo\'lasiz.';
    result.querySelector('.result-score').style.color = 'var(--accent)';
  } else {
    emoji = '📚';
    message = 'Mavzuni qayta o\'rganib, testni yana urinib ko\'ring!';
    result.querySelector('.result-score').style.color = 'var(--danger)';
  }

  document.getElementById('result-emoji').textContent = emoji;
  document.getElementById('result-score').textContent = pct + '%';
  document.getElementById('result-correct').textContent = score;
  document.getElementById('result-wrong').textContent = total - score;
  document.getElementById('result-message').textContent = message;
}

function retryTest() {
  currentQuestionIndex = 0;
  score = 0;
  answered = false;
  document.getElementById('test-result').style.display = 'none';
  document.getElementById('test-container').style.display = 'block';
  renderQuestion();
}

// ─── UTILS ───
window.addEventListener('DOMContentLoaded', init);