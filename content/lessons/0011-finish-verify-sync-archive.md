---
title: Финиш: verify, sync, archive
short: Финиш: verify, sync, archive
card: Как правильно закрыть change и что при этом происходит со спеками
module: Модуль 3. Качество плана
time: 8 минут
lede: Работа сделана. Осталось проверить, что построено именно договорённое, влить дельты в спеки и убрать change в архив.
source_title: OpenSpec Docs — Workflows
source_url: https://github.com/Fission-AI/OpenSpec/blob/main/docs/workflows.md
---

## Рекомендуемое завершение

```text
/opsx:apply ──► /opsx:verify ──► /opsx:archive
                    │                  │
              сверяет код       предложит влить
              с артефактами     дельты, если нужно
```

`/opsx:verify` — из расширенного набора команд (включается через `openspec config profile` + `openspec update`). Если его нет, второе ревью можно провести руками: перечитать дельту и посмотреть `git diff`.

## `/opsx:verify` — второе ревью

Проверяет реализацию против артефактов по трём измерениям:

| Измерение | Что проверяет |
|---|---|
| **Completeness** | все задачи закрыты, все требования реализованы, сценарии покрыты |
| **Correctness** | реализация соответствует смыслу спеки, краевые случаи обработаны |
| **Coherence** | решения из design видны в коде, соглашения выдержаны |

```text
Ты: /opsx:verify

AI: Verifying add-dark-mode...

    COMPLETENESS
    ✓ All 8 tasks in tasks.md are checked
    ✓ All requirements in specs have corresponding code
    ⚠ Scenario "System preference detection" has no test coverage

    CORRECTNESS
    ✓ Implementation matches spec intent
    ✓ Edge cases from scenarios are handled

    COHERENCE
    ✓ Design decisions reflected in code structure
    ⚠ Design mentions "CSS variables" but implementation uses Tailwind classes

    SUMMARY
    Critical issues: 0
    Warnings: 2
    Ready to archive: Yes (with warnings)
```

Находки помечаются как CRITICAL, WARNING или SUGGESTION. Архивацию verify **не блокирует** — он показывает расхождения, а решение остаётся за тобой.

Заметь характер второго предупреждения: design говорит одно, код делает другое. Оба варианта починки законны — переписать код под design или обновить design под код. Главное не оставлять расхождение молчаливым.

## `/opsx:sync` — влить дельты заранее

**Необязательная команда.** Она вливает delta-спеки change в главные спеки, не архивируя сам change.

```text
Ты: /opsx:sync

AI: Syncing add-dark-mode delta specs...
    Reading: openspec/changes/add-dark-mode/specs/ui/spec.md
    Target:  openspec/specs/ui/spec.md

    ✓ ADDED: Theme Selection requirement (2 scenarios)
    ✓ openspec/specs/ui/spec.md updated

    Change remains active. Run /opsx:archive when ready to complete.
```

Когда это нужно вручную:

| Ситуация | Нужен sync? |
|---|---|
| Долгоживущий change, спеки нужны в главных уже сейчас | да |
| Нескольким параллельным change нужна обновлённая база спек | да |
| Хочется посмотреть результат слияния отдельно от архивации | да |
| Быстрый change, сразу идём в archive | нет, архивация справится сама |

Слияние умное, а не «скопировать поверх»: sync умеет добавить сценарий к существующему требованию, не задваивая его. Большинству пользователей вызывать sync руками не приходится вообще.

## `/opsx:archive` — закрыть change

```text
Ты: /opsx:archive

AI: Archiving add-dark-mode...

    Artifact status:
    ✓ proposal.md exists
    ✓ specs/ exists
    ✓ design.md exists
    ✓ tasks.md exists (8/8 tasks complete)

    Delta specs: Not yet synced
    → Sync now? (recommended)

Ты: Yes

AI: ✓ Synced specs to openspec/specs/ui/spec.md
    ✓ Moved to openspec/changes/archive/2026-06-22-add-dark-mode/
    Change archived successfully.
```

