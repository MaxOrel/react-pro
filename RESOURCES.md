# Ресурсы по OpenSpec

Все ссылки ведут в официальный репозиторий `Fission-AI/OpenSpec` (ветка `main`). Это первоисточник: если курс и документация разойдутся, права документация.

## Knowledge

- [Документация OpenSpec — оглавление](https://github.com/Fission-AI/OpenSpec/blob/main/docs/README.md)
  Карта всех разделов и «путей» по ним (новичок, brownfield, команда). Начинать поиск ответа стоит отсюда.
- [Getting Started](https://github.com/Fission-AI/OpenSpec/blob/main/docs/getting-started.md)
  Первый полный цикл: установка, структура папок, пример change от proposal до archive. Использовать для: первых шагов и понимания, что откуда берётся.
- [How Commands Work](https://github.com/Fission-AI/OpenSpec/blob/main/docs/how-commands-work.md)
  Разделение «CLI в терминале / slash-команды в чате» и таблица синтаксиса по инструментам. Использовать для: главной ошибки новичков и вопроса «где включить интерактивный режим».
- [Core Concepts at a Glance](https://github.com/Fission-AI/OpenSpec/blob/main/docs/overview.md)
  Пять идей OpenSpec на одной странице. Использовать для: быстрого восстановления модели в голове.
- [Concepts](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md)
  Длинная версия: формат спеки, структура change, артефакты, схемы, архивация. Использовать для: точных формулировок и формата файлов.
- [Explore First](https://github.com/Fission-AI/OpenSpec/blob/main/docs/explore.md)
  Почему `/opsx:explore` — лучшая привычка, и как выглядит хорошая сессия исследования. Использовать для: работы с расплывчатыми задачами.
- [Commands](https://github.com/Fission-AI/OpenSpec/blob/main/docs/commands.md)
  Справочник всех slash-команд с аргументами и примерами диалога. Использовать для: «что делает эта команда и что она принимает».
- [CLI Reference](https://github.com/Fission-AI/OpenSpec/blob/main/docs/cli.md)
  Справочник терминальных команд, флагов, кодов возврата и переменных окружения. Использовать для: скриптов, CI и точных флагов вроде `--yes`, `--archived`, `--json`.
- [Workflows](https://github.com/Fission-AI/OpenSpec/blob/main/docs/workflows.md)
  Паттерны применения и схема принятия решения «обновить change или начать новый». Использовать для: выбора команды под ситуацию.
- [Writing Good Specs](https://github.com/Fission-AI/OpenSpec/blob/main/docs/writing-specs.md)
  Что делает требование и сценарий хорошими, как выбрать тип delta и размер change. Использовать для: правки сгенерированных спек.
- [Reviewing a Change](https://github.com/Fission-AI/OpenSpec/blob/main/docs/reviewing-changes.md)
  Двухминутный проход по плану до написания кода, с чеклистом. Использовать для: ревью того, что нагенерировал ассистент.
- [Editing & Iterating on a Change](https://github.com/Fission-AI/OpenSpec/blob/main/docs/editing-changes.md)
  Как править артефакты на любом этапе и как сводить ручные правки кода со спеками. Использовать для: «я уже начал, можно ли переиграть».
- [Using OpenSpec in an Existing Project](https://github.com/Fission-AI/OpenSpec/blob/main/docs/existing-projects.md)
  Внедрение в большой legacy-проект без тотальной документации. Использовать для: первого change в чужом коде.
- [OpenSpec on a Team](https://github.com/Fission-AI/OpenSpec/blob/main/docs/team-workflow.md)
  Change как ветка и pull request, ревью спеки до кода, когда архивировать. Использовать для: командного процесса.
- [Customization](https://github.com/Fission-AI/OpenSpec/blob/main/docs/customization.md)
  `config.yaml`, контекст проекта, правила по артефактам, свои схемы. Использовать для: настройки под стек и процесс.
- [Multi-Language](https://github.com/Fission-AI/OpenSpec/blob/main/docs/multi-language.md)
  Как получать артефакты не на английском. Использовать для: русскоязычных спек.
- [Supported Tools](https://github.com/Fission-AI/OpenSpec/blob/main/docs/supported-tools.md)
  30+ инструментов, пути к файлам навыков и команд, форма вызова для каждого. Использовать для: «почему у меня `/opsx-propose`, а не `/opsx:propose`».
- [Troubleshooting](https://github.com/Fission-AI/OpenSpec/blob/main/docs/troubleshooting.md)
  Симптом → причина → починка для реальных сбоев. Использовать для: когда что-то не работает.
- [FAQ](https://github.com/Fission-AI/OpenSpec/blob/main/docs/faq.md) и [Glossary](https://github.com/Fission-AI/OpenSpec/blob/main/docs/glossary.md)
  Короткие ответы и определения терминов. Использовать для: быстрой сверки.
- [Stores: User Guide (beta)](https://github.com/Fission-AI/OpenSpec/blob/main/docs/stores-beta/user-guide.md)
  Планирование в отдельном репозитории, когда работа охватывает несколько репозиториев. Использовать для: команд с несколькими сервисами.
- [Репозиторий OpenSpec: живые `openspec/specs` и `openspec/changes`](https://github.com/Fission-AI/OpenSpec/tree/main/openspec)
  Проект написан с помощью самого себя. Использовать для: примеров спек и change на реальном масштабе.

## Wisdom (сообщества)

- [Discord OpenSpec](https://discord.gg/YctCnvvshC)
  Основное место, где отвечают мейнтейнеры и пользователи. Использовать для: вопросов «а как правильно», разбора своего процесса, ранних новостей.
- [GitHub Issues](https://github.com/Fission-AI/OpenSpec/issues)
  Баги и предложения. Использовать для: воспроизводимых проблем; заодно поиск по закрытым issue часто быстрее, чем вопрос.
- `openspec feedback "текст"`
  Отправляет обратную связь прямо из терминала (создаёт issue, нужен настроенный `gh`).

## Gaps

- Русскоязычного сообщества по OpenSpec на момент сборки курса нет. Пока лучший вариант — Discord на английском.
- Официальных видеокурсов и книг нет: документация и исходники репозитория остаются единственным первоисточником.
