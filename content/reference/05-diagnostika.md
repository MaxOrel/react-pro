---
title: Диагностика: симптом → починка
card: Реальные сбои и что делать по каждому
lede: Слева симптом, справа лечение. Если своего случая не нашёл — Discord OpenSpec.
---

## Установка и настройка

| Симптом | Причина и починка |
|---|---|
| `openspec: command not found` | Не установлен либо глобальный `bin` не в `PATH`. `npm install -g @fission-ai/openspec@latest`, затем `openspec --version`. Путь смотреть через `npm prefix -g` (бинарники в `bin/`; на Windows — прямо в этой папке) |
| «Requires Node.js 20.19.0 or higher» | Нужен Node 20.19.0+: `node --version`. Даже при установке через bun запуск идёт на Node |
| `openspec init` не настроил инструмент | Запусти повторно или явно: `openspec init --tools claude,cursor`. Идентификаторы — в `openspec init --help` |
| Обновил пакет, а новых команд нет | Забыт второй шаг: `openspec update` внутри проекта. Порядок всегда «сначала пакет, потом update» |
| «Legacy files detected in non-interactive mode» | CI или неинтерактивная оболочка не может спросить. `openspec init --force` |

## Команды не появляются в чате

| Симптом | Причина и починка |
|---|---|
| Набрал `/opsx:propose` в терминале — тишина | Slash-команды идут в чат ассистента, а не в терминал |
| В чате нет автодополнения `/opsx` | `openspec update` в корне проекта, затем перезапуск ассистента |
| `openspec update` говорит «всё актуально», команд не прибавилось | Инструкции пишет установленный CLI. Обнови сам пакет и повтори |
| `/opsx` не автодополняется никогда | У инструментов «только навыки» командных файлов нет: Codex — `$openspec-propose`, Kimi Code — `/skill:openspec-propose`, остальные — `/openspec-propose`. Amazon Q — `@opsx-propose` |
| Команды пропали после клонирования репозитория | Навыки пишутся по проектам: выполни `openspec init` (или `update`) в новой папке |

## Работа с change

| Симптом | Причина и починка |
|---|---|
| «Change not found» | Назови change явно: `/opsx:apply add-dark-mode`. Проверь `openspec list` и текущую директорию |
| «No artifacts ready» | Всё создано либо заблокировано зависимостями: `openspec status --change <имя>`. Порядок: proposal → (specs, design) → tasks |
| «Schema not found» | `openspec schemas` — посмотреть доступные; `openspec schema which <имя>` — откуда резолвится |
| `MODIFIED "..." omits scenario(s)...` | `MODIFIED` заменяет требование целиком: перенеси все уцелевшие сценарии из `openspec/specs/<домен>/spec.md` в дельту |
| Валидация ругается на change без дельт | Если это осознанный рефакторинг — `skip_specs: true` в `.openspec.yaml`. Иначе напиши дельту |
| Архивация предупреждает о незакрытых задачах | Предупреждение, а не блокировка. Осознанно — продолжай; иначе доделай задачи |
| Архивация не удаляет спеку пустого домена | Нужно явное разрешение: `retire_capabilities: true` в `.openspec.yaml` этого change |
| «User force closed the prompt with 0 null» | Некому отвечать на подтверждения (агент, CI, закрытый stdin). `openspec archive <имя> --yes`, сохранив прочие флаги |

## Качество генерации

| Симптом | Причина и починка |
|---|---|
| Артефакты игнорируют стек и соглашения | Заполни `context` в `openspec/config.yaml` — он подмешивается в каждый запрос |
| Спеки в неправильном формате | Добавь `rules.specs` в конфиг, например «Use Given/When/Then format» |
| Артефакты получаются поверхностными | Подробнее описывай задачу при `propose`; используй `/opsx:continue` вместо `/opsx:ff`, чтобы просматривать по одному |
| Ассистент строит не то | Начинай с `/opsx:explore`, а в запросе называй границу: что трогать **нельзя** |
| Артефакты не на русском | Задай язык в `context` и явно исключи структурные заголовки и ключевые слова |

## Конфигурация

| Симптом | Причина и починка |
|---|---|
| `config.yaml` не применяется | Имя файла должно быть `config.yaml`, не `.yml`; проверь валидность YAML; перезапуск не требуется |
| «Unknown artifact ID in rules: X» | Ключ не совпадает с артефактом схемы. Для `spec-driven`: `proposal`, `specs`, `design`, `tasks`. Проверить: `openspec schemas --json` |
| «Context too large» | Лимит 50 КБ: контекст идёт в каждый запрос. Сократи, длинное вынеси в документы и сошлись на них |
| Старый `project.md` не мигрировал | Так и задумано: перенеси полезное в `context` конфига руками, затем удали файл |

## Что приложить к вопросу

```bash
openspec --version
node --version
```

Плюс название AI-инструмента, точная команда и её вывод.

- **Discord:** [discord.gg/YctCnvvshC](https://discord.gg/YctCnvvshC)
- **Issues:** [github.com/Fission-AI/OpenSpec/issues](https://github.com/Fission-AI/OpenSpec/issues)
- **Из терминала:** `openspec feedback "что случилось"`
