/**
 * Controller for learn.html page.
 * Manages sticky table of contents scrollspy, code copy buttons,
 * interactive accordion, and viva exam practice quiz scoring.
 */

import { setupNavigation } from '../ui/nav.js';
import { initTheme } from '../ui/theme.js';

export class LearnPage {
  constructor() {
    this.quizScore = 0;
    this.answeredCount = 0;
    this.totalQuestions = 6;
    this.init();
  }

  init() {
    setupNavigation('learn');
    initTheme(document.getElementById('themeToggle'));

    this.initTOCScrollspy();
    this.initCopyButtons();
    this.initAccordion();
    this.initVivaQuiz();
  }

  initTOCScrollspy() {
    const links = document.querySelectorAll('.toc-link');
    const sections = document.querySelectorAll('.learn-section');

    window.addEventListener('scroll', () => {
      let currentSectionId = '';
      const scrollPos = window.scrollY + 120;

      sections.forEach(section => {
        if (section.offsetTop <= scrollPos) {
          currentSectionId = section.getAttribute('id');
        }
      });

      links.forEach(link => {
        if (link.getAttribute('href') === `#${currentSectionId}`) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    }, { passive: true });
  }

  initCopyButtons() {
    document.querySelectorAll('.btn-copy-code').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-code-id');
        const codeElement = document.getElementById(targetId);
        if (codeElement) {
          navigator.clipboard.writeText(codeElement.textContent.trim()).then(() => {
            const originalText = btn.textContent;
            btn.textContent = 'Copied!';
            btn.classList.add('btn-primary');
            setTimeout(() => {
              btn.textContent = originalText;
              btn.classList.remove('btn-primary');
            }, 2000);
          });
        }
      });
    });
  }

  initAccordion() {
    document.querySelectorAll('.accordion-trigger').forEach(trigger => {
      trigger.addEventListener('click', () => {
        const item = trigger.closest('.accordion-item');
        item.classList.toggle('is-open');
        const panel = item.querySelector('.accordion-panel');
        if (panel) {
          panel.style.display = item.classList.contains('is-open') ? 'block' : 'none';
        }
      });
    });
  }

  initVivaQuiz() {
    const quizOptions = document.querySelectorAll('.quiz-option');
    const scoreDisplay = document.getElementById('quiz-score-badge');

    quizOptions.forEach(opt => {
      opt.addEventListener('click', () => {
        const questionCard = opt.closest('.quiz-card');
        if (questionCard.classList.contains('answered')) return;

        questionCard.classList.add('answered');
        const isCorrect = opt.getAttribute('data-correct') === 'true';
        const feedback = questionCard.querySelector('.quiz-feedback');

        if (isCorrect) {
          opt.classList.add('is-correct');
          this.quizScore++;
          if (feedback) {
            feedback.className = 'quiz-feedback feedback-correct';
            feedback.innerHTML = '<strong>✓ Correct!</strong> ' + feedback.getAttribute('data-explanation');
          }
        } else {
          opt.classList.add('is-wrong');
          // Highlight correct option
          questionCard.querySelectorAll('.quiz-option').forEach(o => {
            if (o.getAttribute('data-correct') === 'true') o.classList.add('is-correct');
          });
          if (feedback) {
            feedback.className = 'quiz-feedback feedback-wrong';
            feedback.innerHTML = '<strong>✕ Incorrect:</strong> ' + feedback.getAttribute('data-explanation');
          }
        }

        this.answeredCount++;
        if (scoreDisplay) {
          scoreDisplay.textContent = `Score: ${this.quizScore} / ${this.answeredCount}`;
        }
      });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.learnPage = new LearnPage();
});
