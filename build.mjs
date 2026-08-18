// Собирает статический сайт курса из Markdown-исходников в content/.
// Запуск: npm run build
import { readFile, readdir, writeFile, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { marked } from 'marked';

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const SITE_TITLE = 'OpenSpec: практический курс';
const SITE_SUB = 'Как пользоваться OpenSpec в своём проекте';

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function parseFrontMatter(raw) {
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(raw);
  if (!match) return { meta: {}, body: raw };
  const meta = {};
  for (const line of match[1].split('\n')) {
    const kv = /^([a-z_]+):\s*(.*)$/.exec(line.trim());
    if (kv) meta[kv[1]] = kv[2].replace(/^["']|["']$/g, '');
  }
  return { meta, body: raw.slice(match[0].length) };
}

// ```quiz
// Вопрос?
// - [ ] Неверный вариант
// - [x] Верный вариант
// > Пояснение, почему так
// ```
function renderQuiz(source) {
  const lines = source.split('\n').filter((l) => l.trim() !== '');
  let question = '';
  const options = [];
  const explanation = [];
  let answer = 0;
  for (const line of lines) {
    const opt = /^-\s*\[([ xX])\]\s*(.+)$/.exec(line.trim());
    if (opt) {
      if (opt[1].toLowerCase() === 'x') answer = options.length;
      options.push(opt[2]);
      continue;
    }
    if (line.trim().startsWith('>')) {
      explanation.push(line.trim().replace(/^>\s?/, ''));
      continue;
    }
    if (!question) question = line.trim();
  }
  const items = options
    .map(
      (text, i) =>
        `<li><button type="button" class="quiz-option" data-index="${i}">${marked.parseInline(text)}</button></li>`
    )
    .join('\n');
  return `<div class="quiz" data-answer="${answer}">
<p class="quiz-question">${marked.parseInline(question)}</p>
<ul class="quiz-options">
${items}
</ul>
<p class="quiz-feedback" hidden></p>
<p class="quiz-explanation" hidden>${marked.parseInline(explanation.join(' '))}</p>
</div>`;
}

// ```recall
// Вопрос? :: Ответ
// ```
function renderRecall(source) {
  const rows = source
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const [q, ...rest] = line.split('::');
      return `<details class="recall-item"><summary>${marked.parseInline(q.trim())}</summary><div>${marked.parseInline(
        rest.join('::').trim()
      )}</div></details>`;
    })
    .join('\n');
  return `<div class="recall"><p class="recall-title">Проверь себя по памяти</p>${rows}</div>`;
}

const renderer = {
  code({ text, lang }) {
    if (lang === 'quiz') return renderQuiz(text);
    if (lang === 'recall') return renderRecall(text);
    const cls = lang ? ` class="language-${escapeHtml(lang)}"` : '';
    return `<pre><code${cls}>${escapeHtml(text)}\n</code></pre>`;
  },
};
marked.use({ renderer, gfm: true, breaks: false });

function layout({ base, title, description, bodyClass, content }) {
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description || SITE_SUB)}">
<link rel="stylesheet" href="${base}assets/course.css">
<script src="${base}assets/progress.js" defer></script>
<script src="${base}assets/quiz.js" defer></script>
</head>
<body class="${bodyClass}">
<a class="skip-link" href="#main">К содержимому</a>
<header class="site-header">
  <a class="site-title" href="${base}index.html">${SITE_TITLE}</a>
  <nav class="site-nav">
    <a href="${base}index.html#lessons">Уроки</a>
    <a href="${base}index.html#reference">Справочники</a>
  </nav>
</header>
<main id="main">
${content}
</main>
<footer class="site-footer">
  <p>Курс построен по документации <a href="https://github.com/Fission-AI/OpenSpec">OpenSpec</a> (версия CLI 1.9.0). Материалы курса — MIT.</p>
</footer>
</body>
</html>
`;
}

function lessonPage({ meta, html, index, prev, next, slug }) {
  const source =
    meta.source_url && meta.source_title
      ? `<aside class="source">
  <p class="source-label">Первоисточник по теме</p>
  <p><a href="${meta.source_url}">${escapeHtml(meta.source_title)}</a></p>
  <p class="source-note">Читай первоисточник, когда нужна полная картина: курс сжимает его до практики.</p>
</aside>`
      : '';
  const nav = `<nav class="lesson-nav">
  ${prev ? `<a class="prev" href="${prev.slug}.html"><span>Назад</span>${marked.parseInline(prev.meta.short || prev.meta.title)}</a>` : '<span></span>'}
  ${next ? `<a class="next" href="${next.slug}.html"><span>Дальше</span>${marked.parseInline(next.meta.short || next.meta.title)}</a>` : '<a class="next" href="../index.html"><span>Дальше</span>К оглавлению</a>'}
