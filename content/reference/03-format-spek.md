---
title: Формат спек и дельт
card: Синтаксис spec.md, секции дельт и что происходит при архивации
lede: Шаблоны, которые можно копировать. Плюс правила, нарушение которых ловит валидация.
---

## Главная спека

Живёт в `openspec/specs/<домен>/spec.md`.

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

#### Scenario: Invalid credentials
- GIVEN invalid credentials
- WHEN the user submits login form
- THEN an error message is displayed
- AND no token is issued

### Requirement: Session Expiration
The system MUST expire sessions after 30 minutes of inactivity.

#### Scenario: Idle timeout
- GIVEN an authenticated session
- WHEN 30 minutes pass without activity
- THEN the session is invalidated
```

| Элемент | Назначение |
|---|---|
| `## Purpose` | Зачем нужен этот домен, одно-два предложения |
| `### Requirement:` | Одно конкретное поведение системы |
| `#### Scenario:` | Проверяемый пример этого поведения |
| SHALL / MUST / SHOULD / MAY | Строгость требования по RFC 2119 |

## Delta-спека

Живёт в `openspec/changes/<имя-change>/specs/<домен>/spec.md`. Путь внутри `specs/` повторяет путь главной спеки.

```markdown
# Delta for Auth

## ADDED Requirements

### Requirement: Two-Factor Authentication
The system MUST support TOTP-based two-factor authentication.

#### Scenario: 2FA enrollment
- GIVEN a user without 2FA enabled
- WHEN the user enables 2FA in settings
- THEN a QR code is displayed for authenticator app setup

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
(Deprecated in favor of 2FA.)
```

## Что делает архивация

| Секция | Смысл | Результат архивации |
|---|---|---|
| `## ADDED Requirements` | новое поведение | дописывается в главную спеку |
| `## MODIFIED Requirements` | изменение существующего | заменяет требование целиком |
| `## REMOVED Requirements` | поведение уходит | удаляется из главной спеки |
| `## Purpose` | назначение нового домена | становится Purpose создаваемой спеки; у существующей игнорируется |

## Правила, которые ловит валидация

**`MODIFIED` несёт все уцелевшие сценарии.** Требование заменяется блоком целиком. Пропущенный сценарий исчезнет из спеки, поэтому валидация говорит:

```text
MODIFIED "<requirement>" omits scenario(s) the current spec still has: "<scenario>"
```

Починка: скопировать названные сценарии из `openspec/specs/<домен>/spec.md` в дельту.

**Change без дельт не проходит валидацию** — если только он не объявил это намеренно:

```yaml
# openspec/changes/<имя>/.openspec.yaml
schema: spec-driven
skip_specs: true
```

Это для чистых рефакторингов, правок инструментов и документации: поведение не меняется — спекам меняться нечего. Пометка и наличие файлов дельт считаются конфликтом, так что забытая пометка не залежится.

**Удаление последнего требования домена требует разрешения:**

```yaml
schema: spec-driven
retire_capabilities: true
```

Без него архивация остановится: это единственный её шаг, удаляющий файл спеки.

**Новый домен начинают с `## Purpose`.** Иначе в созданной спеке появится заглушка `TBD`.

## Файл метаданных change

`openspec/changes/<имя>/.openspec.yaml` — необязателен:

```yaml
schema: spec-driven          # какой workflow использует change
skip_specs: true             # дельт нет намеренно
retire_capabilities: true    # разрешить удаление файла спеки
```

## Прочие артефакты: заготовки

**proposal.md**

```markdown
# Proposal: <название>

## Intent
Зачем это нужно: проблема, а не решение.

## Scope
In scope:
- ...

Out of scope:
- ...

## Approach
Подход крупными мазками.
```

**design.md**

```markdown
# Design: <название>

## Technical Approach
Как реализуем.

## Architecture Decisions

### Decision: <решение>
Почему именно так:
- аргумент
- аргумент

## File Changes
- `path/to/file.ts` (new | modified)
```

**tasks.md**

```markdown
# Tasks

## 1. <группа>
- [ ] 1.1 <задача>
- [ ] 1.2 <задача>

## 2. <группа>
- [ ] 2.1 <задача>
```

## Имена change

Строчный kebab-case: буквы, цифры, одиночные дефисы. Нельзя: пробелы, подчёркивания, заглавные, двойные дефисы, дефисы по краям. Ведущая цифра разрешена — `100-add-feature`.

```text
Хорошо:                      Плохо:
add-dark-mode                feature-1
fix-login-redirect           update
optimize-product-query       changes
implement-2fa                wip
```