Что делает архивация по шагам: проверяет состояние артефактов; проверяет закрытие задач (предупреждает, но не блокирует); предлагает влить дельты, если это не сделано; переносит папку в `openspec/changes/archive/ГГГГ-ММ-ДД-<имя>/`; сохраняет все артефакты для истории.

## То же самое из терминала

У архивации есть терминальный близнец — и он важен, когда команду запускает не человек:

```bash
openspec archive add-dark-mode          # интерактивно, с подтверждениями
openspec archive add-dark-mode --yes    # без подтверждений: агенты, CI, скрипты
openspec archive update-ci-config --skip-specs   # у change нет дельт для слияния
```

> **Ловушка.** Архивация задаёт до трёх подтверждений. Если её запускает AI-агент, CI-джоба или любой процесс с закрытым stdin, отвечать на них некому: команда останавливается **до того, как что-то тронуто**, выходит с кодом 1 и печатает команду для повтора. Лечение — заранее передать `--yes` вместе с именем change (и сохранить остальные флаги, которые ты уже передавал: `--skip-specs` и `--no-validate` меняют смысл команды).

## Проверка структуры: `openspec validate`

Отдельная терминальная команда — она проверяет не смысл, а структуру:

```bash
openspec validate add-dark-mode    # один change
openspec validate --all            # всё сразу
openspec validate --all --strict   # строже, удобно для CI
openspec validate --archived       # упасть, если в архиве есть незакрытые задачи
```

Полезные детали:

- Валидация ловит change с нулём delta-спек — если это осознанный рефакторинг, поставь `skip_specs: true` в `.openspec.yaml`.
- Она же сверяет `MODIFIED`-требования с текущими главными спеками и предупреждает о потерянных сценариях.
- `--archived` — отдельный режим для pre-commit хука: проверяет, что у всех заархивированных change отмечены все задачи.

## Порядок для типичного change

```text
1. /opsx:apply       довести задачи до конца
2. /opsx:verify      (если включён) свериться с планом
3. openspec validate проверить структуру
4. /opsx:archive     влить дельты и убрать в архив
5. git commit        план и код едут в историю вместе
```

```quiz
Verify нашёл 2 предупреждения. Можно ли архивировать change?
- [x] Да: verify показывает расхождения, но архивацию не блокирует
- [ ] Нет: сначала нужно устранить все найденные им предупреждения
- [ ] Нет: архивация сама откажется работать при наличии warning
> Решение остаётся за человеком. Verify — инструмент видимости, а не шлагбаум; блокирует архивацию только отсутствие возможности слить спеки.
```

```quiz
AI-агент запустил `openspec archive my-change` и получил ошибку с кодом 1. Причина?
- [x] Некому ответить на подтверждения: нужен флаг `--yes` в команде
- [ ] Не все задачи в `tasks.md` отмечены как выполненные к этому моменту
- [ ] Delta-спеки не были влиты заранее отдельной командой sync
> Архивация спрашивает подтверждения. При закрытом stdin она останавливается до любых изменений и печатает команду для повтора с `--yes`.
```

## Практика

Закрой свой change по полному порядку. Обрати внимание на две вещи: что архивация написала про слияние спек и как после этого выглядит `openspec/specs/<домен>/spec.md` — там появилось твоё требование. Затем открой `git diff` и посмотри на изменение спеки и кода рядом: именно в таком виде change поедет в pull request.

## Что дальше

Цикл закрыт полностью. Следующий модуль — про оснастку: терминальные команды на каждый день и настройка под свой проект.

```recall
Три измерения `/opsx:verify`? :: Completeness (всё ли сделано), Correctness (то ли сделано), Coherence (согласовано ли с design).
Когда `/opsx:sync` нужен вручную? :: Долгоживущий change, параллельные change, желание посмотреть слияние отдельно. В обычном случае архивация предложит сама.
Как архивировать из скрипта или агента? :: `openspec archive <имя> --yes`, сохранив прочие нужные флаги.
Что делает `openspec validate --archived`? :: Проверяет, что во всех заархивированных change отмечены все задачи. Удобно в pre-commit хуке.
```