</nav>`;
  const content = `<article class="lesson" data-lesson="${slug}">
  <p class="crumbs"><a href="../index.html">Оглавление</a> → ${escapeHtml(meta.module || 'Урок')}</p>
  <h1>${escapeHtml(meta.title)}</h1>
  ${meta.lede ? `<p class="lede">${marked.parseInline(meta.lede)}</p>` : ''}
  <p class="meta-line">Урок ${index} из ${TOTAL_LESSONS}${meta.time ? ` · ${escapeHtml(meta.time)}` : ''}</p>
  ${html}
  ${source}
  <aside class="ask">
    <p><strong>Застрял?</strong> Твой AI-ассистент — преподаватель этого курса. Спроси у него прямо в чате: «объясни ещё раз, чем delta-спека отличается от обычной спеки» или «покажи, как это выглядело бы в моём проекте». Курс отвечает на типовые вопросы, ассистент — на твои.</p>
  </aside>
  <p class="done-row"><button type="button" class="done-button" data-lesson="${slug}">Отметить урок пройденным</button></p>
  ${nav}
</article>`;
  return layout({
    base: '../',
    title: `${meta.title} — ${SITE_TITLE}`,
    description: meta.lede,
    bodyClass: 'page-lesson',
    content,
  });
}

function referencePage({ meta, html, slug }) {
  const content = `<article class="reference" data-reference="${slug}">
  <p class="crumbs"><a href="../index.html">Оглавление</a> → Справочник</p>
  <h1>${escapeHtml(meta.title)}</h1>
  ${meta.lede ? `<p class="lede">${marked.parseInline(meta.lede)}</p>` : ''}
  ${html}
  <p class="print-hint">Эта страница рассчитана на печать: Ctrl/Cmd + P — и она ложится на лист без лишнего.</p>
</article>`;
  return layout({
    base: '../',
    title: `${meta.title} — ${SITE_TITLE}`,
    description: meta.lede,
    bodyClass: 'page-reference',
    content,
  });
}

let TOTAL_LESSONS = 0;

async function readDocs(dir) {
  const files = (await readdir(path.join(ROOT, 'content', dir))).filter((f) => f.endsWith('.md')).sort();
  const docs = [];
  for (const file of files) {
    const raw = await readFile(path.join(ROOT, 'content', dir, file), 'utf8');
    const { meta, body } = parseFrontMatter(raw);
    docs.push({ slug: file.replace(/\.md$/, ''), meta, body });
  }
  return docs;
}

async function main() {
  const lessons = await readDocs('lessons');
  const references = await readDocs('reference');
  TOTAL_LESSONS = lessons.length;

  await rm(path.join(ROOT, 'lessons'), { recursive: true, force: true });
  await rm(path.join(ROOT, 'reference'), { recursive: true, force: true });
  await mkdir(path.join(ROOT, 'lessons'), { recursive: true });
  await mkdir(path.join(ROOT, 'reference'), { recursive: true });

  for (const [i, doc] of lessons.entries()) {
    const html = marked.parse(doc.body);
    const page = lessonPage({
      meta: doc.meta,
      html,
      index: i + 1,
      prev: lessons[i - 1],
      next: lessons[i + 1],
      slug: doc.slug,
    });
    await writeFile(path.join(ROOT, 'lessons', `${doc.slug}.html`), page);
  }

  for (const doc of references) {
    const html = marked.parse(doc.body);
    await writeFile(
      path.join(ROOT, 'reference', `${doc.slug}.html`),
      referencePage({ meta: doc.meta, html, slug: doc.slug })
    );
  }

  // Оглавление
  const modules = [];
  for (const [i, doc] of lessons.entries()) {
    const name = doc.meta.module || 'Уроки';
    let module = modules.find((m) => m.name === name);
    if (!module) modules.push((module = { name, items: [] }));
    module.items.push({ ...doc, index: i + 1 });
  }
  const modulesHtml = modules
    .map(
      (m) => `<section class="module">
  <h3>${escapeHtml(m.name)}</h3>
  <ol class="lesson-list">
${m.items
  .map(
    (doc) => `    <li data-lesson="${doc.slug}">
      <a href="lessons/${doc.slug}.html">
        <span class="num">${String(doc.index).padStart(2, '0')}</span>
        <span class="body"><strong>${marked.parseInline(doc.meta.short || doc.meta.title)}</strong>
        <span class="hint">${marked.parseInline(doc.meta.card || '')}</span></span>
      </a>
    </li>`
  )
  .join('\n')}
  </ol>
</section>`
    )
    .join('\n');

  const refHtml = references
    .map(
      (doc) => `<li><a href="reference/${doc.slug}.html"><strong>${escapeHtml(doc.meta.title)}</strong>
  <span class="hint">${marked.parseInline(doc.meta.card || doc.meta.lede || '')}</span></a></li>`
    )
    .join('\n');

  const indexRaw = await readFile(path.join(ROOT, 'content', 'index.md'), 'utf8');
  const { body: indexBody } = parseFrontMatter(indexRaw);
  const indexHtml = marked
    .parse(indexBody)
    .replace('<!--LESSONS-->', `<div id="lessons" class="modules">\n${modulesHtml}\n</div>`)
    .replace('<!--REFERENCE-->', `<ul id="reference" class="reference-list">\n${refHtml}\n</ul>`);

  await writeFile(
    path.join(ROOT, 'index.html'),
    layout({
      base: '',
      title: `${SITE_TITLE} — ${SITE_SUB}`,
      description: SITE_SUB,
      bodyClass: 'page-index',
      content: `<div class="home">${indexHtml}</div>`,
    })
  );

  console.log(`Готово: ${lessons.length} уроков, ${references.length} справочников, оглавление.`);
}

main();
