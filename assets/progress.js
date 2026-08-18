// Отметки о пройденных уроках. Хранятся локально в браузере, ничего никуда не отправляется.
(function () {
  const KEY = 'openspec-course-progress';

  const read = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '{}');
    } catch {
      return {};
    }
  };
  const write = (state) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* приватный режим — просто живём без отметок */
    }
  };

  const state = read();

  document.querySelectorAll('.done-button').forEach((button) => {
    const id = button.dataset.lesson;
    const paint = () => {
      const done = Boolean(state[id]);
      button.classList.toggle('is-done', done);
      button.textContent = done ? 'Урок пройден ✓ (снять отметку)' : 'Отметить урок пройденным';
    };
    paint();
    button.addEventListener('click', () => {
      state[id] = !state[id];
      write(state);
      paint();
    });
  });

  document.querySelectorAll('.lesson-list li[data-lesson]').forEach((item) => {
    if (state[item.dataset.lesson]) item.classList.add('is-done');
  });

  const counter = document.querySelector('[data-progress-counter]');
  if (counter) {
    const total = document.querySelectorAll('.lesson-list li[data-lesson]').length;
    const done = Object.values(state).filter(Boolean).length;
    counter.textContent = done ? `Пройдено уроков: ${done} из ${total}.` : '';
  }
})();
