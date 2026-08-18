---
title: Первый change от начала до конца
short: Первый change целиком
card: propose → ревью → apply → archive на одной небольшой задаче
module: Модуль 2. Рабочий цикл
time: 9 минут
lede: Три команды в чате — и задача прошла путь от идеи до записи в спеках. Разбираем, что происходит на каждом шаге.
source_title: OpenSpec Docs — Getting Started
source_url: https://github.com/Fission-AI/OpenSpec/blob/main/docs/getting-started.md
---

## Задача

Добавим в приложение тёмную тему. Пример из документации OpenSpec, и он удобен: работа небольшая, но настоящая — есть и UI, и хранение настройки, и поведение по умолчанию.

Весь путь целиком, с пометкой, где что набирается:

```text
ТЕРМИНАЛ   $ npm install -g @fission-ai/openspec@latest
ТЕРМИНАЛ   $ cd your-project && openspec init
ЧАТ          /opsx:explore                 (по желанию: сначала подумать)
ЧАТ          /opsx:propose add-dark-mode   (AI пишет план, ты его читаешь)
ЧАТ          /opsx:apply                   (AI реализует)
ЧАТ          /opsx:archive                 (спеки обновлены, change в архиве)
```

Два шага в терминале на настройку — дальше ты живёшь в чате.

## Шаг 1. Предложить change

```text
Ты: /opsx:propose add-dark-mode

AI: Created openspec/changes/add-dark-mode/
    ✓ proposal.md — зачем и что меняем
    ✓ specs/       — требования и сценарии
    ✓ design.md    — технический подход
    ✓ tasks.md     — чеклист реализации
    Ready for implementation!
```

Аргумент необязателен, и это может быть не только kebab-case имя, но и описание словами: `/opsx:propose добавить переключатель тёмной темы с учётом системной настройки`. Чем точнее опишешь — тем ближе к делу будет черновик.

Имена стоит давать говорящие. `add-dark-mode`, `fix-login-redirect`, `optimize-product-query` — хорошо. `update`, `changes`, `wip` — плохо: через месяц `openspec list` превратится в шараду. Формально имя должно быть строчным kebab-case: буквы, цифры и одиночные дефисы (можно с ведущей цифрой — `100-add-feature`, если хочется задать порядок).

## Шаг 2. Прочитать, что получилось

Это тот самый момент, ради которого OpenSpec существует. Никакого кода ещё нет — есть четыре текстовых файла.

**proposal.md** — намерение:

```markdown
# Proposal: Add Dark Mode

## Intent
Users have requested a dark mode option to reduce eye strain
during nighttime usage.

## Scope
- Add theme toggle in settings
- Support system preference detection
- Persist preference in localStorage

## Approach
Use CSS custom properties for theming with a React context
for state management.
```

**specs/ui/spec.md** — дельта с новыми требованиями:

```markdown
# Delta for UI

## ADDED Requirements

### Requirement: Theme Selection
The system SHALL allow users to choose between light and dark themes.

#### Scenario: Manual toggle
- GIVEN a user on any page
- WHEN the user clicks the theme toggle
- THEN the theme switches immediately
- AND the preference persists across sessions

#### Scenario: System preference
- GIVEN a user with no saved preference
- WHEN the application loads
- THEN the system's preferred color scheme is used
```

**tasks.md** — чеклист:

```markdown
# Tasks

## 1. Theme Infrastructure
- [ ] 1.1 Create ThemeContext with light/dark state
- [ ] 1.2 Add CSS custom properties for colors
- [ ] 1.3 Implement localStorage persistence

## 2. UI Components
- [ ] 2.1 Create ThemeToggle component
- [ ] 2.2 Add toggle to settings page
```

Что-то не так — правь. Это обычный Markdown: открой файл и измени, либо скажи ассистенту словами: «убери из объёма правку общих кнопок, это вне задачи». Подробный разбор, что именно искать в плане, — в уроке 8.

> Артефакты генерируются на английском, если не настроить иначе. Как получать их на русском — урок 13.

## Шаг 3. Реализовать

