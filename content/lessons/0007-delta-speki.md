---
title: Delta-спеки: ADDED, MODIFIED, REMOVED
short: Delta-спеки
card: Главный приём OpenSpec: описывать разницу, а не всю систему целиком
module: Модуль 2. Рабочий цикл
time: 9 минут
lede: Дельта описывает разницу, а не итог. Именно поэтому OpenSpec годится для проекта на 50 000 строк, а не только для нового.
source_title: OpenSpec Docs — Writing Good Specs
source_url: https://github.com/Fission-AI/OpenSpec/blob/main/docs/writing-specs.md
---

## Как выглядит обычная спека

Сначала — цель, к которой всё сводится. Вот главная спека в `openspec/specs/auth/spec.md`:

```markdown
# Auth Specification

## Purpose
Authentication and session management for the application.

## Requirements

### Requirement: User Authentication
The system SHALL issue a JWT token upon successful login.

#### Scenario: Valid credentials
- GIVEN a user with valid credentials
- WHEN the user submits login form
- THEN a JWT token is returned
- AND the user is redirected to dashboard

### Requirement: Session Expiration
The system MUST expire sessions after 30 minutes of inactivity.

#### Scenario: Idle timeout
- GIVEN an authenticated session
- WHEN 30 minutes pass without activity
- THEN the session is invalidated
```

Четыре структурных элемента: `## Purpose` — зачем этот домен, `### Requirement:` — конкретное поведение, `#### Scenario:` — проверяемый пример, и ключевые слова RFC 2119 (SHALL, MUST, SHOULD, MAY), задающие силу требования.

## А теперь дельта

Внутри change ты **не переписываешь эту спеку целиком**. Ты пишешь только разницу:

```markdown
# Delta for Auth

## ADDED Requirements

### Requirement: Two-Factor Authentication
The system MUST support TOTP-based two-factor authentication.

#### Scenario: 2FA enrollment
- GIVEN a user without 2FA enabled
- WHEN the user enables 2FA in settings
- THEN a QR code is displayed for authenticator app setup

#### Scenario: 2FA login
- GIVEN a user with 2FA enabled
- WHEN the user submits valid credentials
- THEN an OTP challenge is presented

## MODIFIED Requirements

### Requirement: Session Expiration
The system MUST expire sessions after 15 minutes of inactivity.
(Previously: 30 minutes)

#### Scenario: Idle timeout
- GIVEN an authenticated session
- WHEN 15 minutes pass without activity
- THEN the session is invalidated

## REMOVED Requirements

### Requirement: Remember Me
(Deprecated in favor of 2FA. Users should re-authenticate each session.)
```

Файл лежит в `openspec/changes/add-2fa/specs/auth/spec.md` — путь внутри `specs/` повторяет путь главной спеки, которую он правит.

## Что произойдёт при архивации

| Секция | Смысл | Что сделает архивация |
|---|---|---|
| `## ADDED Requirements` | новое поведение | допишет требования в главную спеку |
| `## MODIFIED Requirements` | изменение существующего | заменит требование целиком |
| `## REMOVED Requirements` | поведение уходит | удалит требование из главной спеки |
| `## Purpose` | зачем нужен новый домен | станет Purpose новой спеки; у существующей игнорируется |

Отсюда следуют три практических правила.

**Правило 1. Выбирай секцию по факту, а не по ощущению.** Пометишь реальное изменение как `ADDED` — получишь в спеке два конкурирующих требования об одном и том же. Опишешь новое поведение как `MODIFIED` — заменять будет нечего. Сомневаешься — открой текущую спеку и посмотри, есть ли там уже такое требование.

**Правило 2. `MODIFIED` заменяет требование целиком.** Это значит, что в дельту нужно перенести **все** сценарии, которые остаются в живых, а не только изменённые. Иначе валидация скажет:

```text
MODIFIED "<requirement>" omits scenario(s) the current spec still has: "<scenario>"
```

Лечится копированием недостающих сценариев из `openspec/specs/<домен>/spec.md` в дельту. Особенно часто всплывает, когда чей-то другой change успел добавить сценарий к тому же требованию.

