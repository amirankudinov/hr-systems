'use strict';

const journeyButtons = [...document.querySelectorAll('[data-step]')];

function selectStep(activeButton) {
  for (const button of journeyButtons) {
    const selected = button === activeButton;
    button.setAttribute('aria-pressed', String(selected));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !selected;
  }
}

for (const button of journeyButtons) {
  button.addEventListener('click', () => selectStep(button));
}
selectStep(journeyButtons[0]);

const filterButtons = [...document.querySelectorAll('[data-filter]')];
const platformRows = [...document.querySelectorAll('[data-category]')];
const filterStatus = document.getElementById('filter-status');

for (const button of filterButtons) {
  button.addEventListener('click', () => {
    for (const filter of filterButtons) {
      filter.setAttribute('aria-pressed', String(filter === button));
    }

    const category = button.dataset.filter;
    let visibleRows = 0;
    for (const row of platformRows) {
      const matches = category === 'all' || row.dataset.category.split(' ').includes(category);
      row.hidden = !matches;
      if (matches) visibleRows += 1;
    }
    filterStatus.textContent = `Показано решений: ${visibleRows} из ${platformRows.length}.`;
  });
}

const hires = document.getElementById('hires');
const hiresValue = document.getElementById('hires-value');
const savedTime = document.getElementById('saved-time');

function updateCalculator() {
  const numberOfHires = hires.valueAsNumber;
  const savedMinutes = numberOfHires * (25 - 10);
  const hours = Math.floor(savedMinutes / 60);
  const minutes = savedMinutes % 60;
  hiresValue.value = numberOfHires;
  savedTime.textContent = minutes ? `${hours ? `${hours} ч ` : ''}${minutes} мин` : `${hours} ч`;
}

hires.addEventListener('input', updateCalculator);
updateCalculator();

const quiz = document.getElementById('quiz');
const quizResult = document.getElementById('quiz-result');
const answers = {
  q1: { value: 'ats', explanation: 'ATS хранит отклики, этапы интервью и решения по кандидатам.' },
  q2: { value: 'id', explanation: 'Устойчивый идентификатор позволяет найти и обновить ту же запись при повторной доставке.' },
  q3: { value: 'period', explanation: 'На срок найма могут влиять тип вакансии, число открытых позиций и сезон.' }
};

quiz.addEventListener('submit', (event) => {
  event.preventDefault();
  const responses = new FormData(quiz);
  let score = 0;
  for (const [question, answer] of Object.entries(answers)) {
    const correct = responses.get(question) === answer.value;
    if (correct) score += 1;
    const feedback = quiz.querySelector(`[data-feedback="${question}"]`);
    feedback.dataset.correct = String(correct);
    feedback.textContent = `${correct ? 'Верно.' : 'Разбор.'} ${answer.explanation}`;
    feedback.hidden = false;
  }
  quizResult.hidden = false;
  quizResult.textContent = `Верных ответов: ${score} из ${Object.keys(answers).length}.`;
});

function clearQuizFeedback() {
  for (const feedback of quiz.querySelectorAll('[data-feedback]')) {
    feedback.hidden = true;
    feedback.textContent = '';
  }
  quizResult.hidden = true;
  quizResult.textContent = '';
}

quiz.addEventListener('reset', clearQuizFeedback);
quiz.addEventListener('change', clearQuizFeedback);

const menuButton = document.querySelector('.menu-button');
const topNav = document.getElementById('topnav');

function setMenu(open) {
  topNav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}

menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') === 'false'));
topNav.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.querySelector('.topbar').addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuButton.focus();
  }
});

const progressFill = document.querySelector('.progress span');
const contentsLinks = [...document.querySelectorAll('.contents-nav a')];
const chapters = contentsLinks.map((link) => document.getElementById(link.hash.slice(1)));
let pendingFrame = false;

function updateReadingPosition() {
  pendingFrame = false;
  const pageLength = document.documentElement.scrollHeight - window.innerHeight;
  const fraction = pageLength > 0 ? Math.min(1, Math.max(0, window.scrollY / pageLength)) : 0;
  progressFill.style.transform = `scaleX(${fraction})`;

  const passedSections = chapters.filter((chapter) => chapter.getBoundingClientRect().top <= 130);
  const current = fraction === 1 ? chapters[chapters.length - 1] : passedSections.at(-1);
  for (const link of contentsLinks) {
    if (link.hash === `#${current?.id}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

function scheduleReadingPosition() {
  if (pendingFrame) return;
  pendingFrame = true;
  window.requestAnimationFrame(updateReadingPosition);
}

window.addEventListener('scroll', scheduleReadingPosition, { passive: true });
window.addEventListener('resize', scheduleReadingPosition);
document.documentElement.classList.add('enhanced');
scheduleReadingPosition();
