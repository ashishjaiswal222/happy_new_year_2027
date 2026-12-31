import { escapeHtml } from '../utils/device.js';

/**
 * Feature 4 — Our Story Quiz.
 * 4 heartfelt questions with gentle wrong-answer replies and an unlocked reward note.
 */
export function createStoryQuizSection() {
  let root = null;
  let currentIdx = 0;
  let answeredRight = false;

  function mount(container, ctx) {
    const { config, audio } = ctx;
    const c = config.storyQuiz;

    root = document.createElement('section');
    root.id = 'screen-story-quiz';
    root.className = 'screen screen--story-quiz';
    root.hidden = true;

    root.innerHTML = `
      <div class="screen-inner">
        <div class="section-header">
          <p class="eyebrow">${escapeHtml(c.eyebrow)}</p>
          <h2 class="section-title">${escapeHtml(c.heading)}</h2>
          <p class="section-sub">${escapeHtml(c.subtext)}</p>
        </div>

        <div class="quiz-card" id="quiz-card"></div>
      </div>
    `;

    container.appendChild(root);

    const cardEl = root.querySelector('#quiz-card');

    function renderReward() {
      audio.sfx.secretUnlock();
      cardEl.innerHTML = `
        <div class="quiz-reward">
          <p class="eyebrow" style="color:#367e7b;">✦ ${escapeHtml(c.rewardBadge)} ✦</p>
          <h3 class="quiz-reward-title">${escapeHtml(c.rewardTitle)}</h3>
          <p class="quiz-reward-body">${escapeHtml(c.rewardBody)}</p>
          <p class="quiz-reward-sign">${escapeHtml(c.rewardSignOff)}</p>
          <button type="button" class="btn btn-primary" id="quiz-replay-btn" style="margin-top:16px;">
            ${escapeHtml(c.replayLabel)} ↺
          </button>
        </div>
      `;
      cardEl.querySelector('#quiz-replay-btn').addEventListener('click', () => {
        audio.sfx.softClick();
        currentIdx = 0;
        answeredRight = false;
        renderQuestion();
      });
    }

    function renderQuestion() {
      if (currentIdx >= c.questions.length) {
        renderReward();
        return;
      }
      answeredRight = false;
      const q = c.questions[currentIdx];
      const progressText = c.progressTemplate
        .replace('{current}', String(currentIdx + 1))
        .replace('{total}', String(c.questions.length));

      cardEl.innerHTML = `
        <div class="quiz-progress-row">
          <span class="mb-progress-pill">${escapeHtml(progressText)}</span>
          <div class="quiz-dots" aria-hidden="true">
            ${c.questions
              .map(
                (_, i) =>
                  `<span class="quiz-dot ${i < currentIdx ? 'is-done' : i === currentIdx ? 'is-active' : ''}"></span>`
              )
              .join('')}
          </div>
        </div>

        <h3 class="quiz-prompt">${escapeHtml(q.prompt)}</h3>
        <div class="quiz-options">
          ${q.options
            .map(
              (opt, idx) =>
                `<button type="button" class="btn btn-ghost quiz-opt-btn" data-idx="${idx}">${escapeHtml(opt)}</button>`
            )
            .join('')}
        </div>
        <p class="quiz-feedback" id="quiz-feedback" aria-live="polite"></p>
      `;

      const feedbackEl = cardEl.querySelector('#quiz-feedback');
      cardEl.querySelectorAll('.quiz-opt-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (answeredRight) return;
          const idx = Number(btn.dataset.idx);
          if (idx === q.correctIndex) {
            answeredRight = true;
            btn.classList.remove('btn-ghost');
            btn.classList.add('btn-primary', 'is-correct');
            feedbackEl.className = 'quiz-feedback is-right';
            feedbackEl.textContent = q.rightReply;
            audio.sfx.trophyGleam();
            setTimeout(() => {
              currentIdx += 1;
              renderQuestion();
            }, 950);
          } else {
            btn.classList.add('is-wrong');
            feedbackEl.className = 'quiz-feedback is-gentle';
            feedbackEl.textContent = q.wrongReply;
            audio.sfx.softClick();
          }
        });
      });
    }

    renderQuestion();
  }

  function show() {
    if (root) root.hidden = false;
  }

  function hide() {
    if (root) root.hidden = true;
  }

  function destroy() {
    root?.remove();
    root = null;
  }

  return { id: 'storyQuiz', mount, show, hide, destroy };
}
