# Project conventions

## Language

| What | Language |
|---|---|
| Code: variables, functions, files, folders, API fields, database tables | English |
| Code comments | English |
| Commit messages and branch names | English |
| Technical documentation | English |
| Text the customer or the store owner reads in the app | Spanish |
| Public store URLs (`/producto/:id`, `/carrito`, `?categoria=`) | Spanish |

Product data (names, descriptions, categories) is store content, so it is written in Spanish.

`Plan_Malva_Store_Full_Stack.md` and `Sprints.md` are the original planning
documents and remain in Spanish.

## Commit messages

Format: `type(scope): description`

- One line, in English, lowercase.
- The description starts with a verb in the imperative: `add`, `fix`, `remove`.

| Type | Use it for |
|---|---|
| `feat` | A new feature |
| `fix` | A bug fix |
| `refactor` | Restructuring code without changing behavior |
| `docs` | Documentation only |
| `style` | Formatting only, no logic changes |
| `test` | Adding or changing tests |
| `chore` | Configuration, dependencies, maintenance |

| Scope | Area |
|---|---|
| `front` | React application |
| `back` | NestJS API |
| `db` | Prisma schema and migrations |
| `docs` | Documentation |
| `repo` | Repository-wide configuration |

Examples:

```text
feat(back): add products endpoint
fix(front): sync category filter with url
chore(repo): ignore environment files
docs(docs): add data model and api contract
```

## Branches

- `main` is what is deployed. Do not work on it directly.
- Work branches are named `feature/<short-name>`.

## Environment variables

- Never commit `.env` files. Commit only `.env.example`, without real values.
- Never put secrets in `VITE_` variables: they are visible in the browser.
- Never paste keys or passwords into chats, issues or commit messages.