```text
Ты: /opsx:apply

AI: Implementing add-dark-mode...
    ✓ 1.1 Created ThemeContext with light/dark state
    ✓ 1.2 Added CSS custom properties to globals.css
    ✓ 1.3 Implemented localStorage persistence
    ✓ 2.1 Created ThemeToggle component
    ...
    All tasks complete!
```

`/opsx:apply` читает `tasks.md`, находит невыполненные пункты и идёт по ним, отмечая `[x]` по мере готовности. Из этого следует приятное свойство: **работу можно прервать**. Кончился контекст, закрыл ноутбук, отвлёкся на неделю — вернулся, сказал `/opsx:apply`, и работа продолжится с первой неотмеченной задачи. Прогресс живёт в файле, а не в переписке.

Если в процессе выяснилось, что design неверен — правь `design.md` и продолжай. Ничего не заблокировано.

## Шаг 4. Заархивировать

```text
Ты: /opsx:archive

AI: Archiving add-dark-mode...
    ✓ Merged specs into openspec/specs/ui/spec.md
    ✓ Moved to openspec/changes/archive/2026-06-22-add-dark-mode/
    Done! Ready for the next feature.
```

Произошло три вещи:

1. Дельта влилась в главную спеку: теперь `openspec/specs/ui/spec.md` содержит требование про выбор темы. Это больше не предложение, а описание того, как система работает.
2. Папка change уехала в `openspec/changes/archive/` с датой в имени.
3. Список активных change очистился — можно браться за следующее.

Архивация не блокирует работу при незакрытых задачах, но предупредит. И предложит влить дельты, если ты не сделал этого раньше через `/opsx:sync`.

## Проверить состояние из терминала

В любой момент, не мешая ассистенту:

```bash
openspec list                    # активные change
openspec show add-dark-mode      # один change подробно
openspec validate add-dark-mode  # проверить структуру
openspec view                    # интерактивный дашборд
```

```quiz
Ты прервал работу на середине `/opsx:apply`. Как продолжить завтра в новой сессии?
- [x] Снова сказать `/opsx:apply` — он продолжит с первой неотмеченной задачи
- [ ] Заново создать change, потому что контекст сессии уже потерян
- [ ] Пересобрать артефакты командой `/opsx:update`, затем начать заново
> Состояние выполнения хранится в чекбоксах `tasks.md`, а не в истории чата. Поэтому чистый контекст — не потеря, а норма работы.
```

```quiz
Что происходит с delta-спеками при `/opsx:archive`?
- [ ] Они остаются в папке change и продолжают жить отдельно от спек
- [x] Они вливаются в главные спеки, а папка change уезжает в архив
- [ ] Они удаляются: после реализации кода их содержимое уже не нужно
> В этом и смысл цикла: архивация переводит предложенное поведение в описание текущего. Артефакты при этом сохраняются в `changes/archive/`.
```

## Практика

Проведи через цикл настоящую маленькую задачу из своего проекта — ту, которую собирался сделать на этой неделе. Не учебную. Уровень «добавить кнопку», а не «переписать модуль».

1. `/opsx:propose <твоя-задача>`
2. Прочитай `proposal.md` и дельту. Найди хотя бы одно место, которое хочется уточнить, и уточни.
3. `/opsx:apply`
4. `/opsx:archive`
5. Посмотри `git diff`: в нём будет и код, и обновлённая спека.

## Что дальше

Ты прошёл цикл для задачи, которую понимал заранее. Следующий урок — про самый частый случай: проблема есть, а решения ещё нет.

```recall
Три команды основного цикла? :: `/opsx:propose`, `/opsx:apply`, `/opsx:archive`.
Где хранится прогресс реализации? :: В чекбоксах `tasks.md` внутри папки change.
Что должно произойти между propose и apply? :: Ты читаешь план и правишь то, что не так. Это самый дешёвый момент для исправления.
Куда уезжает change после архивации? :: В `openspec/changes/archive/ГГГГ-ММ-ДД-<имя>/`, целиком, со всеми артефактами.
```
