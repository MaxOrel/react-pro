---
title: Шпаргалка: все команды
card: Slash-команды чата и команды CLI с флагами — одной страницей
lede: Слева — что набрать, справа — что произойдёт. Slash-команды идут в чат ассистента, `openspec ...` — в терминал.
---

## Правило первое

```text
openspec ...     →  ТЕРМИНАЛ
/opsx:...        →  ЧАТ AI-АССИСТЕНТА
```

Форма записи slash-команды зависит от инструмента: `/opsx:propose` (Claude Code, Gemini CLI, Crush), `/opsx-propose` (Cursor, Copilot IDE, Devin Desktop, Trae), `@opsx-propose` (Amazon Q), `/openspec-propose` (CodeArts, ForgeCode, Hermes, Mistral Vibe, общий `.agents`), `/skill:openspec-propose` (Kimi Code), `$openspec-propose` (Codex).

## Slash-команды: профиль core

| Команда | Что делает |
|---|---|
| `/opsx:explore [тема]` | Разговор-исследование: читает код, сравнивает варианты. Ничего не создаёт |
| `/opsx:propose [имя-или-описание]` | Создаёт change и все планирующие артефакты за один шаг |
| `/opsx:apply [имя]` | Идёт по `tasks.md`, пишет код, отмечает выполненное |
| `/opsx:update [имя]` | Правит существующие планирующие артефакты, сохраняя их согласованность. Код не трогает |
| `/opsx:sync [имя]` | Вливает delta-спеки в главные спеки, не архивируя change |
| `/opsx:archive [имя]` | Завершает change: слияние спек + перенос в архив |

## Slash-команды: расширенный набор

Включается: `openspec config profile`, затем `openspec update`.

| Команда | Что делает |
|---|---|
| `/opsx:new [имя] [--schema <имя>]` | Создаёт пустой каркас change |
| `/opsx:continue [имя]` | Создаёт следующий доступный артефакт, по одному |
| `/opsx:ff [имя]` | Создаёт все планирующие артефакты сразу |
| `/opsx:verify [имя]` | Сверяет реализацию с артефактами: completeness, correctness, coherence |
| `/opsx:bulk-archive [имена...]` | Архивирует несколько change, разрешая конфликты спек |
| `/opsx:onboard` | Обучающий проход по полному циклу на твоём коде (15–30 минут) |

## Типовые маршруты

```text
Знаю, что делать:        /opsx:propose → /opsx:apply → /opsx:archive
Не знаю, что делать:     /opsx:explore → /opsx:propose → /opsx:apply → /opsx:archive
Хочу мелкий шаг:         /opsx:new → /opsx:continue → ... → /opsx:apply → /opsx:verify → /opsx:archive
План изменился:          /opsx:update → /opsx:apply
Накопилось готовое:      /opsx:bulk-archive
```

## CLI: настройка

| Команда | Что делает |
|---|---|
| `openspec init [путь]` | Инициализирует проект, настраивает AI-инструменты |
| `openspec init --tools claude,cursor` | То же неинтерактивно (`all` / `none` тоже принимаются) |
| `openspec init --profile core\|custom` | Переопределить профиль для этого запуска |
| `openspec init --force` | Молча убрать файлы от старых версий |
| `openspec update [путь]` | Перегенерировать файлы навыков и команд под текущий профиль |
| `openspec update --force` | Перезаписать, даже если файлы считаются актуальными |

## CLI: просмотр

| Команда | Что делает |
|---|---|
| `openspec list` | Активные change |
| `openspec list --specs` | Спеки вместо change |
| `openspec list --sort name` | Сортировка по имени вместо давности |
| `openspec show <имя>` | Подробности change или спеки |
| `openspec show <имя> --type spec` | Уточнить тип, если имя неоднозначно |
| `openspec show <имя> --json` | Машинно-читаемый вывод |
| `openspec view` | Интерактивный дашборд в терминале |

## CLI: проверка и состояние

| Команда | Что делает |
|---|---|
| `openspec validate <имя>` | Проверить структуру одного change или спеки |
| `openspec validate --all` | Проверить всё |
| `openspec validate --all --strict` | Строгий режим (для CI) |
| `openspec validate --archived` | Упасть, если в архиве есть незакрытые задачи |
| `openspec status --change <имя>` | Состояние артефактов: готово / доступно / заблокировано |
| `openspec status --change <имя> --json` | То же для скриптов и агентов |
| `openspec instructions <артефакт> --change <имя>` | Инструкции и контекст для создания артефакта |
| `openspec doctor` | Здоровье корня OpenSpec и ссылок на stores |

## CLI: жизненный цикл

| Команда | Что делает |
|---|---|
| `openspec new change <имя>` | Создать папку change из терминала |
| `openspec new change <имя> --schema <имя>` | С конкретной схемой |
| `openspec archive <имя>` | Заархивировать интерактивно |
| `openspec archive <имя> --yes` | Без подтверждений: агенты, CI, скрипты |
| `openspec archive <имя> --skip-specs` | Пропустить работу со спеками в этом запуске |
| `openspec archive <имя> --no-validate` | Без валидации (потребует подтверждения) |

## CLI: схемы и конфигурация

| Команда | Что делает |
|---|---|
| `openspec schemas` | Список доступных схем и их потоков артефактов |
| `openspec schema fork spec-driven my-workflow` | Скопировать схему в проект для правки |
| `openspec schema init <имя> --artifacts "proposal,tasks"` | Создать схему с нуля |
| `openspec schema validate <имя>` | Проверить синтаксис, шаблоны, отсутствие циклов |
| `openspec schema which <имя>` | Откуда резолвится схема (проект / пользователь / пакет) |
| `openspec templates --schema <имя>` | Пути к шаблонам артефактов |
| `openspec config list` | Все глобальные настройки |
| `openspec config profile` | Мастер выбора профиля и набора workflow |
| `openspec config edit` | Открыть конфигурацию в `$EDITOR` |
| `openspec config set telemetry.enabled false` | Отключить сбор анонимной статистики |

## CLI: stores (beta)

| Команда | Что делает |
|---|---|
| `openspec store setup <id> --path <путь>` | Создать и зарегистрировать локальный store |
| `openspec store register <путь> --id <id>` | Зарегистрировать существующий store |
| `openspec store list` | Зарегистрированные stores |
| `openspec store doctor [id]` | Диагностика регистрации и метаданных |
| `openspec context` | Собрать рабочий контекст: корень + связанные stores |
| `openspec workset create [имя] --member <путь>` | Личный набор папок, открываемых вместе |

## Переменные окружения

| Переменная | Действие |
|---|---|
| `OPENSPEC_TELEMETRY=0` | Отключить телеметрию и проверку новой версии |
| `DO_NOT_TRACK=1` | То же, стандартный сигнал |
| `OPENSPEC_CONCURRENCY` | Параллелизм массовой валидации (по умолчанию 6) |
| `OPENSPEC_NO_ANIMATION` | Без приветственной анимации `openspec init` |
| `OPENSPEC_NO_UPDATE_CHECK` | Не проверять реестр npm при `openspec update` |
| `NO_COLOR` | Без цветного вывода |
| `EDITOR` / `VISUAL` | Редактор для `openspec config edit` |

## Коды возврата

`0` — успех. `1` — ошибка: провал валидации, отсутствующие файлы, невозможность ответить на подтверждение.
