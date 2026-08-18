// Виджет проверочных вопросов: мгновенная обратная связь без перезагрузки страницы.
// Разметку генерирует build.mjs из блоков ```quiz.
(function () {
  const PRAISE = 'Верно.';
  const RETRY = 'Не то. Попробуй ещё раз — подсказка появится после верного ответа.';

  document.querySelectorAll('.quiz').forEach((quiz) => {
    const answer = Number(quiz.dataset.answer);
    const feedback = quiz.querySelector('.quiz-feedback');
    const explanation = quiz.querySelector('.quiz-explanation');

    quiz.querySelectorAll('.quiz-option').forEach((button) => {
      button.addEventListener('click', () => {
        const chosen = Number(button.dataset.index);
        const correct = chosen === answer;

        feedback.hidden = false;
        feedback.textContent = correct ? PRAISE : RETRY;
        feedback.classList.toggle('ok', correct);
        feedback.classList.toggle('no', !correct);

        button.classList.add(correct ? 'is-correct' : 'is-wrong');
        if (!correct) button.disabled = true;

        if (correct) {
          explanation.hidden = false;
          quiz.querySelectorAll('.quiz-option').forEach((b) => {
            b.disabled = true;
          });
        }
      });
    });
  });
})();