**Правило 3. Удаление последнего требования — особый случай.** Если change убирает последнее требование какого-то домена, спека остаётся пустой. Вместо этого OpenSpec удалит файл `openspec/specs/<домен>/spec.md` — но только если change явно это разрешил, добавив в свой `.openspec.yaml`:

```yaml
schema: spec-driven
retire_capabilities: true
```

Без разрешения архивация остановится и скажет об этом. Логика простая: это единственный шаг архивации, который удаляет файл, поэтому его нужно попросить явно.

## Новый домен

Если дельта создаёт домен, которого ещё нет, начни её с `## Purpose` — одно-два предложения о том, зачем этот домен нужен:

```markdown
# Delta for Notifications

## Purpose
Delivery of transactional notifications: email, push, and in-app.

## ADDED Requirements
...
```

Архивация возьмёт этот текст как Purpose новой спеки. Пропустишь — получишь заглушку `TBD`, которую придётся заполнять руками. У существующей спеки Purpose уже есть, и Purpose из дельты для неё игнорируется: чтобы поменять его, правь `openspec/specs/<домен>/spec.md` напрямую.

## Почему дельты, а не полные спеки

- **Ясность.** Дельта показывает ровно то, что меняется. Читая полную спеку, пришлось бы держать в голове диф против предыдущей версии.
- **Меньше конфликтов.** Два change могут трогать один файл спеки и не конфликтовать, пока они правят разные требования.
- **Дешёвое ревью.** Ревьюер видит изменение, а не неизменившийся контекст вокруг него.
- **Brownfield.** Большая часть настоящей работы — правка существующего поведения. Дельта делает правку первоклассной операцией, а не досадным исключением.

И главное следствие, ради которого всё затевалось: `openspec/specs/` не обязана быть полной. Она стартует почти пустой и наполняется по мере того, как ты архивируешь change. Спека домена `auth/` станет подробной ровно тогда, когда ты сделаешь несколько задач по авторизации — то есть ровно тогда, когда подробность понадобится.

```quiz
В спеке уже есть требование «Session Expiration: 30 минут». Change меняет таймаут на 15 минут. Какая секция?
- [ ] `## ADDED Requirements` — таймаут в 15 минут раньше не описывался
- [x] `## MODIFIED Requirements` — требование существует и меняется
- [ ] `## REMOVED Requirements`, а следом `## ADDED` с новым значением
> Требование уже есть, меняется его содержание. `ADDED` дало бы в спеке два конкурирующих требования о таймауте сессии.
```

```quiz
Что обязательно перенести в `MODIFIED`-требование?
- [x] Все сценарии, которые остаются актуальными после изменения
- [ ] Только те сценарии, содержимое которых реально изменилось
- [ ] Ссылку на исходную формулировку требования из главной спеки
> `MODIFIED` заменяет блок требования целиком. Пропущенный сценарий просто исчезнет из спеки — валидация специально ловит этот случай.
```

## Практика

Открой дельту из своего change и проверь по списку:

1. Путь дельты повторяет путь главной спеки (`specs/<домен>/spec.md`)?
2. Каждая секция выбрана по факту: сверься с текущей спекой, если она уже есть.
3. Если есть `MODIFIED` — все ли уцелевшие сценарии перенесены?
4. Если создаётся новый домен — есть ли `## Purpose`?
5. Прогони `openspec validate <имя-change>` и прочитай, что он скажет.

## Что дальше

Формат понятен. Дальше — самое важное умение курса: за две минуты понять, что со сгенерированным планом что-то не так.

```recall
Что делает архивация с секцией ADDED? :: Дописывает требования в главную спеку домена.
Почему `MODIFIED` требует переносить все сценарии? :: Потому что он заменяет блок требования целиком, а не сливает изменения построчно.
Как разрешить удаление файла спеки при удалении последнего требования? :: Добавить `retire_capabilities: true` в `.openspec.yaml` этого change.
Зачем в дельте `## Purpose`? :: Задать Purpose для нового домена спек. У существующего домена игнорируется.
Обязана ли `openspec/specs/` описывать всю систему? :: Нет. Она наполняется постепенно, по одному архивированному change за раз.
```
